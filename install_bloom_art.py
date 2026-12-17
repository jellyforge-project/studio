from pathlib import Path
import re, shutil
root=Path('docs'); source=Path('bloom-assets'); names=['francis','sunny','bean','noodle','crinkle','gus']
files=[root/n for n in ('index.html','jellylab.html','licenses.html','style.css')]
assets=[n+'.png' for n in names]+['CREDITS.md']
if not all(p.is_file() for p in files) or not all((source/n).is_file() for n in assets):
    raise SystemExit('Missing website files or bloom-assets folder. Extract ZIP in repository root. No changes made.')
changes={}
art='<div class="jf-bloom-art jf-real-bloom" aria-hidden="true">'+''.join(f'<img src="assets/bloom/{n}.png" alt="" width="96" height="96" loading="lazy"/>' for n in names)+'</div><p class="jf-bloom-credit"><a href="licenses.html#bloom-art-credits">Illustration credits</a></p>'
for p in files[:2]:
    s=p.read_text(encoding='utf-8')
    if 'jf-real-bloom' in s: continue
    pattern=r'<div\b[^>]*class="[^"]*\bjf-bloom-art\b[^"]*"[^>]*>.*?</div>'
    matches=list(re.finditer(pattern,s,re.S))
    if len(matches)!=1 or '<svg' not in matches[0].group(): raise SystemExit(f'Unexpected artwork in {p}; no changes made.')
    changes[p]=re.sub(pattern,lambda m:art,s,count=1,flags=re.S)
p=files[2]; s=p.read_text(encoding='utf-8')
if 'id="bloom-art-credits"' not in s:
    entries=[('Awe','358591','awe'),('Secret','358587','secret'),('Happy','358586','happy'),('Dead','358590','dead'),('In Love','358592','in-love'),('Hurt','358585','hurt')]
    block='<section id="bloom-art-credits"><h2>Founding Bloom illustration credits</h2><p>Jellyfish illustrations by Elena Rimeikaite from Noun Project, licensed under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Recolored, renamed and resized by JellyForge. These illustrations are not covered by the JellyForge MIT license.</p><ul>'+''.join(f'<li>{title} (icon {id}) by Elena Rimeikaite from <a href="https://thenounproject.com/browse/icons/term/{slug}/">Noun Project</a></li>' for title,id,slug in entries)+'</ul><p><a href="assets/bloom/CREDITS.md">Asset credit record</a></p></section>'
    if s.count('</main>')!=1: raise SystemExit('Unexpected licensing page; no changes made.')
    changes[p]=s.replace('</main>',block+'</main>',1)
p=files[3]; s=p.read_text(encoding='utf-8'); marker='/* Founding Bloom artwork */'
if marker not in s: changes[p]=s.rstrip()+'\n'+marker+'\n.jf-bloom-art.jf-real-bloom { display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:clamp(.3rem,1.5vw,1rem); }\n.jf-bloom-art.jf-real-bloom img { display:block; width:clamp(65px,10vw,100px); height:auto; aspect-ratio:1; object-fit:contain; border:0; box-shadow:none; background:#faf7fc; border-radius:16px; }\n.jf-bloom-credit { font-size:.75rem; text-align:center; margin:.35rem 0 1rem; }\n'
# Validate all page targets before writing. Keep backups outside docs.
backup=Path('.git')/'bloom-art-backup' if Path('.git').is_dir() else Path('bloom-art-backup')
backup.mkdir(parents=True,exist_ok=True)
for p in changes:
    b=backup/p.name
    if not b.exists(): shutil.copy2(p,b)
dest=root/'assets'/'bloom'; dest.mkdir(parents=True,exist_ok=True)
for n in assets: shutil.copy2(source/n,dest/n)
for p,v in changes.items(): p.write_text(v,encoding='utf-8'); print('Updated:',p)
print('Done. Refresh homepage and JellyLab. No Studio rebuild required.')
