"""Run from the JellyForge repository root, with these three files together."""
from pathlib import Path
import shutil
root=Path.cwd(); source=Path(__file__).resolve().parent; docs=root/'docs'; home=docs/'index.html'
if not home.is_file() or not (docs/'studio.html').is_file():
    raise SystemExit('Run this from the JellyForge Studio repository root.')
text=home.read_text(encoding='utf-8')
nav='<a href="guide.html">Guide</a>'
if 'href="jellylab.html"' not in text:
    if nav not in text: raise SystemExit('Homepage navigation differs; no files changed.')
    text=text.replace(nav,nav+'<a href="jellylab.html">JellyLab</a>',1)
for old,new in [('PRIVATE RELEASE CANDIDATE 1.0 RC4','PUBLIC PREVIEW 1.0 RC4'),('Private preview; not yet a public release.','Public preview; feedback is welcome.'),('RC4 remains a private candidate while final security, licensing and accessibility reviews continue.','RC4 is a public preview with documented licensing, security and accessibility limitations.'),('1.0 RC4 · Release candidate','1.0 RC4 · Public Preview')]:
    text=text.replace(old,new)
for name in ('jellylab.html','jellylab.css'):
    if not (source/name).is_file(): raise SystemExit('Missing '+name)
    target=docs/name
    if target.exists() and target.read_bytes()!=(source/name).read_bytes(): raise SystemExit('Existing '+name+' differs; no files changed.')
for name in ('jellylab.html','jellylab.css'):
    shutil.copyfile(source/name,docs/name)
home.write_text(text,encoding='utf-8')
print('JellyLab installed. Only docs/index.html, docs/jellylab.html and docs/jellylab.css were touched.')
