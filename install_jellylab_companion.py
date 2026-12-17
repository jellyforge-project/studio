from pathlib import Path
import re, shutil
root=Path.cwd(); source=Path(__file__).resolve().parent; docs=root/'docs'
names=('jellylab.html','jellylab.css','jellylab.js','jellylab-notebook.html','contact.html','studio-lab.html','studio-lab.css','studio-lab.js')
if not (docs/'studio.html').is_file() or not (docs/'index.html').is_file(): raise SystemExit('Run from the Studio repository root.')
if any(not (source/n).is_file() for n in names): raise SystemExit('Keep all extracted files together.')
updates={}
for p in docs.glob('*.html'):
    if p.name in names or p.name=='studio.html': continue
    text=p.read_text(encoding='utf-8'); m=re.search(r'<nav\b[^>]*>.*?</nav>',text,re.S|re.I)
    if not m: continue
    nav=m.group(); updated=nav
    if 'jellylab.html' not in nav: updated=updated.replace('</nav>','<a href="jellylab.html">JellyLab</a></nav>')
    if 'contact.html' not in nav: updated=updated.replace('</nav>','<a href="contact.html">Contact</a></nav>')
    if updated!=nav: updates[p]=text[:m.start()]+updated+text[m.end():]
for n in names: shutil.copyfile(source/n,docs/n)
for p,text in updates.items(): p.write_text(text,encoding='utf-8')
print('Installed companion website files. Updated navigation:',', '.join(p.name for p in updates) or 'none')
print('Studio application, source and offline ZIP unchanged.')
