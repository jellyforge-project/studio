from pathlib import Path
import re

root = Path('docs')
contact, lab, css = (root / n for n in ('contact.html','jellylab.html','jellylab.css'))
if not all(p.is_file() for p in (contact,lab,css)):
    raise SystemExit('Run from the Studio repository root. No files changed.')
c, l, s = (p.read_text(encoding='utf-8') for p in (contact,lab,css))
support = '''
<section id="jf-support" class="jf-community-panel" aria-labelledby="jf-support-title">
  <div class="jf-support-heading"><span class="jf-support-heart" aria-hidden="true">&#9825;</span><div><div class="jl-kicker">SUPPORT INDEPENDENT DEVELOPMENT</div><h2 id="jf-support-title">Help little ideas grow.</h2></div></div>
  <p>JellyForge is an independent, student-led project. If our tools have made your learning experience a little better, you can help support their continued development.</p>
  <a class="jl-btn jf-support-button" href="https://ko-fi.com/jellyforge" target="_blank" rel="noopener noreferrer">&#9825; Support on Ko-fi <span aria-hidden="true">&#8599;</span><span class="jf-visually-hidden"> (opens in a new tab)</span></a>
  <p class="jl-small">Always optional. Always appreciated. Studio remains free to use. Contributions are not tax-deductible charitable donations.</p>
</section>
'''
participation = '''
<section id="jf-participation" aria-labelledby="jf-participation-title">
  <div class="jl-kicker">YOUR WAY TO EXPLORE</div>
  <h2 id="jf-participation-title">Two ways to be part of JellyLab.</h2>
  <div class="jf-participation-grid">
    <article class="jl-card jf-participation-card"><div class="jl-num">OPEN TO EVERYONE</div><h3>Casual Explorer</h3><p>Explore at your own pace. No registration required.</p><ul><li>Access the tester workspace</li><li>Complete missions and unlock achievements</li><li>Keep a personal Lab Passport</li><li>Share feedback whenever you like</li></ul><a class="jl-btn" href="studio-lab.html">Explore JellyLab</a></article>
    <article class="jl-card jf-participation-card jf-founding-card"><div class="jl-num">FREE COMMUNITY REGISTRATION</div><h3>Founding Tester</h3><p>Help shape what comes next and stay connected to the project.</p><ul><li>Everything an Explorer can do</li><li>Occasional testing invitations and updates</li><li>Opportunities to suggest future features</li><li>Optional public recognition</li></ul><a class="jl-btn jl-primary" href="https://tally.so/r/VpZl2g">Become a Founding Tester</a></article>
  </div>
</section>
<section id="jf-founding-bloom" class="jf-community-panel jf-bloom" aria-labelledby="jf-bloom-title">
  <div class="jl-kicker">THE PEOPLE BEHIND THE DISCOVERIES</div><h2 id="jf-bloom-title">The Founding Bloom</h2><p class="jf-bloom-motto">Good things grow through curiosity.</p>
  <p>Our founding testers help make JellyForge more useful, accessible and intuitive for everyone.</p>
  <div class="jf-bloom-art" aria-hidden="true">'''+''.join(f'''<svg viewBox="0 0 80 85" width="70" height="75" style="--jelly:{color}"><circle cx="40" cy="40" r="37" fill="var(--jelly)" opacity=".15"/><path d="M18 35 C18 7 62 7 62 35 Q56 43 49 36 Q44 43 40 36 Q34 43 29 36 Q23 43 18 35Z" fill="var(--jelly)"/><path d="M29 43 Q16 52 32 63 M40 43 Q52 53 39 69 M51 43 Q65 53 49 63" fill="none" stroke="var(--jelly)" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="27" r="2.5" fill="white"/><circle cx="48" cy="27" r="2.5" fill="white"/><path d="M36 32 Q40 36 44 32" fill="none" stroke="white" stroke-width="1.5"/></svg>''' for color in ('#9876cb','#6489ae','#bd7999'))+'''</div>
  <p>Our bloom is just beginning. Public acknowledgments will appear here as consenting founding testers join.</p>
  <a class="jl-btn jl-primary" href="https://tally.so/r/VpZl2g">Join the Founding Bloom</a><p class="jl-small">Recognition is always optional. No account or payment required.</p>
</section>
'''
styles = '''
/* JellyForge community and voluntary support */
.jl .jf-community-panel { padding: clamp(1.2rem, 3vw, 2rem); border: 1px solid var(--jl-border, #9473c74d); border-radius: 20px; background: rgba(148,115,199,.09); }
.jl .jf-community-panel h2 { margin: .35rem 0 .7rem; }
.jl .jf-support-heading { display:flex; align-items:center; gap:1rem; }
.jl .jf-support-heart { flex:0 0 58px; height:58px; display:grid; place-items:center; border-radius:50%; background:rgba(148,115,199,.17); color:inherit; font-size:2rem; }
.jl .jf-support-button { background:rgba(148,115,199,.16); }
.jl .jf-participation-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem; }
.jl .jf-participation-card { display:flex; flex-direction:column; align-items:flex-start; }
.jl .jf-participation-card ul { padding-inline-start:1.25rem; margin: .4rem 0 1.2rem; line-height:1.65; }
.jl .jf-participation-card .jl-btn { margin-top:auto; }
.jl .jf-founding-card { background:rgba(148,115,199,.08); }
.jl .jf-bloom { text-align:center; }
.jl .jf-bloom-motto { font-style:italic; }
.jl .jf-bloom-art { display:flex; justify-content:center; flex-wrap:wrap; gap:.8rem; margin:1rem 0; }
.jl .jf-visually-hidden { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; border:0; }
@media(max-width:650px) { .jl .jf-participation-grid { grid-template-columns:1fr; } }
'''
if 'id="jf-support"' not in c:
    if c.count('</main>') != 1 or 'tally.so/embed/0VEPOQ' not in c: raise SystemExit('Unexpected Contact page; no files changed.')
    c=c.replace('</main>',support+'</main>',1)
if 'id="jf-participation"' not in l:
    m=re.search(r'<section\b[^>]*class="jl-hero"[^>]*>.*?</section>',l,re.S)
    if not m or 'studio-lab.html' not in m.group(): raise SystemExit('Unexpected JellyLab hero; no files changed.')
    hero=m.group().replace('THE JELLYFORGE COMMUNITY · FOUNDING TESTERS','THE JELLYFORGE COMMUNITY')
    hero=hero.replace('Join JellyLab ↗','Become a Founding Tester ↗').replace('Launch tester workspace ↗','Explore without registering ↗')
    l=l[:m.start()]+hero+participation+l[m.end():]
if '/* JellyForge community and voluntary support */' not in s: s=s.rstrip()+'\n'+styles
for p,v in ((contact,c),(lab,l),(css,s)):
    if p.read_text(encoding='utf-8')!=v:
        p.write_text(v,encoding='utf-8'); print('Updated:',p)
    else: print('Already updated:',p)
print('Done. Refresh Contact and JellyLab.')
