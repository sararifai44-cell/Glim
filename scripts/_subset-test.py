"""Throwaway: see how small Amiri / IBM Plex subsets could get for the site's
actual character set (all text in src/)."""
import os, re, glob, urllib.request, io
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

# Collect every character used in the source (JSX + giftData) plus basic ASCII.
chars = set()
for f in glob.glob('src/**/*.jsx', recursive=True) + glob.glob('src/**/*.js', recursive=True):
    with open(f, encoding='utf-8') as fh:
        chars |= set(fh.read())
chars |= set('0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.,:;!?()[]{}-–—…«»“”‘’\'"&/#@%+=*<>|\\ ')
# Safety net for editable copy: the Arabic alphabet + diacritics (tashkeel),
# Arabic-Indic digits, Arabic punctuation and common Latin punctuation.
chars |= {chr(c) for c in range(0x0621, 0x0653)}   # letters + harakat
chars |= {chr(c) for c in range(0x0660, 0x066A)}   # Arabic-Indic digits
chars |= set('،؛؟٪٫٬')
chars |= {chr(c) for c in range(0x200C, 0x2011)}
chars |= set('«»…–—‘’“”')
chars = {c for c in chars if ord(c) >= 0x20}
print('unique chars:', len(chars))

UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'}
CSS_URL = 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;1,400&family=Aref+Ruqaa:wght@400&family=IBM+Plex+Sans+Arabic:wght@300;400;500&display=swap'
css = urllib.request.urlopen(urllib.request.Request(CSS_URL, headers=UA)).read().decode()

# pair each @font-face with its subset comment (comment precedes the block)
blocks = re.findall(r'/\*\s*([\w-]+)\s*\*/\s*@font-face\s*\{([^}]+)\}', css)
urls = []
for subset, body in blocks:
    if subset not in ('arabic', 'latin'):
        continue
    fam = re.search(r"font-family:\s*'([^']+)'", body).group(1)
    style = re.search(r'font-style:\s*(\w+)', body).group(1)
    weight = re.search(r'font-weight:\s*(\d+)', body).group(1)
    url = re.search(r'url\(([^)]+)\)', body).group(1)
    urls.append((fam, style, weight, subset, url))

os.makedirs('_subset_test', exist_ok=True)
for fam, style, weight, subset, url in urls:
    data = urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read()
    name = f'{fam.replace(" ", "")}-{weight}-{style}-{subset}'
    orig = f'_subset_test/{name}.orig.woff2'
    open(orig, 'wb').write(data)
    tt = TTFont(io.BytesIO(data))
    cmap = tt.getBestCmap() or {}
    has_latin = ord('A') in cmap
    has_arabic = ord('ا') in cmap
    print(f'{fam:22s} {style:6s} {weight} {subset:6s} glyphs={len(cmap):5d} latin={has_latin} arabic={has_arabic}')
    continue
    opts = Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.notdef_outline = True
    sub = Subsetter(options=opts)
    # filter chars to those in the requested subset's unicode range? Just pass all
    sub.populate(text=''.join(sorted(chars)))
    sub.subset(tt)
    out = f'_subset_test/{name}.sub.woff2'
    tt.flavor = 'woff2'
    tt.save(out)
    print(f'{fam:22s} {style:6s} {weight} {subset:6s}  {len(data)/1024:6.1f} KB -> {os.path.getsize(out)/1024:5.1f} KB')
