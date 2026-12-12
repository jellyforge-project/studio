(()=>{'use strict';
const $=id=>document.getElementById(id), key='jellyforge.jellylab.detect.v2', oldKey='jellyforge.jellylab.detect.v1';
const defs={edit:['Making Waves','Edit the Markdown document'],sample:['Curious Scholar','Open the sample chooser'],math:['Equation Explorer','See rendered math after an edit'],matrix:['Matrix Explorer','See a rendered matrix after an edit'],search:['Deep Dive','Open Find & replace'],print:['Print Pioneer','Request printing'],export:['Archivist','Request a project or Markdown export'],inline:['Inline Explorer','Render inline math after editing'],display:['Display Explorer','Render displayed math after editing'],pages:['Beyond the Page','Generate multiple pages after editing'],paperSize:['Paper Shifter','Change the paper size'],visual:['Visual Voyager','Open Visual Edit'],import:['Document Diver','Apply an imported document'],headingFormat:['Styled Scholar','Render a heading and formatted text'],list:['List Maker','Render a list']};
const missionRewards=[['First Splash','Complete First Contact'],['Math Jelly','Complete Math Madness'],['Paper Wizard','Complete Paper Trail'],['Chaos Scientist','Complete Controlled Chaos'],['Deep Sea Explorer','Complete Off the Grid'],['Pocket Pioneer','Complete Pocket Jelly'],['Curious Mind','Complete three missions'],['JellyMaster','Complete all six missions'],['Founding Explorer','Try at least one objective in every mission']];
window.jlCelebrateMission=i=>{if(Number.isInteger(i)&&missionRewards[i])notify('mission:'+i)};
let earned=new Set(),enabled=false,available=false,attached=null,observer=null,controls=null,edited=false,timer;
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))earned=new Set(saved.filter(k=>Object.hasOwn(defs,k)));if(localStorage.getItem(oldKey)==='1')earned.add('edit')}catch{}
const consentKey='jellyforge.jellylab.optin.v1';try{enabled=localStorage.getItem(consentKey)==='1'}catch{}
let connection='Connecting to Studio…',proxy=null;
const panel=$('lab-panel'),toggle=$('lab-toggle'),notebook=$('notebook');
const toast=document.createElement('div');toast.className='lab-toast';toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast);
/* JellyLab celebration v1 */
const queue=[];let celebrating=false;let audio=null;
function preferences(){try{const p=JSON.parse(localStorage.getItem('jellyforge.jellylab.notifications.v1')||'{}');return {mode:['full','quiet','off'].includes(p.mode)?p.mode:'full',sound:p.sound===true}}catch{return {mode:'full',sound:false}}}
function prepareAudio(){if(!preferences().sound)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}}
function chime(){if(!preferences().sound||!audio||audio.state!=='running')return;try{[523.25,659.25,783.99].forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.17)})}catch{}}
function syncTheme(){const theme=attached?.documentElement.dataset.jfTheme||'light';document.documentElement.dataset.jfTheme=theme;try{notebook.contentDocument.documentElement.dataset.jfTheme=theme;const select=notebook.contentDocument.getElementById('jl-theme');if(select)select.value=attached?.getElementById('jf-appearance')?.value||'system'}catch{}}
function reloadEarned(){try{earned=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(x=>Object.hasOwn(defs,x)))}catch{earned=new Set()}show()}
window.addEventListener('storage',e=>{if(e.key===key)reloadEarned()});
function notify(id){if(preferences().mode==='off')return;queue.push(id);nextCelebration()}
function nextCelebration(){
 if(celebrating||!queue.length)return;
 if(preferences().mode==='off'){queue.length=0;return}celebrating=true;const id=queue.shift();toast.classList.toggle('lab-toast-quiet',preferences().mode==='quiet');chime();toast.replaceChildren();
 const emblem=document.createElement('div');emblem.className='lab-toast-emblem';emblem.setAttribute('aria-hidden','true');const img=document.createElement('img');img.alt='';img.src='assets/bloom/'+({edit:'bean',sample:'francis',math:'francis',matrix:'sunny',search:'gus',print:'bean',export:'crinkle',inline:'francis',display:'francis',pages:'bean',paperSize:'sunny',visual:'crinkle',import:'gus'}[id]||'bean')+'.png';emblem.append(img);
 const copy=document.createElement('div');copy.className='lab-toast-copy';
 const title=document.createElement('strong');title.textContent=id.startsWith('mission:')?'✦ Mission reward unlocked':'✦ Achievement unlocked';
 const name=document.createElement('span');name.textContent=(id.startsWith('mission:')?missionRewards[Number(id.slice(8))]:defs[id])[0];
 const desc=document.createElement('small');desc.textContent=(id.startsWith('mission:')?missionRewards[Number(id.slice(8))]:defs[id])[1];
 copy.append(title,name,desc);toast.append(emblem,copy);toast.hidden=false;
 timer=setTimeout(()=>{toast.hidden=true;celebrating=false;setTimeout(nextCelebration,250)},preferences().mode==='quiet'?2500:6000);
}
function persist(){try{localStorage.setItem(key,JSON.stringify([...earned]));return true}catch{return false}}
let savedOK=true;
function award(id){if(!enabled||earned.has(id))return;earned.add(id);savedOK=persist();show();try{notebook.contentWindow.jlRecordMilestone?.(id)}catch{}notify(id)}
function show(){try{notebook.contentWindow.jlRefreshDetected?.()}catch{}if(!controls)return;controls.detect.checked=enabled;controls.detect.disabled=!available;controls.status.textContent=(!available?connection:enabled?'Connected · listening for editor actions. Only feature flags are recorded; matching mission objectives may be checked automatically.':'Connected · detection off. Existing milestones remain.')+(!savedOK?' Storage unavailable: new milestones may be lost.':'');const shortcut=controls.detect.ownerDocument.getElementById('jl-detect-shortcut');if(shortcut)shortcut.textContent=available?(enabled?'Detection on':'Detection off'):'Connecting…';}
function open(v,restoreFocus=true){panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v));proxy?.setAttribute('aria-expanded',String(v));if(restoreFocus)(v?$('lab-close'):(proxy||toggle)).focus()}
toggle.addEventListener('click',()=>open(panel.hidden));$('lab-close').addEventListener('click',()=>open(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false)});
/* JellyLab outside dismissal v1 */
function outsideNotebook(e){
 if(panel.hidden)return;
 const path=e.composedPath();
 if(path.includes(panel)||path.includes(toggle)||path.includes(proxy))return;
 open(false,false);
}
document.addEventListener('pointerdown',outsideNotebook,true);
function bind(){try{syncTheme();const d=notebook.contentDocument,detect=d.getElementById('detect'),status=d.getElementById('milestone'),clear=d.getElementById('clear');if(!detect||!status||!clear||controls?.detect===detect)return;const section=d.getElementById('jl-detection');if(!section)return;section.hidden=false;controls={detect,status};if(detect.nextSibling?.nodeType===3)detect.nextSibling.textContent=' Detect feature milestones on this device';detect.addEventListener('change',()=>{enabled=detect.checked;try{localStorage.setItem(consentKey,enabled?'1':'0')}catch{}edited=false;show()});clear.addEventListener('click',()=>{earned.clear();edited=false;try{localStorage.removeItem(oldKey)}catch{}savedOK=persist();show()});d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false)});d.addEventListener('pointerdown',prepareAudio,true);d.defaultView.addEventListener('jl-detected-import',reloadEarned);d.defaultView.addEventListener('jl-theme-choice',()=>{const sel=attached?.getElementById('jf-appearance');if(sel){sel.value=d.getElementById('jl-theme').value;sel.dispatchEvent(new attached.defaultView.Event('change'));}});d.defaultView.addEventListener('jl-preferences',()=>{prepareAudio();if(preferences().mode==='off'){queue.length=0;toast.hidden=true;clearTimeout(timer);celebrating=false}});show()}catch(err){console.warn('JellyLab notebook setup:',err)}}
function input(e){prepareAudio();if(!enabled||!e.isTrusted||e.target!==attached?.getElementById('source'))return;edited=true;award('edit')}
function click(e){prepareAudio();if(!enabled||!e.isTrusted)return;const b=e.target.closest?.('button');if(!b)return;const id={sample:'sample',find42:'search',print:'print',exportProject:'export',saveMarkdown:'export',visualToggleRC:'visual'}[b.id];if(id)award(id);if(b.closest('.welcome-grid45')&&b.querySelector('strong')?.textContent==='Explore samples')award('sample')}
function change(e){if(enabled&&e.isTrusted&&e.target.id==='paper')award('paperSize')}
function imported(){if(enabled)award('import')}
function integrateHeader(d){
 const h=d.querySelector('#studioTop header'),copy=h?.querySelector('.brand-copy451');
 if(!h||!copy)return;
 if(!d.getElementById('jl-integrated-style')){
  const style=d.createElement('style');style.id='jl-integrated-style';style.textContent=`@media screen {
 #studioTop header.jl-integrated{background:#362448!important;color:#f5edff!important;border-color:#624c79!important;gap:10px!important;flex-wrap:wrap}
 #studioTop header.jl-integrated .brand-copy451 h1,#studioTop header.jl-integrated .brand-copy451 p,#studioTop header.jl-integrated .local-label{color:#f5edff!important}
 #studioTop header.jl-integrated .brand45{filter:brightness(0) invert(1);}
 #studioTop header.jl-integrated button,#studioTop header.jl-integrated a.jf-studio-home,#studioTop header.jl-integrated a.jl-exit{background:#59416f!important;color:#fff!important;border:1px solid #9d86b4!important;border-radius:8px;padding:8px 12px;text-decoration:none;font-size:12px;white-space:nowrap}
 #studioTop header.jl-integrated .jl-open{background:#76539d!important;font-weight:600}
 #studioTop header.jl-integrated .jl-mode{font-size:10px;letter-spacing:.08em;color:#e4d2f7;margin-left:6px;white-space:nowrap}
 } @media print{.jl-open,.jl-exit,.jl-mode{display:none!important}}`;d.head.append(style);
  const title=copy.querySelector('h1');if(title){const version=title.querySelector('small');title.replaceChildren(d.createTextNode('JellyLab '));if(version)title.append(version);const tag=d.createElement('span');tag.className='jl-mode';tag.textContent='TESTING MODE';title.append(tag)}
  const sub=copy.querySelector('p');if(sub)sub.textContent='Explore. Experiment. Improve.';const info=d.querySelector('#aboutDialog45 .about-copy45');if(info&&!info.querySelector('.jl-mode-info')){const p=d.createElement('p');p.className='jl-mode-info';p.textContent='JellyLab testing mode · Local workspace · No account required.';info.append(p);}
  const b=d.createElement('button');b.type='button';b.className='jl-open';b.id='jl-inner-toggle';b.textContent='My Lab Notebook';b.setAttribute('aria-expanded',String(!panel.hidden));b.addEventListener('click',()=>open(panel.hidden));h.append(b);const feedback=h.querySelector('.jf-feedback-link');if(feedback)feedback.classList.add('jl-feedback-shortcut');
  const exit=d.createElement('a');exit.className='jl-exit';exit.href='studio.html';exit.target='_top';exit.textContent='Exit Lab';h.append(exit);h.classList.add('jl-integrated');
 }
 proxy=d.getElementById('jl-inner-toggle');if(proxy){document.body.classList.add('jl-header-ready');}
}
function attach(){
 if(attached){attached.removeEventListener('pointerdown',outsideNotebook,true);attached.removeEventListener('input',input,true);attached.removeEventListener('click',click,true);attached.removeEventListener('change',change,true);attached.removeEventListener('jf-import-complete',imported);attached.removeEventListener('jf-appearance-change',syncTheme)}observer?.disconnect();edited=false;available=false;proxy=null;document.body.classList.remove('jl-header-ready');
 try{attached=$('studio').contentDocument;if(!attached)throw Error('Editor frame inaccessible');const preview=attached.getElementById('preview');if(!attached.getElementById('source')||!preview)throw Error('Editor not ready');
 attached.addEventListener('pointerdown',outsideNotebook,true);attached.addEventListener('input',input,true);attached.addEventListener('click',click,true);attached.addEventListener('change',change,true);attached.addEventListener('jf-import-complete',imported);attached.addEventListener('jf-appearance-change',syncTheme);syncTheme();
 observer=new MutationObserver(()=>{if(!enabled||!edited)return;if(preview.querySelector('.katex:not(.katex-error)'))award('math');if(preview.querySelector('math mtable, .katex .mtable'))award('matrix');if(preview.querySelector('.mathinline math'))award('inline');if(preview.querySelector('.mathblock math'))award('display');if(preview.querySelectorAll('.paper.sheet').length>1)award('pages');if(preview.querySelector('.paper :is(h1,h2,h3,h4,h5,h6)')&&preview.querySelector('.paper :is(p,li) :is(strong,em)'))award('headingFormat');if(preview.querySelector('.paper :is(ul,ol)'))award('list')});observer.observe(preview,{childList:true,subtree:true});available=true;connection='Connected';
 try{integrateHeader(attached)}catch(err){console.warn('JellyLab header:',err)}
 }catch(err){connection='Not connected · use the localhost tester workspace, not a file URL. '+err.message;console.warn('JellyLab connection:',err)}show();
}
$('studio').addEventListener('load',attach);notebook.addEventListener('load',bind);attach();bind();
// Frames can finish initializing after the outer script runs. Retry only missing setup.
let attempts=0;const retry=setInterval(()=>{if(!available)attach();else if(!proxy)try{integrateHeader(attached)}catch{}if(!controls)bind();if((available&&controls&&proxy)||++attempts>=30)clearInterval(retry)},500);
})();