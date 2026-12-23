"""A recording session. Plays the songbook and the effects cupboard, presses them
as MP3 and files each one as a script, so the game can load them straight from disk.

    python3 scripts/sound/record.py                 everything, about two minutes
    python3 scripts/sound/record.py menu house      just those

Needs: apt install fluidsynth musescore-general-soundfont ffmpeg
       pip install numpy scipy"""
import base64
import json
import sys
import tempfile
from multiprocessing import Pool
from pathlib import Path

sys.dont_write_bytecode = True
from foley import NOISES, master, take
from tunes import BEDS, SONGS, RATE, cut

SHELF = Path(__file__).resolve().parents[2] / 'assets' / 'audio'
# What the office radio plays has been round a turntable. What the theatres play has not.
THEATRE = {'premiere': 1.6, 'success': 1.6, 'banquet': 1., 'tension': 1.}
CUPBOARDS = {
    'desk': ['button_click', 'navigation', 'calendar_flip', 'clock_tick', 'typewriter', 'phone_ring', 'cash_register', 'coins', 'money_positive', 'money_negative', 'greenlight', 'film_release',
             'newspaper', 'camera_roll', 'marquee', 'alert_info', 'alert_warning', 'alert_critical', 'achievement', 'fanfare'],
    'house': ['crowd', 'applause', 'ovation', 'claps', 'cough', 'projector', 'splice', 'flashbulb', 'clack', 'drumroll', 'envelope'],
    'weather': ['rain', 'crickets']
}
ROUND = ('crowd', 'projector', 'rain', 'crickets')  # these go round, so they are filed with their exact length


def press(x, rate, bits):
    with tempfile.NamedTemporaryFile(suffix='.mp3') as disc:
        cut(x, disc.name, rate, bits)
        return base64.b64encode(Path(disc.name).read_bytes()).decode()


def file(pack, sides):
    path = SHELF / f'{pack}.js'
    path.write_text(f"ArtBank.add('audio/{pack}', {json.dumps({'audio/' + k: v for k, v in sides.items()}, separators=(',', ':'))});\n")
    return path.stat().st_size


def session(pack):
    if pack in CUPBOARDS:
        takes = {name: take(name) for name in CUPBOARDS[pack]}
        return pack, sum(map(len, takes.values())) / RATE, file(pack, {k: [press(x, 32000, 64), round(len(x) / RATE, 4)] if k in ROUND else press(x, 32000, 64) for k, x in takes.items()})
    tune = next(f for f in SONGS + BEDS if f().name == pack)()
    bed = pack.startswith(('trailer', 'newsreel'))
    dry, wet = tune.record()
    x = master(dry, wet, 'optical' if bed or pack in THEATRE else 'shellac', 1.6 if bed else THEATRE.get(pack, 1.))
    return pack, len(x) / RATE, file(pack, {pack: press(x, 22050, 32)})


if __name__ == '__main__':
    packs = sys.argv[1:] or [f().name for f in SONGS + BEDS] + list(CUPBOARDS)
    SHELF.mkdir(parents=True, exist_ok=True)
    with Pool(4) as studio:
        for pack, long, size in studio.imap_unordered(session, packs):
            print(f'{pack:16s} {long:6.1f} s  {size / 1024:6.0f} KB', flush=True)
