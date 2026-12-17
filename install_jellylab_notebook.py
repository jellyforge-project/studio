from pathlib import Path
import shutil
root=Path.cwd(); src=Path(__file__).resolve().parent; docs=root/'docs'
files=('jellylab.html','jellylab.css','jellylab.js')
if not (docs/'jellylab.html').is_file() or not (docs/'studio.html').is_file():
    raise SystemExit('Run from the Studio repository root after installing JellyLab.')
if any(not (src/name).is_file() for name in files): raise SystemExit('Keep all four extracted files together.')
for name in files: shutil.copyfile(src/name,docs/name)
print('JellyLab Notebook installed: only docs/jellylab.html, docs/jellylab.css and docs/jellylab.js updated.')
