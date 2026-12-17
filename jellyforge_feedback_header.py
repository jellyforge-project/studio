"""JellyForge feedback and responsive header update. Run from repository root."""
from pathlib import Path
from datetime import datetime
import shutil, subprocess, sys

paths=['src/app/welcome.js','src/styles/15-base.css','docs/studio-lab.js','docs/jellylab.js','docs/jellylab.css']
p={n:Path(n) for n in paths}
s={n:f.read_text(encoding='utf-8') for n,f in p.items()}
marker='/* JF feedback header v1 */'
if marker in s[paths[1]]:
    print('Already installed.');sys.exit(0)
def replace(n,a,b):
    if s[n].count(a)!=1: raise SystemExit('Unexpected source in '+n+'; no changes made.')
    s[n]=s[n].replace(a,b)
replace(paths[0],'head.append(about);', '''head.append(about);
const jfFeedback=document.createElement('a');jfFeedback.className='jf-feedback-link';jfFeedback.href='https://tally.so/r/WJAoov';jfFeedback.target='_blank';jfFeedback.rel='noopener noreferrer';jfFeedback.setAttribute('aria-label','Share feedback (opens external form in a new tab)');jfFeedback.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 4h16v12H9l-5 4z"/></svg><span>Feedback</span>';head.append(jfFeedback);''')
replace(paths[0],"ad.querySelector('.about-copy45').append(discover);", """ad.querySelector('.about-copy45').append(discover);const feedbackInfo=document.createElement('p');feedbackInfo.textContent='Feedback opens an optional external Tally form and requires internet. No document contents, notebook name or progress are attached automatically. Please remove private information from any uploads.';ad.querySelector('.about-copy45').append(feedbackInfo);""")
# The tester embeds regular Studio: reuse the new shared link, never add a duplicate.
replace(paths[2],"const feedback=d.createElement('a');feedback.className='jl-exit jl-feedback-shortcut';feedback.href='https://tally.so/r/WJAoov';feedback.target='_blank';feedback.rel='noopener noreferrer';feedback.textContent='Feedback';h.append(feedback);", "const feedback=h.querySelector('.jf-feedback-link');if(feedback)feedback.classList.add('jl-feedback-shortcut');")
replace(paths[2],"tag.textContent='TESTING MODE';title.append(tag)","tag.textContent='TESTING MODE';title.append(tag)")
replace(paths[2],"sub.textContent='JellyForge Studio · Explore. Experiment. Improve.';", """sub.textContent='Explore. Experiment. Improve.';const info=d.querySelector('#aboutDialog45 .about-copy45');if(info&&!info.querySelector('.jl-mode-info')){const p=d.createElement('p');p.className='jl-mode-info';p.textContent='JellyLab testing mode · Local workspace · No account required.';info.append(p);} """)
s[paths[1]]+='''\n/* JF feedback header v1 */
@media screen {
#studioTop header, #studioTop header.jl-integrated {display:flex;flex-wrap:wrap!important;align-items:center;gap:8px!important;}
#studioTop header .brand-row451 {flex:1 0 auto!important;min-width:0;max-width:100%;}
#studioTop header .brand-copy451 {min-width:0;}
#studioTop header .brand-copy451 h1 {white-space:nowrap;font-size:clamp(17px,2vw,23px);}
#studioTop header .brand-copy451 p {font-size:12px;line-height:1.35;}
#studioTop header :is(button,select,a.jf-studio-home,a.jl-exit,a.jf-feedback-link) {flex:0 0 auto;white-space:nowrap;margin-inline:0!important;}
#studioTop header .jf-feedback-link {display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:8px 12px;border:1px solid #9473c780;border-radius:8px;color:#56377d;background:#9473c712;text-decoration:none;font-size:12px;font-weight:550;}
#studioTop header .jf-feedback-link:hover {background:#9473c730;}
#studioTop header .jf-feedback-link:focus-visible {outline:2px solid #9473c7;outline-offset:3px;}
html[data-jf-theme=dark] #studioTop header .jf-feedback-link,#studioTop header.jl-integrated .jf-feedback-link {color:#f0e5ff!important;background:#59416f!important;border-color:#9d86b4!important;}
@media(max-width:1450px){#studioTop header .local-label{display:none!important;}#studioTop header .jl-mode{display:none!important;}}
@media(max-width:1000px){#studioTop header .brand-row451{flex:1 0 100%!important;}#studioTop header{padding:8px 12px!important;}}
@media(max-width:480px){#studioTop header .brand-copy451 h1{white-space:normal;}#studioTop header .brand-copy451 p{font-size:11px;}#studioTop header :is(button,select,a.jf-studio-home,a.jl-exit,a.jf-feedback-link){padding:6px 8px!important;font-size:11px!important;}}
}
@media print{.jf-feedback-link{display:none!important;}}
'''
# Non-blocking invitation only for newly completed missions; no initial-load prompts.
replace(paths[3],"details.append(actions);card.append(details);", """details.append(actions);const ripple=document.createElement('aside');ripple.className='jl-mission-ripple';ripple.hidden=true;const rippleTitle=document.createElement('strong');rippleTitle.textContent='Nicely done, explorer!';const rippleText=document.createElement('p');rippleText.textContent='What surprised you during this mission?';const rippleLink=document.createElement('a');rippleLink.className='jl-btn';rippleLink.href='https://tally.so/r/WJAoov';rippleLink.target='_blank';rippleLink.rel='noopener noreferrer';rippleLink.textContent='Share a little discovery ↗';const later=document.createElement('button');later.type='button';later.className='jl-btn';later.textContent='Maybe later';later.onclick=()=>{ripple.hidden=true};ripple.append(rippleTitle,rippleText,rippleLink,later);details.append(ripple);card.append(details);""")
replace(paths[3],'controls.push({id,checks,notes,progress,details,card,bar,pick,title});','controls.push({id,checks,notes,progress,details,card,bar,pick,title,ripple});')
replace(paths[3],"if(!initializing)for(const i of newly){try{window.parent.jlCelebrateMission?.(i)}catch{}}", "if(!initializing)for(const i of newly){try{window.parent.jlCelebrateMission?.(i)}catch{}if(i<6&&controls[i])controls[i].ripple.hidden=false;}")
s[paths[4]]+='''\n/* JF optional mission feedback v1 */
@media screen{body.jl-ocean .jl-mission-ripple{margin:12px 0;padding:12px;background:var(--ocean-bg);border-left:3px solid var(--ocean-gold);border-radius:8px;}body.jl-ocean .jl-mission-ripple[hidden]{display:none!important;}body.jl-ocean .jl-mission-ripple strong{color:var(--ocean-gold);}body.jl-ocean .jl-mission-ripple p{margin:6px 0 10px;}body.jl-ocean .jl-mission-ripple .jl-btn{display:inline-flex;margin:3px 4px 3px 0;}}
@media print{.jl-mission-ripple{display:none!important;}}
'''
backup=Path.home()/'JellyForge-backups'/('feedback-header-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
outputs=[Path('docs/studio.html'),Path('docs/JellyForge-offline.zip')]
for f in [*p.values(),*outputs]:
    if f.exists():
        dest=backup/f;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(f,dest)
try:
    for n,f in p.items():f.write_text(s[n],encoding='utf-8')
    for action in ('build','check'):subprocess.run([sys.executable,'scripts/studio_build.py',action],check=True)
except BaseException:
    for f in [*p.values(),*outputs]:
        if (backup/f).exists():shutil.copy2(backup/f,f)
    raise
print('Feedback and header update installed. Backups:',backup)
