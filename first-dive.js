/* JellyForge First Dive: dependency-free, local-only guided tours. */
(()=>{'use strict';
const $=s=>document.querySelector(s), make=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e;};
const seen=new Set();let current=null;
const key=id=>'jellyforge.tour.v1.'+id;
function remember(id){seen.add(id);try{localStorage.setItem(key(id),'1')}catch{}}
function visited(id){try{return seen.has(id)||localStorage.getItem(key(id))==='1'}catch{return seen.has(id)}}
const tours={studio:{name:'First Dive',steps:[
 ['#dropzone','Start anywhere','Import a document, explore a sample, or start from scratch.'],
 ['#editorSectionRC > summary','Write your document','Use the Markdown editor for notes, headings, tables and equations.'],
 ['.welcome45:not([hidden]), #preview','See your work','The preview shows your formatted pages as you write.'],
 ['#presetCards','Make it yours','Page and appearance settings control the look of your document.', 'summary'],
 ['#print','Keep and share your work','Save a project backup or use Print / Save as PDF. Your project backup keeps your editable work; PDF is for sharing.'],
 ['#jf-studio-tour-links','Find help anytime','Use Guide to replay this tour, or Beta Testing to explore JellyLab. Both buttons are at the top of the Studio window.'] ]},
 lab:{name:'Into the Deep',steps:[
 ['.brand-copy451','Welcome to JellyLab','Experiment with Studio using disposable documents. Testing is entirely optional.'],
 ['#jl-inner-toggle','Your Lab Notebook','Open your notebook to find missions, hints and achievements.'],
 ['#editorSectionRC > summary','Make discoveries','Try features in the editor. Milestone detection is on by default in JellyLab. Only feature flags are recorded; switch it off in your notebook.','summary'],
 ['#jf-lab-tour-links','Find your way back','Open My Lab Notebook for missions and feedback, or Exit Lab to return to Studio. Guide replays this tour.']]},
 notebook:{name:'Field Notes',steps:[
 ['#notebook-title','Your personal notebook','Choose an optional explorer name and track your progress on this device.'],
 ['#missions summary','Explore at your pace','Choose a mission, reveal hints when needed and collect achievements.'],
 ['#passport summary','Keep your discoveries','Export your notebook or print your passport. Milestone detection starts on in JellyLab; you can switch it off in settings. Feedback is never sent automatically.']]}};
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
 function show(){const step=tour.steps[index];kicker.textContent=`${tour.name} · ${index+1} of ${tour.steps.length}`;title.textContent=step[1];copy.textContent=step[2];back.disabled=index===0;next.textContent=index===tour.steps.length-1?'Finish':'Next';target()?.scrollIntoView({block:'nearest',inline:'nearest'});schedule();next.focus({preventScroll:true});}
 function finish(){remember(id);dlg.close();}
 dlg.addEventListener('cancel',e=>{e.preventDefault();finish()});dlg.addEventListener('close',()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',schedule);window.removeEventListener('scroll',schedule,true);dlg.remove();current=null;if(prior?.isConnected)prior.focus({preventScroll:true});});
 current={id,finish};window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,true);dlg.showModal();show();return true;
}
function setup(){const header=$('#studioTop header');if(header){const embedded=window.parent!==window;const guide=button('Guide',()=>start(embedded&&$('#jl-inner-toggle')?'lab':'studio'));guide.id='jf-tour-guide';header.append(guide);
 const beta=button('Beta testing',()=>{const d=make('dialog');d.className='jf-beta';d.setAttribute('aria-labelledby','jf-beta-title');const h=make('h2','Help shape JellyForge');h.id='jf-beta-title';d.append(h,make('p','Explore JellyLab, join the Founding Bloom or share feedback. Participation is voluntary; Studio is yours either way.'));
 const base=location.protocol==='file:'?'https://jellyforge-project.github.io/studio/':new URL('.',location.href).href;
 for(const [label,url] of [['Explore JellyLab',new URL('studio-lab.html',base).href],['Join the Founding Bloom',new URL('jellylab.html#jf-founding-bloom',base).href],['Share feedback','https://tally.so/r/WJAoov']]){const a=make('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';d.append(a)}d.append(make('p','These links open online pages in a new tab.'),button('Back to Studio',()=>d.close()));d.addEventListener('close',()=>{d.remove();beta.focus()});document.body.append(d);d.showModal();});beta.id='jf-beta-button';if(!embedded){const links=make('div');links.id='jf-studio-tour-links';header.insertBefore(links,guide);links.append(beta,guide);}
 if(!embedded)start('studio',true);
 }else if($('#notebook-title')){const g=button('Guide',()=>start('notebook'));g.id='jf-notebook-guide';$('#notebook-title').before(g);if(window.parent===window)start('notebook',true);}}
 window.JellyForgeTours={start,finish:()=>current?.finish()};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
