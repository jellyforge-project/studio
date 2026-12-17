from pathlib import Path
import re

root = Path.cwd()
template = root / 'src/studio.template.html'
welcome = root / 'src/app/welcome.js'
css = root / 'src/styles/08-jellyforge-brand.css'
if not all(p.is_file() for p in (template, welcome, css, root/'docs/index.html')):
    raise SystemExit('Run this from the Studio repository root.')

def read(p):
    return p.read_bytes().decode('utf-8')

changes = {}
t = read(template)
# Recover only the original top header from the tracked baseline.
import subprocess
baseline = subprocess.check_output(['git','show','HEAD:src/studio.template.html']).decode('utf-8')
pattern = r'(<div id="studioTop">)\s*<header>.*?</header>'
original = re.search(pattern, baseline, flags=re.S)
current = re.search(pattern, t, flags=re.S)
if not original or not current:
    raise SystemExit('Cannot locate Studio header; no files changed.')
t = t[:current.start()] + original.group() + t[current.end():]
changes[template] = t

j = read(welcome)
old = "const brand=document.createElement('span');brand.className='brand45';brand.innerHTML=logo;"
new = "const brand=document.createElement('a');brand.className='brand45 jf-studio-logo-home';brand.href='https://jellyforge-project.github.io/studio/';brand.target='_blank';brand.rel='noopener noreferrer';brand.setAttribute('aria-label','JellyForge home (opens in a new tab)');brand.innerHTML=logo;"
if old in j:
    j = j.replace(old, new, 1)
elif new not in j:
    raise SystemExit('Unexpected Studio logo code; no files changed.')
changes[welcome] = j

# Insert the separate Home link after existing header initialization, not into the
# original template where legacy header transformations can consume it.
marker = '<!-- JF HOME LINK -->'
if marker not in t:
    addition = '''\n<!-- JF HOME LINK -->\n<script>\nwindow.addEventListener('DOMContentLoaded', function () {\n  const header = document.querySelector('#studioTop header');\n  if (!header || header.querySelector('.jf-studio-home')) return;\n  const link = document.createElement('a');\n  link.className = 'jf-studio-home';\n  link.href = 'https://jellyforge-project.github.io/studio/';\n  link.target = '_blank';\n  link.rel = 'noopener noreferrer';\n  link.textContent = 'Home';\n  link.setAttribute('aria-label', 'JellyForge home (opens in a new tab)');\n  header.appendChild(link);\n});\n</script>\n'''
    # Template may omit closing body; append after existing script blocks.
    t = re.sub(r'</body\s*>', lambda m: addition+m.group(), t, count=1, flags=re.I) if re.search(r'</body\s*>',t,re.I) else t+addition
    changes[template] = t

c = read(css)
if '/* JF clickable logo and separate Home */' not in c:
    c += '''\n/* JF clickable logo and separate Home */\n@media screen {\n  #studioTop header .jf-studio-logo-home { text-decoration: none; color: inherit; flex-shrink: 0; }\n  #studioTop header .jf-studio-home { display: inline-flex; align-items: center; justify-content: center; flex: 0 0 auto; margin-inline-start: 8px; padding: 6px 12px; border: 1px solid #9473c766; border-radius: 8px; color: inherit; font-size: 12px; font-weight: 600; text-decoration: none; white-space: nowrap; }\n  #studioTop header .jf-studio-home:hover { background: #9473c726; }\n  #studioTop header .jf-studio-home:focus-visible, #studioTop header .jf-studio-logo-home:focus-visible { outline: 2px solid #9473c7; outline-offset: 3px; }\n}\n@media print { .jf-studio-home { display: none !important; } }\n'''
changes[css] = c

for p in sorted((root/'docs').glob('*.html')):
    if p.name in ('studio.html','studio-lab.html','jellylab-notebook.html'):
        continue
    s = read(p)
    # Restrict replacement to the header and the recognized existing logo/name pair.
    def header_fix(m):
        h = m.group()
        if 'jf-brand' in h:
            return h.replace('<strong>JellyForge Studio</strong>', '<strong>JellyForge</strong>', 1)
        pattern = r'(<img\b(?=[^>]*\bclass=["\']jf-logo["\'])[^>]*>\s*)<strong>JellyForge(?: Studio)?</strong>'
        return re.sub(pattern, lambda x: '<a class="jf-brand" href="index.html" aria-label="JellyForge home">'+x.group(1)+'<strong>JellyForge</strong></a>', h, count=1)
    n = re.sub(r'<header\b[^>]*>.*?</header>', header_fix, s, count=1, flags=re.S|re.I)
    if n != s:
        changes[p] = n
    elif 'jf-brand' not in n:
        print('Review manually (unrecognized header):', p.name)

for p, value in changes.items():
    if read(p) != value:
        p.write_bytes(value.encode('utf-8'))
        print('Updated:', p.relative_to(root))
print('Done. Rebuild Studio, then preview before committing.')
