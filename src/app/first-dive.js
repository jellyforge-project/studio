/* Shared floating feedback window. No form is loaded until explicitly opened. */
(()=>{'use strict';
let panel,frame,body,minimized=false,previousFocus;
function open(){
 if(parent!==window){try{if(parent.JellyForgeFeedback){parent.JellyForgeFeedback.open();return}}catch{}}
 if(panel){panel.hidden=false;setMin(false);return;}
 previousFocus=document.activeElement;
 const style=document.createElement('style');style.textContent=`#jf-feedback-window{position:fixed;z-index:2147483000;left:0;top:0;width:min(410px,calc(100vw - 24px));height:min(590px,calc(100vh - 24px));box-sizing:border-box;background:#103341;color:#e2f6f1;border:1px solid #81b8b1;border-radius:12px;box-shadow:0 12px 45px #0005;display:flex;flex-direction:column;overflow:hidden;font:14px/1.35 system-ui,sans-serif}#jf-feedback-window[hidden],#jf-feedback-window [hidden]{display:none!important}#jf-feedback-window .jf-fb-head{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#204b59;cursor:move;touch-action:none}#jf-feedback-window strong{flex:1}#jf-feedback-window button{font:inherit;color:#e1f5ef;background:#315965;border:1px solid #81b8b1;border-radius:6px;padding:5px 9px;cursor:pointer}#jf-feedback-window .jf-fb-body{flex:1;min-height:0;display:flex;flex-direction:column;padding:10px;gap:7px}#jf-feedback-window iframe{width:100%;flex:1;min-height:0;border:0;border-radius:6px;background:white}#jf-feedback-window a{color:#b3e4d9}#jf-feedback-window .jf-fb-foot{font-size:11px;display:flex;justify-content:space-between;align-items:center}#jf-feedback-window .jf-fb-resize{cursor:nwse-resize;touch-action:none;padding:2px 6px}#jf-feedback-window.jf-fb-moving iframe{pointer-events:none}@media print{#jf-feedback-window{display:none!important}}`;document.head.append(style);
 panel=document.createElement('section');panel.id='jf-feedback-window';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','JellyForge feedback');panel.innerHTML='<div class="jf-fb-head"><strong>A Little Ripple · Feedback</strong><button type="button" data-min aria-label="Minimize feedback">−</button><button type="button" data-close aria-label="Close feedback">×</button></div><div class="jf-fb-body"><small>Online form. Your document and notebook are not attached automatically.</small><iframe title="JellyForge feedback form" src="https://tally.so/embed/WJAoov?alignLeft=1&amp;hideTitle=1&amp;transparentBackground=0"></iframe><div class="jf-fb-foot"><a href="https://tally.so/r/WJAoov" target="_blank" rel="noopener noreferrer">Open separately</a><button type="button" class="jf-fb-resize" aria-label="Resize feedback (arrow keys)">↘</button></div></div>';document.body.append(panel);body=panel.querySelector('.jf-fb-body');frame=panel.querySelector('iframe');panel.style.left=Math.max(12,innerWidth-panel.offsetWidth-24)+'px';panel.style.top=Math.max(12,(innerHeight-panel.offsetHeight)/2)+'px';
 panel.querySelector('[data-min]').onclick=()=>setMin(!minimized);panel.querySelector('[data-close]').onclick=()=>{if(!confirm('Close feedback? Any unfinished form may be lost.'))return;panel.remove();panel=null;minimized=false;previousFocus?.focus();};
 const head=panel.querySelector('.jf-fb-head');head.tabIndex=0;head.setAttribute('aria-label','Move feedback window with arrow keys');const resize=panel.querySelector('.jf-fb-resize');
 function gesture(el,size){el.addEventListener('pointerdown',e=>{if(e.button!==0||(!size&&e.target.closest('button')))return;e.preventDefault();const r=panel.getBoundingClientRect(),x=e.clientX,y=e.clientY;el.setPointerCapture(e.pointerId);panel.classList.add('jf-fb-moving');const move=v=>{if(size){panel.style.width=Math.max(180,Math.min(innerWidth-r.left,r.width+v.clientX-x))+'px';panel.style.height=Math.max(180,Math.min(innerHeight-r.top,r.height+v.clientY-y))+'px';}else{panel.style.left=r.left+v.clientX-x+'px';panel.style.top=r.top+v.clientY-y+'px';}clamp()};const end=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('lostpointercapture',end);panel?.classList.remove('jf-fb-moving')};el.addEventListener('pointermove',move);el.addEventListener('lostpointercapture',end)});el.addEventListener('keydown',e=>{const delta={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key];if(!delta||e.target!==el)return;e.preventDefault();const r=panel.getBoundingClientRect();if(size){panel.style.width=Math.max(180,r.width+delta[0])+'px';panel.style.height=Math.max(180,r.height+delta[1])+'px'}else{panel.style.left=r.left+delta[0]+'px';panel.style.top=r.top+delta[1]+'px'}clamp()})}gesture(head,false);gesture(resize,true);head.focus();
}
let restoreHeight='';function setMin(v){if(!panel||v===minimized)return;minimized=v;if(v){restoreHeight=panel.style.height||panel.offsetHeight+'px';body.hidden=true;panel.style.height='auto'}else{body.hidden=false;panel.style.height=restoreHeight}const b=panel.querySelector('[data-min]');b.textContent=v?'+':'−';b.setAttribute('aria-label',v?'Restore feedback':'Minimize feedback');clamp()}
function clamp(){if(!panel)return;let r=panel.getBoundingClientRect();if(r.width>innerWidth)panel.style.width=innerWidth+'px';if(r.height>innerHeight)panel.style.height=innerHeight+'px';r=panel.getBoundingClientRect();panel.style.left=Math.max(0,Math.min(r.left,innerWidth-r.width))+'px';panel.style.top=Math.max(0,Math.min(r.top,innerHeight-r.height))+'px'}
window.addEventListener('resize',clamp);window.JellyForgeFeedback={open};document.addEventListener('click',e=>{const a=e.target.closest?.('a[href="https://tally.so/r/WJAoov"]');if(a&&!a.closest('#jf-feedback-window')){e.preventDefault();open()}});
})();
/* JellyForge First Dive: dependency-free, local-only guided tours. */
(()=>{'use strict';
const $=s=>document.querySelector(s), make=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e;};
const seen=new Set();let current=null;
const key=id=>'jellyforge.tour.'+(id==='notebook'?'v2.':'v1.')+id;
function remember(id){seen.add(id);try{localStorage.setItem(key(id),'1')}catch{}}
function visited(id){try{return seen.has(id)||localStorage.getItem(key(id))==='1'}catch{return seen.has(id)}}
const tours={studio:{name:'First Dive',steps:[
 ['#dropzone','Start anywhere','Import a document, explore a sample, or start from scratch.'],
 ['#editorSectionRC > summary','Write your document','Use the Markdown editor for notes, headings, tables and equations.'],
 ['.welcome45:not([hidden]), #preview','See your work','The preview shows your formatted pages as you write.'],
 ['#presetCards','Make it yours','Page and appearance settings control the look of your document.', 'summary'],
 ['#jf-export','Keep and share your work','Export as PDF / Print, Markdown, or a Studio project backup.'],
 ['#jf-studio-tour-links','Find help anytime','Use Guide to replay this tour, or Beta Testing to explore JellyLab. Both buttons are at the top of the Studio window.'] ]},
 lab:{name:'Into the Deep',steps:[
 ['.brand-copy451','Welcome to JellyLab','Experiment with Studio using disposable documents. Testing is entirely optional.'],
 ['#jl-inner-toggle','Your Lab Notebook','Open your notebook to find missions, hints and achievements.'],
 ['#editorSectionRC > summary','Make discoveries','Try features in the editor. Milestone detection is on by default in JellyLab. Only feature flags are recorded; switch it off in your notebook.','summary'],
 ['#jf-lab-tour-links','Find your way back','Open My Lab Notebook for missions and feedback, or Exit Lab to return to Studio. Guide replays this tour.']]},
 notebook:{name:'Field Notes',steps:[
 ['#notebook .jl-companion','Make it yours','Choose an explorer name and a jellyfish companion. Your identity stays on this device.',null,'overview'],
 ['#jl-next','Find an adventure','Start or resume a mission. Try objectives, reveal hints and write private observations.',null,'overview'],
 ['#missions .jl-card:not([hidden]) .jl-hint-row','Explore a mission','Check objectives as you explore, and use the lightbulbs for hints.',null,'missions'],
 ['#jl-recent','Collect discoveries','Earn rewards by trying features and completing missions. Hidden discoveries stay a surprise.',null,'overview'],
 ['#jl-detection','You are in control','Automatic detection starts on. Turn it off here anytime; progress is never automatically shared.',null,'overview'],
 ['#jl-notebook-tools','Keep exploring','Share feedback or adjust settings here. Guide replays Field Notes.',null,'overview']]}};
function button(label,fn){const b=make('button',label);b.type='button';b.addEventListener('click',fn);return b;}
function start(id,auto=false){if(current||!tours[id]||(auto&&visited(id)))return false;if(document.querySelector('dialog[open]'))return false;
 const tour=tours[id], prior=document.activeElement;let index=0,raf=0;
 const dlg=make('dialog');dlg.className='jf-tour';dlg.setAttribute('aria-labelledby','jf-tour-title');dlg.setAttribute('aria-describedby','jf-tour-copy');
 const spot=make('div');spot.className='jf-tour-spot';spot.setAttribute('aria-hidden','true');
 const card=make('section');card.className='jf-tour-card';const kicker=make('div');kicker.className='jf-tour-kicker';const title=make('h2');title.id='jf-tour-title';const copy=make('p');copy.id='jf-tour-copy';const actions=make('div');actions.className='jf-tour-actions';
 const skip=button('Skip',()=>finish()),back=button('Back',()=>{if(index>0){index--;show()}}),next=button('Next',()=>{if(index===tour.steps.length-1)finish();else{index++;show()}});next.className='jf-tour-next';actions.append(skip,back,next);card.append(kicker,title,copy,actions);dlg.append(spot,card);document.body.append(dlg);
 function target(){const step=tour.steps[index];let el=$(step[0]);if(!el&&step[0]==='#jf-lab-tour-links')el=$('#jl-inner-toggle');if(step[3]&&el){const d=el.closest('details');if(d&&!d.open)el=d.querySelector('summary');}if(el&&!el.getClientRects().length)return null;return el;}
 function position(){const el=target(), w=innerWidth,h=innerHeight,pad=10,gap=12;let r=el?.getBoundingClientRect();if(r&&(r.bottom<=0||r.top>=h||r.right<=0||r.left>=w))r=null;
 const cw=card.offsetWidth,ch=card.offsetHeight;let x=(w-cw)/2,y=(h-ch)/2;
 if(r){const l=Math.max(3,r.left-4),t=Math.max(3,r.top-4),rr=Math.min(w-3,r.right+4),bb=Math.min(h-3,r.bottom+4);spot.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(0,rr-l)}px;height:${Math.max(0,bb-t)}px`;const candidates=[[rr+gap,t],[l-cw-gap,t],[l,bb+gap],[l,t-ch-gap]];const fit=candidates.find(([a,b])=>a>=pad&&a+cw<=w-pad&&b>=pad&&b+ch<=h-pad);if(fit)[x,y]=fit;else{x=Math.max(pad,Math.min(w-cw-pad,l));y=bb+gap+ch<=h-pad?bb+gap:t-ch-gap>=pad?t-ch-gap:Math.max(pad,h-ch-pad);}}else{spot.style.cssText='left:-2px;top:-2px;width:0;height:0';}
 card.style.left=Math.max(pad,Math.min(w-cw-pad,x))+'px';card.style.top=Math.max(pad,Math.min(h-ch-pad,y))+'px';}
 function schedule(){cancelAnimationFrame(raf);raf=requestAnimationFrame(position)}
 function show(){const step=tour.steps[index];if(step[4])window.jlTourTab?.(step[4]);kicker.textContent=`${tour.name} · ${index+1} of ${tour.steps.length}`;title.textContent=step[1];copy.textContent=step[2];back.disabled=index===0;next.textContent=index===tour.steps.length-1?'Finish':'Next';target()?.scrollIntoView({block:'nearest',inline:'nearest'});schedule();next.focus({preventScroll:true});}
 function finish(){remember(id);dlg.close();}
 dlg.addEventListener('cancel',e=>{e.preventDefault();finish()});dlg.addEventListener('close',()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);dlg.remove();current=null;if(prior?.isConnected)prior.focus({preventScroll:true});});
 current={id,finish};window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);dlg.showModal();show();return true;
}
function setup(){const header=$('#studioTop header');if(header){const embedded=window.parent!==window;const guide=button('Guide',()=>start(embedded&&$('#jl-inner-toggle')?'lab':'studio'));guide.id='jf-tour-guide';header.append(guide);
 const beta=button('Beta testing',()=>{const d=make('dialog');d.className='jf-beta';d.setAttribute('aria-labelledby','jf-beta-title');const h=make('h2','Help shape JellyForge');h.id='jf-beta-title';d.append(h,make('p','Explore JellyLab, join the Founding Bloom or share feedback. Participation is voluntary; Studio is yours either way.'));
 const base=location.protocol==='file:'?'https://jellyforge-project.github.io/studio/':new URL('.',location.href).href;
 for(const [label,url] of [['Explore JellyLab',new URL('studio-lab.html',base).href],['Join the Founding Bloom',new URL('jellylab.html#jf-founding-bloom',base).href],['Share feedback','https://tally.so/r/WJAoov']]){const a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';if(label==='Share feedback')a.addEventListener('click',e=>{e.preventDefault();d.close();window.JellyForgeFeedback.open()});d.append(a)}d.append(make('p','These links open online pages in a new tab.'),button('Back to Studio',()=>d.close()));d.addEventListener('close',()=>{d.remove();beta.focus()});document.body.append(d);d.showModal();});beta.id='jf-beta-button';if(!embedded){const links=make('div');links.id='jf-studio-tour-links';header.insertBefore(links,guide);links.append(beta,guide);}
 if(!embedded)start('studio',true);
 }else if($('#notebook-title')){const g=button('Guide',()=>start('notebook'));g.id='jf-notebook-guide';($('#jl-notebook-tools')||$('#notebook-title').parentElement).append(g);if(window.parent===window)start('notebook',true);}}
 window.JellyForgeTours={start,finish:()=>current?.finish()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
