from pathlib import Path
import shutil
root=Path.cwd(); source=Path(__file__).resolve().parent
files=['jellylab-notebook.html','jellylab.js','jellylab.css','studio-lab.html','studio-lab.js']
if not (root/'docs'/'studio.html').is_file(): raise SystemExit('Run this from the Studio repository root.')
for name in files:
    if not (source/name).is_file(): raise SystemExit('Missing '+name)
for name in files:
    shutil.copyfile(source/name, root/'docs'/name)
    print('Updated docs/'+name)
print('Done. Studio and the offline ZIP are unchanged.')
