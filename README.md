# Hollywood Mogul · Studio Edition

Run a movie studio from 1933 to 1949. Buy scripts, sign talent, decide how each picture ends, open it at the Palace and stay solvent until the bank stops calling.

![The studio lot at dusk, with two pictures in production](docs/RELEASE/screens/02-office.jpg)

**To play**, open `index.html` in a modern browser. You need no account, network or install. `scripts/build-review.py` packs the same game into one file, `dist/Mogul.html`, for sending to someone.

- **Start in the cutting room** opens High Window Pictures on July 16, 1933. Director Inez Stone has been promised the ending of *Excuse the Mess*. Make the call and run the studio from there.
- **New studio** has seven starting positions. Give Classic Start the replay number `19330923` for the opening hand the browser test uses. Leave the number empty for a fresh one.
- See [How to play](HOW-TO-PLAY.md).

The scripts, players and box-office figures are game material. The events in the news happened, and some of the scenes around them are dramatized.

## Build and test

Run from the project root with Python 3 and Node.js. The game is plain scripts in page order with no build step.

```sh
npm ci
npm test
node tests/sim/run.js --matrix --seeds 5
python3 scripts/build-review.py     # dist/Mogul.html, one file, 35 MB
bash scripts/build-web.sh           # dist/ and a zip for itch.io, 25 MB
```

`build-web.sh` clears `dist/` first, so run it before `build-review.py` if you want both.

For full careers in a browser, install Python Playwright and Chromium in a development environment. The driver works the page's own controls, offline, and checks the last screen, the retrospective and the replay.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/play-career.py --file dist/Mogul.html --screenshot-dir dist/checks
```

Options include `--exe` for an existing Chromium, `--scenario`, `--seed` and `--plan classic|lean|atelier`. The JavaScript harness runs without cutting-room choices, so the two measure different things.

## Source map

| Area | Entry point |
|---|---|
| Clock, money and endings | `js/core/game-state.js` |
| Saves and migration | `js/core/save-load.js` |
| Office and production orders | `js/ui/dashboard.js`, `js/ui/front-office.js`, `js/ui/packaging.js` |
| The lot | `js/gfx/lot.js` and its models, plan and shaders; `js/ui/lot-stage.js` |
| Cuts and personal projects | `js/systems/screening.js`, `js/systems/letters.js` |
| Posters and faces | `js/ui/one-sheet.js`, `js/ui/faces.js` |
| Trailers and newsreels | `js/gfx/reel.js`, `js/ui/trailers.js`, `js/ui/newsreel.js`, `js/data/footage.js` |
| Premieres, awards and turning points | `js/ui/stage.js`, `js/ui/premiere.js`, `js/ui/academy-night.js`, `js/ui/turning-points.js` |
| Booking and receipts | `js/ui/release.js`, `js/systems/boxoffice.js` |
| Events, crises and history | `js/data/studio-events.js`, `js/systems/crisis.js`, `js/data/historical-events.js` |
| Rivals | `js/systems/rival-studios.js` |
| Sound | `js/systems/audio.js`, `js/systems/audio-integration.js` |
| Studio records | `js/ui/timeline.js`, `js/ui/honors.js`, `js/systems/newspaper.js` |

[Art and sound](docs/ART-AND-SOUND.md) explains how the pictures and the score were made and how to add to them.

The cutting-room opening is a saved game in `js/data/preview.js`. The title screen restores a fresh copy through the normal save reader. Keep generated exports out of source control.

## License

This project is open source. Feel free to play, study, modify, and share.

## Acknowledgments

The game was developed with Claude Code. Its pictures were made with an image generator and its score was written for it. [Credits](assets/CREDITS.txt) and [typeface licenses](assets/fonts/LICENSES.txt) ship with the game.
