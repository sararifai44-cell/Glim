"""Build small, self-hosted WOFF2 subsets of the site's web fonts.

Why: the Google Fonts CSS ships full-script subsets (Amiri Arabic is ~106 KB
per face). The site only renders a bounded character set, so we re-subset the
exact same font files to the glyphs the UI needs (plus the full Arabic
alphabet, tashkeel, Arabic-Indic digits and common punctuation, so editing the
copy in giftData.js keeps working) and host them under public/fonts/.

Run from the repo root (needs: pip install fonttools brotli):

    python scripts/subset-fonts.py

Re-run whenever copy with new characters is added.
"""
from __future__ import annotations

import glob
import io
import os
import re
import urllib.request

from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

UA = {
    'User-Agent': (
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 '
        '(KHTML, like Gecko) Chrome/126.0 Safari/537.36'
    )
}
CSS_URL = (
    'https://fonts.googleapis.com/css2'
    '?family=Amiri:ital,wght@0,400;1,400'
    '&family=Aref+Ruqaa:wght@400'
    '&family=IBM+Plex+Sans+Arabic:wght@300;400;500'
    '&display=swap'
)

# Output file name per (family, style, weight, subset)
OUT_NAME = {
    ('Amiri', 'normal', '400'): 'amiri-400',
    ('Amiri', 'italic', '400'): 'amiri-400-italic',
    ('Aref Ruqaa', 'normal', '400'): 'aref-ruqaa-400',
    ('IBM Plex Sans Arabic', 'normal', '300'): 'plex-arabic-300',
    ('IBM Plex Sans Arabic', 'normal', '400'): 'plex-arabic-400',
    ('IBM Plex Sans Arabic', 'normal', '500'): 'plex-arabic-500',
}

# Ranges taken from the Google Fonts CSS — the two source files are disjoint.
SUBSET_RANGES = {
    'arabic': 'U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC',
    'latin': 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
}

OUT_DIR = os.path.join(os.path.dirname(__file__), '..', 'public', 'fonts')


def collect_chars() -> str:
    """Every character the UI renders + a safety net for edited Arabic copy."""
    chars = set()
    for f in glob.glob('src/**/*.jsx', recursive=True) + glob.glob('src/**/*.js', recursive=True):
        with open(f, encoding='utf-8') as fh:
            chars |= set(fh.read())
    chars |= set(
        '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
        '.,:;!?()[]{}-–—…«»“”‘’\'"&/#@%+=*<>|\\ '
    )
    chars |= {chr(c) for c in range(0x0621, 0x0653)}  # Arabic letters + harakat
    chars |= {chr(c) for c in range(0x0660, 0x066A)}  # Arabic-Indic digits
    chars |= set('،؛؟٪٫٬')
    chars |= {chr(c) for c in range(0x200C, 0x2011)}  # ZWNJ/ZWJ + punctuation dashes
    return ''.join(sorted(c for c in chars if ord(c) >= 0x20))


def subset_face(data: bytes, text: str) -> bytes:
    font = TTFont(io.BytesIO(data))
    opts = Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    opts.recalc_bounds = True
    opts.recalc_timestamp = False
    sub = Subsetter(options=opts)
    sub.populate(text=text)
    sub.subset(font)
    buf = io.BytesIO()
    font.flavor = 'woff2'
    font.save(buf)
    return buf.getvalue()


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    text = collect_chars()
    print(f'character set: {len(text)} chars')

    css = urllib.request.urlopen(urllib.request.Request(CSS_URL, headers=UA)).read().decode()
    blocks = re.findall(r'/\*\s*([\w-]+)\s*\*/\s*@font-face\s*\{([^}]+)\}', css)

    seen = {}
    for subset, body in blocks:
        if subset not in ('arabic', 'latin'):
            continue
        family = re.search(r"font-family:\s*'([^']+)'", body).group(1)
        style = re.search(r'font-style:\s*(\w+)', body).group(1)
        weight = re.search(r'font-weight:\s*(\d+)', body).group(1)
        url = re.search(r'url\(([^)]+)\)', body).group(1)
        seen[(family, style, weight, subset)] = url

    total_before = total_after = 0
    rules = []
    for (family, style, weight, subset), src_url in sorted(seen.items()):
        base = OUT_NAME.get((family, style, weight))
        if not base:
            continue
        data = urllib.request.urlopen(urllib.request.Request(src_url, headers=UA)).read()
        out = subset_face(data, text)
        out_name = f'{base}-{subset}.woff2'
        with open(os.path.join(OUT_DIR, out_name), 'wb') as fh:
            fh.write(out)

        total_before += len(data)
        total_after += len(out)
        print(f'{out_name:36s} {len(data)/1024:6.1f} KB -> {len(out)/1024:5.1f} KB')

        rules.append(
            '@font-face {\n'
            f"  font-family: '{family}';\n"
            f'  font-style: {style};\n'
            f'  font-weight: {weight};\n'
            "  font-display: swap;\n"
            f"  src: url('/fonts/{out_name}') format('woff2');\n"
            f'  unicode-range: {SUBSET_RANGES[subset]};\n'
            '}'
        )

    print(f'TOTAL {total_before/1024:.0f} KB -> {total_after/1024:.0f} KB')

    css_out = os.path.join(os.path.dirname(__file__), '..', 'src', 'fonts.css')
    header = (
        '/* Self-hosted, subsetted web fonts — generated by scripts/subset-fonts.py.\n'
        '   Same typefaces as before; only the glyphs the UI renders are kept. */\n\n'
    )
    with open(css_out, 'w', encoding='utf-8') as fh:
        fh.write(header + '\n'.join(rules) + '\n')
    print('wrote', css_out)


if __name__ == '__main__':
    main()
