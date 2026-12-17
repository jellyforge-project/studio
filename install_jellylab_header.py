from pathlib import Path
import shutil
root=Path.cwd(); here=Path(__file__).resolve().parent
for name in ('studio-lab.js','studio-lab.css'):
    p=root/'docs'/name
    if not p.is_file() or not (here/name).is_file():
        raise SystemExit('Expected companion files missing; no changes made.')
if 'jellyforge.jellylab.detect.v2' not in (root/'docs/studio-lab.js').read_text(encoding='utf-8'):
    raise SystemExit('Expected milestone version not found; no changes made.')
for name in ('studio-lab.js','studio-lab.css'):
    shutil.copyfile(here/name,root/'docs'/name)
    print('Updated docs/'+name)
print('Done. Refresh the localhost tester workspace.')
