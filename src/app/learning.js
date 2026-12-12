(()=>{'use strict';
const source=document.getElementById('source'),scroll=document.querySelector('.studio-scroll'),section=source.closest('details');
if(section&&scroll){
 const label=document.getElementById('docLabel');
 label.after(section);
 section.classList.add('jf-writing-first');
 // Start expanded; native details supports mouse and keyboard toggling.
 section.open=true;
}
const emit=rule=>document.dispatchEvent(new CustomEvent('jf-objective',{detail:rule}));
const lab=()=>{try{return window.parent!==window&&window.parent.document.getElementById('notebook')}catch{return false}};
if(!lab())return;
let lastTitle='',pending=false,baseline=new Set(),mathBaseline=new Set();
function features(){const result=new Set();try{marked.walkTokens(marked.lexer(source.value),t=>{const r={strong:'strong',em:'emphasis',blockquote:'blockquote',hr:'horizontalRule',table:'table',code:'codeBlock'}[t.type];if(r)result.add('markdown.'+r);if(t.type==='heading'&&[1,2].includes(t.depth))result.add('markdown.h'+t.depth);if(t.type==='list')result.add('markdown.'+(t.ordered?'orderedList':'unorderedList'));});}catch{}return result}
function mathFeatures(){const p=document.getElementById('preview'),r=new Set();if(p.querySelector('math:not([display=block])'))r.add('math.inline');if(p.querySelector('math[display=block]'))r.add('math.display');for(const [sel,k] of [['mfrac','fraction'],['msqrt,mroot','radical'],['mtable','matrix'],['msubsup','superAndSubscript']])if(p.querySelector(sel))r.add('math.'+k);if(p.querySelector('msub')&&p.querySelector('msup'))r.add('math.superAndSubscript');if([...p.querySelectorAll('math mo')].some(x=>/[∫∑]/.test(x.textContent)))r.add('math.integralOrSum');return r}
function snapshot(){baseline=features();mathBaseline=mathFeatures();lastTitle=source.value.match(/^#\s+(.+)$/m)?.[1]||'';pending=false;}
source.addEventListener('beforeinput',snapshot);
source.addEventListener('input',e=>{if(e.inputType==='historyUndo')emit('editor.undo');if(e.inputType==='historyRedo')emit('editor.redo');const current=features();for(const r of current)if(!baseline.has(r))emit(r);baseline=current;const title=source.value.match(/^#\s+(.+)$/m)?.[1]||'';if(title&&title!==lastTitle)emit('document.titleChanged');lastTitle=title;pending=true;if(!navigator.onLine){emit('offline.active');emit('offline.edited')}});
new MutationObserver(()=>{if(!pending)return;for(const r of mathFeatures())if(!mathBaseline.has(r))emit(r);if(document.querySelectorAll('#preview .sheet:not(.toc-sheet)').length>1)emit('preview.multiplePages');if(!navigator.onLine&&mathFeatures().size)emit('offline.mathRendered')}).observe(document.getElementById('preview'),{subtree:true,childList:true});
const appearance={paper:'paperSizeChanged',left:'marginsChanged',right:'marginsChanged',top:'marginsChanged',bottom:'marginsChanged',bodyFont:'fontChanged',headingFont:'fontChanged',style:'fontChanged',inkSaver:'colorChanged',metaTitle:'headerOrFooterChanged',metaAuthor:'headerOrFooterChanged'};
let prior=new Map();document.addEventListener('focusin',e=>{if(e.target.id)prior.set(e.target.id,e.target.type==='checkbox'?e.target.checked:e.target.value)});document.addEventListener('change',e=>{const t=e.target,id=t.id;if(!e.isTrusted||!id)return;const value=t.type==='checkbox'?t.checked:t.value;if(prior.has(id)&&prior.get(id)===value)return;prior.set(id,value);const r=appearance[id]||(/^(header|footer|footSlot)/.test(id)?'headerOrFooterChanged':null);if(r){emit('appearance.changed');emit('appearance.'+r)}if(id==='metaTitle'&&value)emit('document.titleChanged')});
window.addEventListener('offline',()=>emit('offline.active'));document.addEventListener('jf-objective',e=>{if(e.detail==='project.exportRequested'&&!navigator.onLine)emit('offline.exportRequested')});document.getElementById('saveMarkdown').addEventListener('click',()=>{if(!navigator.onLine)emit('offline.exportRequested')});snapshot();if(!navigator.onLine)setTimeout(()=>emit('offline.active'),1500);
})();
