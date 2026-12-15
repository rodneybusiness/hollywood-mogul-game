# Hollywood Mogul · Studio Edition

Studio Edition is the official version of the 1933–49 studio game. Run a slate, cast a company, choose what to put on screen and live with your deals. The scripts, players and financial projections are game material. The historical backdrop includes dramatizations.

**To play**, open `index.html` in a modern browser with JavaScript enabled. The standalone export `Mogul.html` contains the same game. No account, network or dependency installation is needed to play.

- **Start in the cutting room** opens High Window Pictures on July 16, 1933. Director Inez Stone has been promised the ending of *Excuse the Mess*. Make the call and run the studio from there.
- **New studio** has seven starting positions. Use Classic Start and replay number `19330923` for the opening hand used by the browser test. An empty number draws a fresh hand.
- See [How to play](HOW-TO-PLAY.md) and [Design review and verification](docs/STUDIO-EDITION.md). Earlier release and audit documents describe prior builds.

## Build and test

Run from the project root with Python 3 and Node.js. The game uses plain scripts in page order. Runtime dependencies are already here.

```sh
python3 scripts/build-review.py
npm ci
npm test -- --maxWorkers=3 --silent
node tests/sim/run.js --matrix --seeds 5
```

For full browser runs, install Python Playwright and Chromium in a development environment. The driver uses browser controls, DOM clicks and the public pricing API. It runs offline against the local file and checks the end screen, retrospective, and replay.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 scripts/play-career.py --file dist/Mogul.html --screenshot-dir dist/checks
```

Optional arguments include `--exe` for an existing Chromium, `--scenario`, `--seed` and `--plan classic|lean|atelier`. The JavaScript harness deliberately runs without interactive cutting-room choices. These tests measure different things.

## Source map

| Area | Entry point |
|---|---|
| Clock, financial updates and endings | `js/core/game-state.js` |
| Serialization and migration | `js/core/save-load.js` |
| Office and production orders | `js/ui/dashboard.js`, `js/ui/packaging.js` |
| Cuts and personal projects | `js/systems/screening.js`, `js/systems/letters.js` |
| Booking and actual receipts | `js/ui/release.js`, `js/systems/boxoffice.js` |
| Studio records | `js/ui/timeline.js`, `js/ui/honors.js`, `js/systems/newspaper.js` |

The optional opening is a version 3 save stored in `js/data/preview.js`. The title screen restores a fresh copy through the normal save reader. Keep generated exports out of source control.

## License

This project is open source. Feel free to play, study, modify, and share.

## Acknowledgments

Original game developed with Claude Code. Studio Edition adds new generated illustrations and uses local fonts and the game's procedural music.
