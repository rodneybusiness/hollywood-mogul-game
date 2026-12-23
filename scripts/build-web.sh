#!/usr/bin/env bash
# Build the web package. The game needs no build step, so this copies the
# files it runs on into dist/ and zips them for itch.io. The desktop shell
# in src-tauri/ is built from the same dist/.
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist
cp index.html dist/
cp -R js css assets dist/
# Two concept paintings live with the art. The game never shows them.
rm -f dist/assets/images/"Hollywood Mogul Image "*.png
find dist -name .DS_Store -delete

VERSION=$(grep -o "GAME_VERSION = '[^']*'" js/core/constants.js | cut -d"'" -f2)
PACKAGE="mogul-web-v${VERSION}.zip"
rm -f "$PACKAGE"
( cd dist && zip -qr "../$PACKAGE" . )
echo "dist/ ready, $(find dist -type f | wc -l | tr -d ' ') files. Package: $PACKAGE ($(du -h "$PACKAGE" | cut -f1 | tr -d ' '))"
