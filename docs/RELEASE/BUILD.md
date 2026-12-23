# Building MOGUL for release

## Web (itch.io HTML5 upload)
```bash
scripts/build-web.sh          # -> dist/ + mogul-web-v<version>.zip
```
Upload the zip; set "This file will be played in the browser";
viewport 1440x900 (min 1280x800), with the fullscreen button on. The
package is 405 files and 31 MB unpacked, 25 MB zipped, well inside the
[limits for HTML5 uploads](https://itch.io/docs/creators/html5). The game
is fully offline.

For one file to send someone, run `python3 scripts/build-review.py`
afterwards. It writes `dist/Mogul.html`, 35 MB. Move that file out of
`dist/` before a desktop build or it will be packed into the app.

## Desktop (Tauri 2.x, Win/macOS/Linux)
Prereqs: Rust stable + platform toolchain + `cargo install tauri-cli`.
```bash
scripts/build-web.sh          # produce dist/ (frontendDist)
cd src-tauri && cargo tauri build
```
Artifacts land in `src-tauri/target/release/bundle/`. The icon is
`src-tauri/icons/icon.png` (1024x1024). The art and the sound load under the
content policy in `tauri.conf.json`, checked in Chromium. The desktop build
itself has not been run.

Remaining desktop work before Steam (tracked in ROADMAP P7.1/Steam
prep): file-backed saves via the existing SaveLoadSystem
export/import path (Steam Cloud syncs files, not localStorage), and
Steamworks achievement mapping from js/systems/achievements.js.

## Release checks
`npm test` (all suites incl. balance gates) and
`npm run sim -- --matrix --seeds 5` must be green;
docs/RELEASE/SHIP-CHECKLIST.md is the gate record.
