"""Make a phone-friendly trial copy: one page plus its picture and sound files.

Only for the private preview of the combined updates. It adds a start menu
that jumps to each new activity, using that page's own save. The game files
are unchanged. Usage: python3 build_trial.py OUTPUT_DIR
"""
import re
import sys
from pathlib import Path
from build import ASSETS, RETIRED, ROOT, css

MENU = (ROOT / 'trial-menu.html').read_text(encoding='utf-8')
out = Path(sys.argv[1])
(out / 'assets').mkdir(parents=True, exist_ok=True)
page = (ROOT / 'index.html').read_text(encoding='utf-8')
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css, page)


def held(match):
    # The menu runs these in order, once it has prepared the save.
    if match[1]:
        code = (ROOT / match[1].split('?', 1)[0]).read_text(encoding='utf-8')
    else:
        code = match[2]
    assert '</script' not in code.lower()
    return '<script type="text/cedar">\n' + code + '\n</script>'


page = re.sub(r'<script(?: src="([^"]+)")?>(.*?)</script>', held, page, flags=re.S)
page = re.sub(r'<title>.*?</title>', '<title>Cedar FM, all seven updates</title>\n<meta name="claude:search" content="A private trial copy of Cedar FM, a cozy pixel-art game about a quiet house in the woods. A start menu jumps to new activities: mending a cuckoo clock, scratching a record, answering a radio broadcast, growing night flowers, boating, routing trains and cooking pancakes.">', page, count=1, flags=re.S)
page = page.replace('</body>', MENU + '\n</body>')
(out / 'index.html').write_text(page, encoding='utf-8')
for file in ASSETS.iterdir():
    if file.name not in RETIRED:
        target = out / 'assets' / file.name
        if not target.exists():
            target.hardlink_to(file)
print((out / 'index.html').stat().st_size, len(list((out / 'assets').iterdir())))
