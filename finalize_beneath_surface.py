from pathlib import Path
from datetime import datetime
import zipfile, hashlib, shutil, io
root=Path.cwd()
paths=['CHANGELOG.md','THIRD-PARTY-NOTICES.txt','docs/privacy.html','docs/release-notes.html','docs/JellyForge-offline.zip']
old={p:(root/p).read_bytes() for p in paths}
new=dict(old)
heading='Beneath the Surface'
summary='''- Refresh the website and add Light, Dark and System appearance options.
- Introduce JellyLab, Founding Bloom, six exploration missions and a local Lab Notebook with optional milestone detection, companions, progressive hints and rewards.
- Add voluntary feedback shortcuts to Studio and JellyLab, plus optional community registration and project support.
- Retain the 1.0 RC4 Public Preview designation; this is not a stable release.
'''
credits=(root/'docs/assets/bloom/CREDITS.md').read_text(encoding='utf-8')
for name in ('francis','sunny','bean','noodle','crinkle','gus'):
    if not (root/f'docs/assets/bloom/{name}.png').is_file(): raise SystemExit('Missing artwork: '+name)
def txt(p): return old[p].decode('utf-8').replace('\r\n','\n')
def put(p,s): new[p]=s.encode('utf-8')
p=paths[0]; s=txt(p)
if heading not in s: put(p,s.rstrip()+'\n\n## 1.0 RC4 — Beneath the Surface (community update)\n'+summary)
p=paths[1]; s=txt(p)
if 'Art behind the Bloom' not in s: put(p,s.rstrip()+'\n\n'+credits.rstrip()+'\n')
p=paths[2]; s=txt(p).replace('GitHub Pages is the planned host','GitHub Pages is the host').replace('The supplied website has no analytics scripts or remote font requests.','JellyForge does not include its own analytics scripts or remote font requests. Embedded third-party services may make their own network requests.')
marker='<h2>Community services and feedback</h2>'
if marker not in s:
    assert s.count('</main>')==1
    s=s.replace('</main>','<section>'+marker+'<p>Optional registration, feedback and contact forms use Tally. The embedded contact form may connect to Tally when the Contact page loads. Feedback shortcuts open an external form; document contents and notebook records are not automatically attached. Feedback is voluntary and is not required to earn rewards. Review any screenshots or details before submitting. Optional contributions use Ko-fi. These external services have their own privacy practices: <a href="https://tally.so/help/privacy-policy">Tally</a> and <a href="https://more.ko-fi.com/privacy">Ko-fi</a>. Internet access is needed to use these services.</p></section></main>')
put(p,s)
p=paths[3]; s=txt(p)
if heading not in s:
    anchor='<h1>Release notes</h1>'; assert s.count(anchor)==1
    import html
    s=s.replace(anchor,anchor+'<h2>1.0 RC4 · Beneath the Surface</h2><ul>'+''.join('<li>'+html.escape(line[2:])+'</li>' for line in summary.splitlines())+'</ul>')
put(p,s)
p=paths[4]; buf=io.BytesIO()
with zipfile.ZipFile(io.BytesIO(old[p])) as z:
    assert z.testzip() is None
    assert z.read('studio.html')==(root/'docs/studio.html').read_bytes(), 'Offline Studio differs from hosted Studio'
    notice=[n for n in z.namelist() if Path(n).name=='THIRD-PARTY-NOTICES.txt']
    if len(notice)!=1: raise SystemExit('Expected exactly one offline third-party notice; no files changed')
    with zipfile.ZipFile(buf,'w') as out:
        out.comment=z.comment
        for entry in z.infolist():
            name=Path(entry.filename).name
            data=new[paths[1]] if entry.filename==notice[0] else new[paths[0]] if name=='CHANGELOG.md' else z.read(entry)
            out.writestr(entry,data)
with zipfile.ZipFile(buf) as z:
    assert z.testzip() is None
    assert z.read(notice[0])==new[paths[1]]
    assert z.read('studio.html')==(root/'docs/studio.html').read_bytes()
new[p]=buf.getvalue()
backup=Path.home()/'JellyForge-backups'/('release-docs-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
for p,data in old.items():
    dest=backup/p; dest.parent.mkdir(parents=True,exist_ok=True); dest.write_bytes(data)
try:
    for p,data in new.items(): (root/p).write_bytes(data)
except BaseException:
    for p,data in old.items(): (root/p).write_bytes(data)
    raise
print('PASS: Release documentation and offline notices updated.')
print('Offline SHA256:',hashlib.sha256(new[paths[4]]).hexdigest())
print('Backups:',backup)
