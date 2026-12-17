from pathlib import Path
import re
p=Path('docs/index.html'); c=Path('docs/home-polish.css')
if not p.is_file(): raise SystemExit('Run from repository root.')
s=p.read_text(encoding='utf-8')
if 'home-polish.css' in s: raise SystemExit('Homepage polish already installed.')
def section(pattern):
    m=re.search(r'<section\b[^>]*'+pattern+r'[^>]*>.*?</section>',s,re.S)
    if not m: raise SystemExit('Expected homepage section missing: '+pattern+'; no changes made.')
    return m.group()
hero=section(r'class="hero"'); principles=section(r'class="principles"'); features=section(r'id="features"'); about=section(r'id="about"'); release=section(r'class="release-panel"'); bloom=section(r'id="home-founding-bloom"'); workspace=section(r'class="two"')
hero=re.sub(r'<div class="beta-invite">.*?</div>','',hero,flags=re.S)
hero=hero.replace('JELLYFORGE PROJECT · PUBLIC PREVIEW 1.0 RC4','TOOLS FOR THE INDEPENDENTLY CURIOUS').replace('No account or AI service required. Public preview; feedback is welcome.','1.0 RC4 · Public Preview · No account or AI service required.')
hero=hero.replace('</figure></section>','</figure><p class="hp-beta"><a href="jellylab.html">Help shape Studio’s future · Become a beta tester →</a></p></section>')
# Also handle whitespace between tags.
if 'class="hp-beta"' not in hero: hero=hero.replace('</section>','<p class="hp-beta"><a href="jellylab.html">Help shape Studio’s future · Become a beta tester →</a></p></section>')
features=features.replace('<h2>','<div class="tag">MEET JELLYFORGE STUDIO</div><h2>',1)
about=about.replace('<h2>Built from a real student workflow.</h2>','<div class="tag">OUR STORY</div><h2>From one student’s notes to something bigger.</h2>')
release=release.replace('<div class="tag">BUILT WITH CARE</div>','').replace('<h2>Independent by design.</h2>','<h3>Independent by design.</h3>')
story='<div class="hp-story">'+about+release+'</div>'
bloom=re.sub(r'<div class="buttons">.*?</div>','<div class="buttons"><a class="button primary" href="jellylab.html#jf-founding-bloom">Discover our community →</a></div>',bloom,flags=re.S)
footer='''<footer class="hp-footer"><div class="hp-footer-inner"><div><a href="index.html" class="hp-footer-brand">JellyForge</a><p>Tools for the independently curious.</p></div><div><strong>Discover</strong><a href="studio.html">Studio</a><a href="guide.html">Getting started</a><a href="release-notes.html">Release notes</a></div><div><strong>Community</strong><a href="jellylab.html">JellyLab</a><a href="jellylab.html#jf-founding-bloom">Founding Bloom</a><a href="contact.html">Contact</a></div><div><strong>Project</strong><a href="https://github.com/jellyforge-project/studio">GitHub</a><a href="privacy.html">Privacy &amp; limitations</a><a href="licenses.html">Licensing</a></div></div><div class="hp-footer-bottom"><span>JellyForge · Public Preview 1.0 RC4</span><span>Stay curious. ♡</span></div></footer>'''
m=re.search(r'<main(?:\s[^>]*)?>.*?</main>',s,re.S); f=re.search(r'<footer\b[^>]*>.*?</footer>',s,re.S)
if not m or not f: raise SystemExit('Unexpected main/footer; no changes made.')
# Refuse to discard additional sections or custom content.
old=m.group(); remainder=re.sub(r'^<main[^>]*>|</main>$','',old)
for block in [section(r'class="hero"'),principles,section(r'id="features"'),workspace,section(r'id="about"'),section(r'class="release-panel"'),section(r'id="home-founding-bloom"')]: remainder=remainder.replace(block,'',1)
if remainder.strip(): raise SystemExit('Additional homepage content detected; no changes made.')
s=s[:f.start()]+footer+s[f.end():]; s=s[:m.start()]+'<main class="hp-main">\n'+'\n'.join([hero,principles,features,workspace,story,bloom])+'\n</main>'+s[m.end():]
s=s.replace('</head>','<link rel="stylesheet" href="home-polish.css"/></head>',1)
css='''/* Homepage-only polish; shared site styles remain unchanged. */
.hp-main { padding-top: 1.2rem; }
.hp-main > section { margin-block: 2rem; }
.hp-main .hero { display:flex; flex-direction:column; align-items:center; gap:1.2rem; padding:clamp(1.4rem,4vw,3rem); text-align:center; min-height:0; }
.hp-main .hero-copy { max-width:850px; margin:0 auto; padding:0; }
.hp-main .hero h1 { font-size:clamp(2.5rem,5.6vw,4.8rem); line-height:1.06; margin:.55em 0 .35em; }
.hp-main .hero-copy p { margin:.7rem auto; }
.hp-main .hero figure { width:min(100%,1000px); margin:.3rem auto 0; }
.hp-main .hero figure img { display:block; width:100%; height:auto; }
.hp-main .hp-beta { margin:0; font-size:.95rem; }
.hp-main .principles { margin:1.2rem 0 2rem; padding:1rem 0; }
.hp-main .grid .card { padding:1.2rem; }
.hp-main .grid .card h3 { margin:.5rem 0; }
.hp-main .grid .card p { margin:.45rem 0 0; }
.hp-main .feature-icon { color:#9473c7; }
.hp-main .hp-story { border-radius:24px; background:rgba(148,115,199,.09); padding:clamp(1.3rem,3vw,2.5rem); margin:2rem 0; }
.hp-story #about { margin:0; padding:0; }
.hp-story .release-panel { border:0; border-top:1px solid rgba(148,115,199,.25); border-radius:0; background:transparent; margin:1.5rem 0 0; padding:1.3rem 0 0; min-height:0; }
.hp-story .release-stats { margin:1rem auto; }
.hp-main .home-bloom { border:0; background:none; padding:2rem 1rem; margin:1rem 0; }
.hp-main .home-bloom .jf-bloom-art svg { width:76px; height:auto; }
.hp-footer { background:#352647; color:#e9dcf6; text-align:left; padding:2.5rem max(1.4rem,calc((100% - 1200px)/2)); margin:0; }
.hp-footer-inner { display:grid; grid-template-columns:1.5fr repeat(3,1fr); gap:1.5rem; }
.hp-footer-inner > div { display:flex; flex-direction:column; gap:.55rem; }
.hp-footer a { color:#e9dcf6; text-decoration:none; white-space:normal; }
.hp-footer a:hover { text-decoration:underline; }
.hp-footer strong,.hp-footer-brand { color:white; font-weight:700; }
.hp-footer-brand { font-size:1.3rem; }
.hp-footer p { margin:0; font-size:.9rem; }
.hp-footer-bottom { display:flex; justify-content:space-between; flex-wrap:wrap; gap:.6rem; border-top:1px solid #705c85; margin-top:1.6rem; padding-top:1rem; font-size:.8rem; }
.hp-main a:focus-visible,.hp-footer a:focus-visible { outline:2px solid #9473c7; outline-offset:4px; }
@media(max-width:700px){ .hp-footer-inner { grid-template-columns:repeat(2,minmax(0,1fr)); } .hp-main .hero { padding:1.3rem; } }
@media(max-width:380px){ .hp-footer-inner { grid-template-columns:1fr; } }
'''
backup=Path('index.before-home-polish.html')
if backup.exists() or c.exists(): raise SystemExit('Backup or stylesheet already exists; no changes made.')
backup.write_bytes(p.read_bytes()); c.write_text(css,encoding='utf-8'); p.write_text(s,encoding='utf-8')
print('Updated docs/index.html and docs/home-polish.css. Backup: index.before-home-polish.html (do not commit).')
