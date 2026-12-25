"""Make an offline edition of Cedar FM without fetching or recompressing any assets."""
from base64 import b64encode
from json import dumps
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
ASSETS = ROOT / 'assets'
RETIRED = {'spring.png','sauna.png','teahouse.png','oldroad.png'}
MIME = {'.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf'}


def data_url(path):
    return 'data:' + MIME[path.suffix] + ';base64,' + b64encode(path.read_bytes()).decode('ascii')


def css(match):
    source = (ROOT / match[1].split('?', 1)[0]).read_text(encoding='utf-8')
    source = re.sub(r'url\("assets/(.*?\.ttf)(?:\?\w+)?"\)', lambda font: 'url("' + data_url(ASSETS / font[1]) + '")', source)
    return '<style>\n' + source + '\n</style>'


def js(match):
    source = (ROOT / match[1].split('?', 1)[0]).read_text(encoding='utf-8')
    assert '</script' not in source.lower()
    return '<script>\n' + source + '\n</script>'


def main():
    page = (ROOT / 'index.html').read_text(encoding='utf-8')
    page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, page)
    page = re.sub(r'<script src="([^"]+)"></script>', js, page)
    bundle = {p.name: data_url(p) for p in sorted(ASSETS.iterdir()) if p.name not in RETIRED and p.suffix in ('.png', '.webp', '.mp3')}
    script = "window.asset = name => 'assets/'+name + (name==='meadow.png'?'?route=26':'')"
    assert script in page
    page = page.replace(script, 'window.asset = (files => name => files[name])(' + dumps(bundle) + ')')
    ofl = (ASSETS / 'OFL.txt').read_text(encoding='utf-8')
    page = page.replace('</head>', '<script type="text/plain" id="font-license">'+ofl+'</script>\n</head>')
    target = ROOT.parent / 'Cedar-FM.html'
    target.write_text(page, encoding='utf-8')
    archive = ROOT.parent / 'Cedar-FM-source.zip'
    paths = [ROOT / name for name in ('index.html', 'art-trials.html', 'README.md', 'build.py')]
    paths += sorted((ROOT / 'docs').rglob('*'))
    paths += sorted(ROOT.glob('*.css')) + sorted(ROOT.glob('js/*.js'))
    paths += sorted(ROOT.glob('tests/*.cjs')) + sorted(ASSETS.glob('*'))
    with ZipFile(archive, 'w', ZIP_DEFLATED, compresslevel=5) as z:
        for file in paths:
            if file.is_file() and file.name not in RETIRED and not file.name.startswith('.'):
                z.write(file, 'Cedar-FM-game/' + file.relative_to(ROOT).as_posix())
    for file in (target, archive):
        print(file, file.stat().st_size)


if __name__ == '__main__':
    main()
