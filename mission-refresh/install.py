from pathlib import Path
import hashlib,json,shutil,subprocess,sys,datetime,zipfile
ROOT=Path.cwd(); HERE=Path(__file__).resolve().parent
manifest=json.loads((HERE/'manifest.json').read_text(encoding='utf-8'))
def digest(p):return hashlib.sha256(p.read_bytes().replace(b'\r\n',b'\n')).hexdigest()
if not (ROOT/'scripts/studio_build.py').is_file():raise SystemExit('Run from your JellyForge repository folder.')
for name,record in manifest.items():
 p=ROOT/name; payload=HERE/'payload'/name
 if (digest(p) if p.is_file() else None) not in (record['before'],record['after']):raise SystemExit('Stopped before changes: unexpected local version of '+name)
 if digest(payload)!=record['after']:raise SystemExit('Payload integrity mismatch: '+name)
for name in ['francis','sunny','bean','noodle','crinkle','gus']:
 if not (ROOT/'docs/assets/bloom'/f'{name}.png').is_file():raise SystemExit('Missing Bloom artwork: '+name+'. Install Bloom Art first.')
backup=ROOT.parent/('jellyforge-mission-refresh-backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f')); files=list(manifest)+['docs/studio.html','docs/JellyForge-offline.zip']; existing=[]
for name in files:
 p=ROOT/name
 if p.exists():
  dest=backup/name;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest);existing.append(name)
try:
 for name in manifest:
  (ROOT/name).parent.mkdir(parents=True,exist_ok=True);shutil.copy2(HERE/'payload'/name,ROOT/name);print('Updated:',name)
 subprocess.run([sys.executable,'scripts/studio_build.py','build'],check=True)
 subprocess.run([sys.executable,'scripts/studio_build.py','check'],check=True)
 archive=ROOT/'docs/JellyForge-offline.zip'
 if archive.exists():
  with zipfile.ZipFile(archive) as z:
   if z.testzip() or z.read('studio.html')!=(ROOT/'docs/studio.html').read_bytes():raise RuntimeError('Offline ZIP verification failed')
except Exception:
 for name in files:
  if name in existing:shutil.copy2(backup/name,ROOT/name)
  elif (ROOT/name).exists():(ROOT/name).unlink()
 print('Installation failed; files restored.');raise
print('PASS: mission and appearance refresh installed. Backup:',backup)
print('Preview locally before committing. Do not commit the extracted installer folder.')
