from pathlib import Path
import hashlib,json,shutil,datetime
root=Path.cwd(); here=Path(__file__).resolve().parent; manifest=json.loads((here/'manifest.json').read_text()); docs=root/'docs'
def digest(p):return hashlib.sha256(p.read_bytes().replace(b'\r\n',b'\n')).hexdigest()
for n,(before,after) in manifest.items():
 if not (docs/n).is_file() or digest(docs/n) not in (before,after):raise SystemExit('Stopped before changes: unexpected version of '+n)
 if digest(here/n)!=after:raise SystemExit('Payload mismatch: '+n)
backup=root.parent/('jellyforge-notebook-backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'));backup.mkdir()
for n in manifest:shutil.copy2(docs/n,backup/n)
try:
 for n in manifest:shutil.copy2(here/n,docs/n);print('Updated:',n)
except Exception:
 for n in manifest:shutil.copy2(backup/n,docs/n)
 raise
print('PASS: notebook polish installed. Backup:',backup)
