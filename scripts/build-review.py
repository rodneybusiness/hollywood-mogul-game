#!/usr/bin/env python3
"""Pack the whole game into one HTML file that plays offline. Needs only Python 3.

    python3 scripts/build-review.py [dist/Mogul.html]

Styles, fonts and code go in where index.html asks for them. The art and sound
packs go in as scripts the page leaves alone until ArtBank wants one.
"""
import base64
import json
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'dist' / 'Mogul.html'
mimetypes.add_type('image/webp', '.webp')
mimetypes.add_type('font/woff2', '.woff2')


def data_url(path):
    mime = mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def styles(match):
    path = ROOT / match[1]

    def embed(url):
        location = url[2] or url[3]
        return url[0] if location.startswith('data:') else f'url("{data_url((path.parent / location).resolve())}")'

    # Quoted addresses may hold brackets of their own, as an inline SVG does.
    css = re.sub(r"""url\((?:(["'])(.*?)\1|([^)"']*))\)""", embed, path.read_text(encoding='utf-8'))
    return f'<style>\n{css}\n</style>'


def script(match):
    source = (ROOT / match[1]).read_text(encoding='utf-8')
    source = re.sub('</script', lambda _: '<\\/script', source, flags=re.I)
    return f'<script>\n{source}\n</script>'


def cargo():
    """Every pack, asleep, and every picture the page shows by name."""
    assets, images = ROOT / 'assets', ROOT / 'assets' / 'images'
    packs = [(p.stem, p) for p in sorted((assets / 'art').glob('*.js'))]
    packs += [('audio/' + p.stem, p) for p in sorted((assets / 'audio').glob('*.js'))]
    for name, path in packs:
        yield f'<script type="text/plain" id="pack/{name}">{path.read_text(encoding="utf-8")}</script>\n'
    pictures = {p.relative_to(images).as_posix(): data_url(p) for p in sorted(images.rglob('*.webp'))}
    yield f'<script>ArtBank.file({json.dumps(pictures)});</script>\n'


html = (ROOT / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', styles, html)
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
left = re.findall(r'(?:src|href)="(?!data:|#|https?:)([^"$]+\.(?:js|css|webp|png|svg|ico|json))"', html)
if left:
    sys.exit('Still points outside the file: ' + ', '.join(left))
head, _, tail = html.rpartition('</body>')
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(head + ''.join(cargo()) + '</body>' + tail, encoding='utf-8')
print(f'Built {target} ({target.stat().st_size / 1e6:.1f} MB)')
