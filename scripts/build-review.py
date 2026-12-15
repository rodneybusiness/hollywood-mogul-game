#!/usr/bin/env python3
"""Build one offline review file from the exact entrypoint, using Python 3."""
import base64
import mimetypes
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'dist' / 'Mogul.html'


def styles(match):
    path = ROOT / match[1]

    def embed(url):
        location = url[2] or url[3]
        if location.startswith('data:'):
            return url[0]
        source = (path.parent / location).resolve()
        mime = mimetypes.guess_type(str(source))[0] or 'application/octet-stream'
        encoded = base64.b64encode(source.read_bytes()).decode('ascii')
        return f'url("data:{mime};base64,{encoded}")'

    pattern = r"""url\((?:(["'])(.*?)\1|([^)]*))\)"""
    css = re.sub(pattern, embed, path.read_text(encoding='utf-8'))
    return f'<style>\n{css}\n</style>'


def script(match):
    source = (ROOT / match[1]).read_text(encoding='utf-8')
    source = re.sub('</script', lambda _: '<\\/script', source, flags=re.I)
    return f'<script>\n{source}\n</script>'


html = (ROOT / 'index.html').read_text(encoding='utf-8')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', styles, html)
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(html, encoding='utf-8')
print(f'Built {target} ({target.stat().st_size:,} bytes)')
