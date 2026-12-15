#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")"
if command -v open >/dev/null 2>&1; then
  open "$PWD/index.html"
elif command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$PWD/index.html"
else
  printf 'Open %s/index.html in a web browser.\n' "$PWD"
fi
