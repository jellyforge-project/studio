from pathlib import Path
import re
root = Path('docs')
lab = root / 'jellylab.html'
home = root / 'index.html'
css = root / 'style.css'
if not all(p.is_file() for p in (lab, home, css)):
    raise SystemExit('Run from the Studio repository root.')

if "jf-hero-choices" not in lab.read_text(encoding="utf-8"):
    exec('from pathlib import Path\nimport re\np=Path(\'docs/jellylab.html\')\nif not p.is_file(): raise SystemExit(\'Run from the Studio repository root.\')\ns=p.read_text(encoding=\'utf-8\')\nif \'id="jf-participation"\' not in s: raise SystemExit(\'Participation section not found. No changes made.\')\nhero=re.search(r\'<section\\b[^>]*class="jl-hero"[^>]*>.*?</section>\',s,re.S)\npart=re.search(r\'<section\\b[^>]*id="jf-participation"[^>]*>.*?</section>\',s,re.S)\nif not hero or not part: raise SystemExit(\'Unexpected layout. No changes made.\')\nif hero.start()<part.start()<hero.end(): raise SystemExit(\'Already updated.\')\nif s[hero.end():part.start()].strip(): raise SystemExit(\'Unexpected content between sections. No changes made.\')\nh=hero.group(); actions=re.compile(r\'<div class="jl-actions">\\s*<a[^>]*href="https://tally.so/r/VpZl2g"[^>]*>.*?</a>\\s*<a[^>]*href="studio-lab.html"[^>]*>.*?</a>\\s*</div>\',re.S)\nif len(actions.findall(h))!=1: raise SystemExit(\'Expected hero buttons not found. No changes made.\')\ninner=re.search(r\'<div class="jf-participation-grid">.*\',part.group(),re.S).group().rsplit(\'</section>\',1)[0].strip()\ninner=inner.replace(\'class="jf-participation-grid"\',\'class="jf-participation-grid jf-hero-choices"\',1)\nh=actions.sub(lambda m: \'\\n\'+inner+\'\\n\',h,count=1)\nnew=s[:hero.start()]+h+s[part.end():]\np.write_text(new,encoding=\'utf-8\')\ncss=Path(\'docs/jellylab.css\')\nif css.is_file():\n t=css.read_text(encoding=\'utf-8\'); marker=\'/* Hero participation choices */\'\n if marker not in t: css.write_text(t.rstrip()+\'\\n\'+marker+\'\\n.jl .jf-hero-choices { margin: 1.5rem 0 1rem; text-align:left; }\\n.jl .jf-hero-choices .jl-card { background: var(--jl-card, transparent); }\\n.jl .jf-hero-choices .jf-founding-card { background: rgba(148,115,199,.10); }\\n\',encoding=\'utf-8\')\nprint(\'Updated JellyLab landing page. Refresh the browser.\')\n', {})
else: print("JellyLab hero already updated.")

# Copy the existing decorative artwork, not any private registration data.
s = lab.read_text(encoding='utf-8')
art = re.search(r'<div class="jf-bloom-art"[^>]*>.*?</div>', s, re.S)
if not art: raise SystemExit('Founding Bloom artwork not found. Run the community installer first.')
h = home.read_text(encoding='utf-8')
if h.count('</main>') != 1: raise SystemExit('Unexpected homepage layout; no homepage changes made.')
section = """
<section id="home-founding-bloom" aria-labelledby="home-bloom-title" class="home-bloom">
  <div class="tag">THE PEOPLE BEHIND THE DISCOVERIES</div>
  <h2 id="home-bloom-title">The Founding Bloom</h2>
  <p class="home-bloom-motto">Good things grow through curiosity.</p>
  <p>Meet the community helping shape JellyForge into a more useful, accessible and intuitive project for everyone.</p>
  """ + art.group() + """
  <p>Our bloom is just beginning. Come explore, experiment and help us grow.</p>
  <div class="buttons"><a class="button primary" href="jellylab.html#jf-founding-bloom">Meet the Founding Bloom</a><a class="button" href="https://tally.so/r/VpZl2g">Become a Founding Tester</a></div>
  <p class="small">Free to join. Public recognition is always optional.</p>
</section>
"""
style = """
/* Homepage Founding Bloom */
.home-bloom { text-align:center; padding:clamp(1.5rem,4vw,3rem); margin:2rem 0; border:1px solid rgba(148,115,199,.25); border-radius:24px; background:rgba(148,115,199,.09); }
.home-bloom h2 { margin:.4rem 0; }
.home-bloom p { max-width:680px; margin:.8rem auto; }
.home-bloom-motto { font-style:italic; }
.home-bloom .jf-bloom-art { display:flex; justify-content:center; flex-wrap:wrap; gap:1rem; margin:1.2rem auto; }
.home-bloom .buttons { justify-content:center; flex-wrap:wrap; }
"""
if 'id="home-founding-bloom"' not in h:
    home.write_text(h.replace('</main>',section+'</main>',1),encoding='utf-8')
    print('Updated homepage Founding Bloom.')
else: print('Homepage Founding Bloom already present.')
t=css.read_text(encoding='utf-8')
if '/* Homepage Founding Bloom */' not in t: css.write_text(t.rstrip()+'\n'+style,encoding='utf-8')
print('Done. Refresh homepage and JellyLab.')
