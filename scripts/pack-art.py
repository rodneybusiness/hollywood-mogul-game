#!/usr/bin/env python3
"""Turn the master paintings into the files the game ships.

    python3 scripts/pack-art.py MASTERS [--depth DIR] [posters faces reels newsreel press scenes]

MASTERS holds one folder of .webp files per kind. Pictures that only the page
shows are written as plain .webp. Pictures the projector or the lot has to
upload to the graphics card are written as scripts, because a browser refuses
to do that with an image opened straight from disk.

DIR holds a grey .png per picture, near = white, from any depth estimator. It
gives the camera moves their parallax. Needs Pillow and numpy; the game does not.
"""
import argparse, base64, io, json, os, re, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
ART, IMAGES = ROOT / 'assets' / 'art', ROOT / 'assets' / 'images'
ACADEMY = 1.37

# Where the painter left a mount, a stage lip or a black band: left, top, right, bottom in pixels.
TRIM = {
    'portraits/lot_actor_4': (24, 22, 22, 24), 'portraits/ferdinand_wexford': (36, 34, 36, 36),
    'portraits/lot_director_1': (0, 0, 20, 0),
    'stills/drama3': (0, 0, 0, 88), 'stills/romance5': (0, 0, 0, 88), 'stills/musical0': (0, 0, 0, 52),
    'stills/musical3': (0, 0, 0, 100), 'stills/musical4': (0, 0, 0, 106), 'stills/musical5': (0, 0, 0, 88),
    'stills/comedy1': (0, 0, 0, 90), 'stills/comedy4': (0, 0, 0, 88), 'stills/horror0': (0, 0, 0, 66),
    'stills/mystery0': (0, 0, 0, 130),
    'newsreel/europe': (76, 5, 76, 8), 'newsreel/picketgate': (10, 10, 10, 10),
    'newsreel/airfield': (0, 8, 0, 0), 'newsreel/aerial': (5, 5, 5, 5),
    'mattes/office-night': (34, 34, 33, 36), 'mattes/era-code': (19, 20, 18, 20), 'mattes/era-gone': (20, 19, 20, 22),
}


def trimmed(path, kind):
    im = Image.open(path).convert('RGB')
    l, t, r, b = TRIM.get(f'{kind}/{path.stem}', (0, 0, 0, 0))
    return im.crop((l, t, im.width - r, im.height - b))


def fit(im, w, h, y=.5):
    """Crop to the shape, then scale."""
    want = w / h
    if im.width / im.height > want:
        n = round(im.height * want); x = (im.width - n) // 2
        im = im.crop((x, 0, x + n, im.height))
    else:
        n = round(im.width / want); top = round((im.height - n) * y)
        im = im.crop((0, top, im.width, top + n))
    return im.resize((w, h), Image.LANCZOS)


def webp(im, quality):
    out = io.BytesIO(); im.save(out, 'WEBP', quality=quality, method=6)
    return out.getvalue()


def painted(im):
    """The painting inside its cream mount."""
    a = np.asarray(im).astype(np.int16)
    rim = np.concatenate([a[4:14, 4:14], a[4:14, -14:-4], a[-14:-4, 4:14], a[-14:-4, -14:-4]]).reshape(-1, 3)
    paper = np.median(rim, 0)
    if paper.mean() < 188 or np.percentile(np.abs(rim - paper).max(1), 80) > 26:
        return im.crop((6, 6, im.width - 6, im.height - 6))
    marked = np.abs(a - paper).max(2) > 34
    sides = []
    for line in (marked.mean(0), marked.mean(1), marked.mean(0)[::-1], marked.mean(1)[::-1]):
        sides.append(next((i for i in range(4, 160) if line[i:i + 6].mean() > .42), None))
    usual = np.median([s for s in sides if s and 14 <= s <= 60] or [36])
    l, t, r, b = (int((s if s and abs(s - usual) <= 6 else usual) + 4) for s in sides)
    return im.crop((l, t, im.width - r, im.height - b))


def luma(c):
    v = [(x / 255) / 12.92 if x / 255 <= .03928 else ((x / 255 + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]


def inks(im):
    """Three litho inks off the painting: a dark ground, the loudest colour and a light."""
    q = im.resize((96, 96), Image.BOX).quantize(14, Image.Quantize.MEDIANCUT, kmeans=4)
    pal = np.array(q.getpalette()[:42]).reshape(-1, 3)
    share = np.bincount(np.asarray(q).ravel(), minlength=14)[:len(pal)] / 9216
    rows = [(tuple(int(v) for v in c), float(s), luma(c), (max(c) - min(c)) / 255) for c, s in zip(pal, share) if s > .012]
    dark = max((r for r in rows if r[2] < .09), key=lambda r: r[1] * (1 + r[3]), default=((22, 19, 17), 0, 0, 0))
    loud = max(rows, key=lambda r: r[3] * min(r[1], .22) ** .45 * (1 if r[2] > .05 else .35))
    light = max(rows, key=lambda r: r[2] - r[3] * .15)
    lift = tuple(round(v + (w - v) * .55) for v, w in zip(light[0], (246, 236, 210)))
    return ['#%02x%02x%02x' % c for c in (dark[0], loud[0], lift)]


def script(name, table, note):
    ART.mkdir(parents=True, exist_ok=True)
    rows = ',\n'.join(f'{json.dumps(k)}:"{base64.b64encode(v).decode()}"' for k, v in sorted(table.items()))
    path = ART / f'{name}.js'
    path.write_text(f'// {note} Written by scripts/pack-art.py.\nArtBank.add({json.dumps(name)},{{\n{rows}\n}});\n')
    print(f'{path.relative_to(ROOT)}  {len(table)} pictures  {path.stat().st_size / 1024:.0f} KB')


def depth(folder, key, box):
    path = folder and folder / f'{key.replace("/", "-")}.png'
    if not path or not path.exists():
        return None
    return webp(Image.open(path).convert('L').resize(box, Image.LANCZOS).filter(ImageFilter.GaussianBlur(.8)), 60)


def posters(src, _):
    out = IMAGES / 'posters'; out.mkdir(parents=True, exist_ok=True)
    table, boards, total = {}, {}, 0
    for p in sorted((src / 'posters').glob('*.webp')):
        im = painted(Image.open(p).convert('RGB')); n = min(im.size)
        im = im.crop(((im.width - n) // 2, (im.height - n) // 2, (im.width + n) // 2, (im.height + n) // 2))
        im = im.resize((768, 768), Image.LANCZOS)
        data = webp(im, 72); (out / p.name).write_bytes(data); total += len(data)
        table[p.stem] = inks(im)
        boards[p.stem] = webp(im.resize((128, 128), Image.LANCZOS), 52)
    body = ',\n'.join(f'    {json.dumps(k)}: {json.dumps(v)}' for k, v in table.items())
    (ROOT / 'js' / 'data' / 'sheet-inks.js').write_text(
        '// Ground, loud and light ink for each painted one-sheet. Written by scripts/pack-art.py.\n'
        f'window.SHEET_INKS = {{\n{body}\n}};\n')
    print(f'assets/images/posters  {len(table)} pictures  {total / 1024:.0f} KB')
    script('boards', boards, 'Small one-sheets for the billboards on the lot.')


def faces(src, deep):
    roster = {k: set(v) for k, v in json.loads((src / 'faces.json').read_text()).items()}
    for name, ids in roster.items():
        table = {}
        for p in sorted((src / 'portraits').glob('*.webp')):
            if p.stem not in ids:
                continue
            im = fit(trimmed(p, 'portraits'), 560, 720, .3).convert('L')
            table[p.stem] = webp(im, 74)
            d = depth(deep, f'portraits/{p.stem}', (112, 144))
            if d: table[p.stem + '~'] = d
        script(f'faces-{name}', table, f'Portraits: {name}.')


def reels(src, deep):
    genres = {}
    for p in sorted((src / 'stills').glob('*.webp')):
        genre, take = re.fullmatch(r'([a-z]+)(\d)', p.stem).groups()
        table = genres.setdefault(genre, {})
        table[p.stem] = webp(fit(trimmed(p, 'stills'), 1040, round(1040 / ACADEMY), .35), 76)
        d = depth(deep, f'stills/{p.stem}', (160, 117))
        if d: table[p.stem + '~'] = d
    for genre, table in genres.items():
        script(f'reel-{genre}', table, f'Footage: {genre}.')


def newsreel(src, deep):
    table = {}
    for p in sorted((src / 'newsreel').glob('*.webp')):
        table[p.stem] = webp(fit(trimmed(p, 'newsreel'), 880, round(880 / ACADEMY), .4).convert('L'), 70)
        d = depth(deep, f'newsreel/{p.stem}', (160, 117))
        if d: table[p.stem + '~'] = d
    script('newsreel', table, 'Newsreel footage.')


def press(src, _):
    out = IMAGES / 'press'; out.mkdir(parents=True, exist_ok=True); total = 0
    for p in sorted((src / 'press').glob('*.webp')):
        data = webp(fit(trimmed(p, 'press'), 840, 560).convert('L'), 70); total += len(data)
        (out / p.name).write_bytes(data)
    print(f'assets/images/press  {total / 1024:.0f} KB')


def scenes(src, deep):
    for p in sorted((src / 'mattes').glob('*.webp')):
        w, h = (1672, 941) if p.stem.startswith('palace') and p.stem != 'palace-interior' else (1536, 864)
        table = {p.stem: webp(fit(trimmed(p, 'mattes'), w, h), 80)}
        d = depth(deep, f'mattes/{p.stem}', (256, 144))
        if d: table[p.stem + '~'] = d
        script(f'scene-{p.stem}', table, f'Scene painting: {p.stem}.')


if __name__ == '__main__':
    kinds = dict(posters=posters, faces=faces, reels=reels, newsreel=newsreel, press=press, scenes=scenes)
    a = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    a.add_argument('masters', type=Path); a.add_argument('--depth', type=Path)
    a.add_argument('kinds', nargs='*', metavar='kind', help=' '.join(kinds))
    o = a.parse_args()
    if set(o.kinds) - set(kinds): sys.exit('Unknown kind: ' + ' '.join(set(o.kinds) - set(kinds)))
    for k in o.kinds or kinds: kinds[k](o.masters, o.depth)
