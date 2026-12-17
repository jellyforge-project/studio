from pathlib import Path
import re
p = Path('docs/jellylab-notebook.html')
if not p.is_file():
    raise SystemExit('Run this from the Studio repository root.')
s = p.read_text(encoding='utf-8')
pattern = r'<details\b[^>]*\bid="jl-detection"[^>]*>.*?</details>'
matches = list(re.finditer(pattern, s, re.S))
if len(matches) != 1:
    raise SystemExit('Expected one milestone settings section; no changes made.')
block = matches[0].group()
opening = block.split('>', 1)[0]
if not re.search(r'\sopen(?:\s|=|$)', opening):
    block = block.replace('<details ', '<details open ', 1)
# Keep the control in the notebook iframe's normal scrolling flow.
s = s[:matches[0].start()] + s[matches[0].end():]
anchor = '<section id="missions"'
if s.count(anchor) != 1:
    raise SystemExit('Expected one mission section; no changes made.')
s = s.replace(anchor, block + '\n' + anchor, 1)
p.write_text(s, encoding='utf-8')
print('Updated: docs/jellylab-notebook.html')
print('Milestone settings now appear above Missions, expanded by default and scroll normally.')
