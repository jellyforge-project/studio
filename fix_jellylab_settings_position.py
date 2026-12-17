from pathlib import Path
import re
p = Path('docs/jellylab-notebook.html')
j = Path('docs/studio-lab.js')
if not p.is_file() or not j.is_file():
    raise SystemExit('Run from the Studio repository root.')
s = p.read_text(encoding='utf-8')
t = j.read_text(encoding='utf-8')
pattern = r'<details\b[^>]*\bid="jl-detection"[^>]*>.*?</details>'
matches = list(re.finditer(pattern,s,re.S))
anchor = '<section id="missions"'
if len(matches)!=1 or s.count(anchor)!=1:
    raise SystemExit('Unexpected notebook structure; no changes made.')
m=matches[0]
block=m.group()
opening,rest=block.split('>',1)
if not re.search(r'\sopen(?:\s|=|$)',opening):
    opening+=' open'
block=opening+'>'+rest
s=s[:m.start()]+s[m.end():]
s=s.replace(anchor,block+'\n'+anchor,1)
# Also enforce placement when the companion binds its existing controls.
marker='/* jl-settings-position-v2 */'
if marker not in t:
    old='section.hidden=false;'
    if t.count(old)!=1:
        raise SystemExit('Unexpected companion structure; no changes made.')
    t=t.replace(old,old+marker+"const missionSection=d.getElementById('missions');if(missionSection){missionSection.before(section);section.open=true;}",1)
p.write_text(s,encoding='utf-8')
j.write_text(t,encoding='utf-8')
print('PASS: Milestone settings placed above Missions in HTML and companion initialization.')
print('Refresh the localhost tester workspace with Ctrl+F5.')
