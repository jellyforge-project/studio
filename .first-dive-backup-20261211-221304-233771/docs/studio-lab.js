(()=>{'use strict';
const $=id=>document.getElementById(id), key='jellyforge.jellylab.detect.v2', oldKey='jellyforge.jellylab.detect.v1';
const defs={edit:['Making Waves','Edit the Markdown document'],sample:['Curious Scholar','Open the sample chooser'],math:['Equation Explorer','See rendered math after an edit'],matrix:['Matrix Explorer','See a rendered matrix after an edit'],search:['Deep Dive','Open Find & replace'],print:['Print Pioneer','Request printing'],export:['Archivist','Request a project or Markdown export']};
let earned=new Set(),enabled=false,available=false,attached=null,observer=null,controls=null,edited=false,timer;
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))earned=new Set(saved.filter(k=>Object.hasOwn(defs,k)));if(localStorage.getItem(oldKey)==='1')earned.add('edit')}catch{}
const consentKey='jellyforge.jellylab.optin.v1';try{enabled=localStorage.getItem(consentKey)==='1'}catch{}
let connection='Connecting to Studio…',proxy=null;
const panel=$('lab-panel'),toggle=$('lab-toggle'),notebook=$('notebook');
const toast=document.createElement('div');toast.className='lab-toast';toast.setAttribute('role','status');toast.hidden=true;document.body.append(toast);
/* JellyLab celebration v1 */
const queue=[];let celebrating=false;
function notify(id){queue.push(id);nextCelebration()}
function nextCelebration(){
 if(celebrating||!queue.length)return;
 celebrating=true;const id=queue.shift();toast.replaceChildren();
 const emblem=document.createElement('div');emblem.className='lab-toast-emblem';emblem.setAttribute('aria-hidden','true');emblem.textContent='🪼';
 const copy=document.createElement('div');copy.className='lab-toast-copy';
 const title=document.createElement('strong');title.textContent='✦ Achievement unlocked';
 const name=document.createElement('span');name.textContent=defs[id][0];
 const desc=document.createElement('small');desc.textContent=defs[id][1];
 copy.append(title,name,desc);toast.append(emblem,copy);toast.hidden=false;
 timer=setTimeout(()=>{toast.hidden=true;celebrating=false;setTimeout(nextCelebration,250)},6000);
}
function persist(){try{localStorage.setItem(key,JSON.stringify([...earned]));return true}catch{return false}}
let savedOK=true;
function award(id){if(!enabled||earned.has(id))return;earned.add(id);savedOK=persist();show();notify(id)}
function show(){if(!controls)return;controls.detect.checked=enabled;controls.detect.disabled=!available;controls.status.textContent=(!available?connection:enabled?'Connected · listening for editor actions. Only feature flags are recorded.':'Connected · detection off. Existing milestones remain.')+(!savedOK?' Storage unavailable: new milestones may be lost.':'');controls.count.textContent=`${earned.size}/${Object.keys(defs).length}`;for(const [id,row] of Object.entries(controls.rows))row.textContent=(earned.has(id)?'✓ ':'○ ')+defs[id][0]+' · '+defs[id][1];}
function open(v,restoreFocus=true){panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v));proxy?.setAttribute('aria-expanded',String(v));if(!v)try{notebook.contentWindow.JellyForgeTours?.finish()}catch{};if(v)requestAnimationFrame(()=>{try{notebook.contentWindow.JellyForgeTours?.start("notebook",true)}catch{}});if(restoreFocus)(v?$('lab-close'):(proxy||toggle)).focus()}
toggle.addEventListener('click',()=>open(panel.hidden));$('lab-close').addEventListener('click',()=>open(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false)});
/* JellyLab outside dismissal v1 */
function outsideNotebook(e){
 if(panel.hidden)return;
 const path=e.composedPath();
 if(path.includes(panel)||path.includes(toggle)||path.includes(proxy))return;
 open(false,false);
}
document.addEventListener('pointerdown',outsideNotebook,true);
function bind(){try{const d=notebook.contentDocument,detect=d.getElementById('detect'),status=d.getElementById('milestone'),clear=d.getElementById('clear');if(!detect||!status||!clear||controls?.detect===detect)return;const section=d.getElementById('jl-detection');if(!section)return;section.hidden=false;/* jl-settings-position-v2 */const missionSection=d.getElementById('missions');if(missionSection){missionSection.before(section);section.open=true;}const group=d.createElement('details');group.className='jl-accordion';const summary=d.createElement('summary');summary.textContent='Detected milestones ';const count=d.createElement('span');count.className='jl-total';summary.append(count);group.append(summary);const list=d.createElement('div');list.className='jl-accordion-body';const rows={};for(const id of Object.keys(defs)){const row=d.createElement('p');rows[id]=row;list.append(row)}group.append(list);d.getElementById('achievements').after(group);controls={detect,status,count,rows};if(detect.nextSibling?.nodeType===3)detect.nextSibling.textContent=' Detect feature milestones on this device';detect.addEventListener('change',()=>{enabled=detect.checked;try{localStorage.setItem(consentKey,enabled?'1':'0')}catch{}edited=false;show()});clear.addEventListener('click',()=>{earned.clear();edited=false;try{localStorage.removeItem(oldKey)}catch{}savedOK=persist();show()});d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)open(false)});show()}catch(err){console.warn('JellyLab notebook setup:',err)}}
function input(e){if(!enabled||!e.isTrusted||e.target!==attached?.getElementById('source'))return;edited=true;award('edit')}
function click(e){if(!enabled||!e.isTrusted)return;const b=e.target.closest?.('button');if(!b)return;const id={sample:'sample',find42:'search',print:'print',exportProject:'export',saveMarkdown:'export'}[b.id];if(id)award(id)}
function integrateHeader(d){
 const h=d.querySelector('#studioTop header'),copy=h?.querySelector('.brand-copy451');
 if(!h||!copy)return;
 if(!d.getElementById('jl-integrated-style')){
  const style=d.createElement('style');style.id='jl-integrated-style';style.textContent=`@media screen {
 #studioTop header.jl-integrated{background:#362448!important;color:#f5edff!important;border-color:#624c79!important;gap:10px!important;flex-wrap:wrap}
 #studioTop header.jl-integrated .brand-copy451 h1,#studioTop header.jl-integrated .brand-copy451 p,#studioTop header.jl-integrated .local-label{color:#f5edff!important}
 #studioTop header.jl-integrated .brand45{filter:brightness(0) invert(1);}
 #studioTop header.jl-integrated button,#studioTop header.jl-integrated a.jf-studio-home,#studioTop header.jl-integrated a.jl-exit{background:#59416f!important;color:#fff!important;border:1px solid #9d86b4!important;border-radius:8px;padding:8px 12px;text-decoration:none;font-size:12px;white-space:nowrap}
 #studioTop header.jl-integrated .jl-open{background:#76539d!important;font-weight:700}
 #studioTop header.jl-integrated .jl-mode{font-size:10px;letter-spacing:.08em;color:#e4d2f7;margin-left:6px;white-space:nowrap}
 } @media print{.jl-open,.jl-exit,.jl-mode{display:none!important}}`;d.head.append(style);
  const title=copy.querySelector('h1');if(title){const version=title.querySelector('small');title.replaceChildren(d.createTextNode('JellyLab '));if(version)title.append(version);const tag=d.createElement('span');tag.className='jl-mode';tag.textContent='TESTING MODE';title.append(tag)}
  const sub=copy.querySelector('p');if(sub)sub.textContent='JellyForge Studio · Explore. Experiment. Improve.';
  const b=d.createElement('button');b.type='button';b.className='jl-open';b.id='jl-inner-toggle';b.textContent='My Lab Notebook';b.setAttribute('aria-expanded',String(!panel.hidden));b.addEventListener('click',()=>open(panel.hidden));h.append(b);
  const exit=d.createElement('a');exit.className='jl-exit';exit.href='studio.html';exit.target='_top';exit.textContent='Exit Lab';h.append(exit);h.classList.add('jl-integrated');
 }
 proxy=d.getElementById('jl-inner-toggle');if(proxy){document.body.classList.add('jl-header-ready');d.defaultView.JellyForgeTours?.start('lab',true);}
}
function attach(){
 if(attached){attached.removeEventListener('pointerdown',outsideNotebook,true);attached.removeEventListener('input',input,true);attached.removeEventListener('click',click,true)}observer?.disconnect();edited=false;available=false;proxy=null;document.body.classList.remove('jl-header-ready');
 try{attached=$('studio').contentDocument;if(!attached)throw Error('Editor frame inaccessible');const preview=attached.getElementById('preview');if(!attached.getElementById('source')||!preview)throw Error('Editor not ready');
 attached.addEventListener('pointerdown',outsideNotebook,true);attached.addEventListener('input',input,true);attached.addEventListener('click',click,true);
 observer=new MutationObserver(()=>{if(!enabled||!edited)return;if(preview.querySelector('.katex:not(.katex-error)'))award('math');if(preview.querySelector('.katex math mtable, .katex .mtable'))award('matrix')});observer.observe(preview,{childList:true,subtree:true});available=true;connection='Connected';
 try{integrateHeader(attached)}catch(err){console.warn('JellyLab header:',err)}
 }catch(err){connection='Not connected · use the localhost tester workspace, not a file URL. '+err.message;console.warn('JellyLab connection:',err)}show();
}
$('studio').addEventListener('load',attach);notebook.addEventListener('load',()=>{bind();if(!panel.hidden)try{notebook.contentWindow.JellyForgeTours?.start("notebook",true)}catch{}});attach();bind();
// Frames can finish initializing after the outer script runs. Retry only missing setup.
let attempts=0;const retry=setInterval(()=>{if(!available)attach();else if(!proxy)try{integrateHeader(attached)}catch{}if(!controls)bind();if((available&&controls&&proxy)||++attempts>=30)clearInterval(retry)},500);
})();