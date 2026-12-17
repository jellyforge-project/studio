"""Apply narrowly scoped edits; retain backups and do not replace notebook content."""
from pathlib import Path
import argparse, subprocess, datetime, shutil
p=argparse.ArgumentParser();p.add_argument('--root',default='.');p.add_argument('--restore-notebook-from',help='Optional verified Git ref containing the richer notebook. Restores notebook HTML, JS, CSS as a matching set.');a=p.parse_args()
root=Path(a.root).resolve();here=Path(__file__).resolve().parent
backup=root/('.first-dive-backup-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
changes={}
def read(path):return (root/path).read_bytes().decode('utf-8')
def change(path,content):changes[path]=content.encode('utf-8') if isinstance(content,str) else content
for src,dest in [('first-dive.js','src/app/first-dive.js'),('first-dive.css','src/styles/first-dive.css')]:
 if not (root/dest).exists():raise SystemExit('Run in the repository with First Dive already installed.')
 change(dest,(here/src).read_bytes())
lab='docs/studio-lab.js';s=read(lab)
old="enabled=localStorage.getItem(consentKey)==='1'";new="enabled=localStorage.getItem(consentKey)!=='0'"
if old not in s and new not in s:raise SystemExit('Milestone preference implementation differs; no files changed. Please supply current studio-lab.js.')
s=s.replace('enabled=false,available=', 'enabled=true,available=',1).replace(old,new)
anchor="h.append(exit);h.classList.add('jl-integrated');"
if anchor in s:
 s=s.replace(anchor,"h.append(exit);const links=d.createElement('div');links.id='jf-lab-tour-links';h.append(links);const guide=d.getElementById('jf-tour-guide');if(guide)links.append(guide);links.append(b,exit);h.classList.add('jl-integrated');",1)
elif 'jf-lab-tour-links' not in s:raise SystemExit('Lab navigation differs; no files changed.')
# Keep a keyboard Escape in the tutorial from also dismissing the notebook.
s=s.replace("if(e.key==='Escape'&&!panel.hidden)open(false)});show()", "if(e.key==='Escape'&&!panel.hidden&&!d.querySelector('dialog.jf-tour[open]'))open(false)});show()")
change(lab,s)
nb='docs/jellylab-notebook.html'
if a.restore_notebook_from:
 for path in [nb,'docs/jellylab.js','docs/jellylab.css']:
  data=subprocess.check_output(['git','show',a.restore_notebook_from+':'+path],cwd=root);change(path,data)
html=changes.get(nb,(root/nb).read_bytes()).decode('utf-8')
if 'first-dive.css' not in html:html=html.replace('</head>','<link rel="stylesheet" href="first-dive.css">\n</head>',1)
if 'first-dive.js' not in html:html=html.replace('</head>','<script defer src="first-dive.js"></script>\n</head>',1)
html=html.replace('Optional. No document text is collected.','On by default in JellyLab. Turn off anytime. No document text is collected.').replace('Optional detected milestones are separate.','Detected milestones are separate and can be turned off anytime.')
change(nb,html)
# Save/restore all written files, including generated output if build fails.
for path in set(changes)|{'docs/studio.html','docs/first-dive.js','docs/first-dive.css','docs/JellyForge-offline.zip'}:
 f=root/path
 if f.exists():
  dest=backup/path;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dest)
try:
 for path,data in changes.items():(root/path).write_bytes(data)
 subprocess.run(['python','scripts/studio_build.py','build'],cwd=root,check=True)
 subprocess.run(['python','scripts/studio_build.py','check'],cwd=root,check=True)
except BaseException:
 for f in backup.rglob('*'):
  if f.is_file():shutil.copy2(f,root/f.relative_to(backup))
 raise
print('Applied. Backups:',backup)
print('Notebook content preserved except detection wording and tutorial assets.' if not a.restore_notebook_from else 'Notebook files restored from requested Git ref; review before publication.')
print('Existing explicit detection OFF preferences are preserved. No commit or push performed.')
