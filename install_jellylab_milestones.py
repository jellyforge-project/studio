from pathlib import Path
import shutil
root=Path.cwd(); here=Path(__file__).resolve().parent
js=root/'docs/studio-lab.js'; css=root/'docs/studio-lab.css'
if not js.is_file() or not css.is_file() or 'jellyforge.jellylab.detect.v1' not in js.read_text(encoding='utf-8'):
    raise SystemExit('Expected compact companion not found; no files changed.')
new=(here/'studio-lab.js').read_bytes()
extra=(here/'studio-lab.css').read_text(encoding='utf-8').split('\n.lab-toast{',1)[1]
old=css.read_text(encoding='utf-8')
if '.lab-toast{' not in old: css.write_text(old+'\n.lab-toast{'+extra,encoding='utf-8')
js.write_bytes(new)
print('Updated docs/studio-lab.js and docs/studio-lab.css. No Studio rebuild needed.')
