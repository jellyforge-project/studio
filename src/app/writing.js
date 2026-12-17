(()=>{
'use strict';
const ed=$('source'),pv=$('preview'),rail=ed.closest('.studio-scroll'),panel=$('editorSectionRC'),mode=$('syncMode');
const make=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n};
const button=(label,fn,title=label)=>{const n=make('button',label);n.type='button';n.title=title;n.onclick=fn;return n};
const event=()=>new Event('input',{bubbles:true});
const field=(parent,id,label,def,options)=>{
 const l=make('label',label),n=make(options?'select':'input');n.id='jf'+id;
 if(options)for(const [key,val] of Object.entries(options))n.add(new Option(val,key));
 else if(typeof def==='boolean'){n.type='checkbox';n.checked=def}
 else if(Array.isArray(def)){n.type='number';[def,n.min,n.max]=def}
 else n.type=def.startsWith('#')?'color':'text';
 if(typeof def!=='boolean')n.value=def;
 n.onchange=()=>{if(n.type==='number')n.value=Math.min(+n.max,Math.max(+n.min,+n.value));render();saveDraft42()};
 l.append(n);parent.append(l);projectSettingIds.push(n.id);return n
};
function group(title,after){
 const d=make('details',null,'studio-section'),g=make('div',null,'section-body jf-fields');
 d.append(make('summary',title),g);after.after(d);return g
}
const outline=$('outlineList42').closest('details');
$('file').nextElementSibling.after(panel);
rail.append(outline);
const cover=group('Title page', $('tocDepth').closest('details'));
field(cover,'Cover','Include title page',false);
field(cover,'CoverTitle','Display title (optional)','');
field(cover,'Subtitle','Subtitle','');
field(cover,'By','Author (defaults to metadata)','');
field(cover,'Org','Institution or course','');
field(cover,'Date','Date or edition','');
field(cover,'CoverStyle','Layout','editorial',{editorial:'Editorial',center:'Centered',minimal:'Minimal'});
field(cover,'Accent','Title color','#573c75');
field(cover,'PageTint','Background','#ffffff');
field(cover,'Count','Count in pagination',false);
const t=make('div',null,'jf-fields');$('tocDepth').closest('label').after(t);
for(let i=3;i<=6;i++)$('tocDepth').add(new Option('Through heading '+i,i));
field(t,'Contents','Title','Table of Contents');
field(t,'Caption','Column label','CONTENTS · PAGE');
field(t,'Indent','Indent per level (pt)',[14,0,40]);
field(t,'TocSpace','Entry spacing (pt)',[4,1,14]);
field(t,'TocInk','Section color','#413056');
field(t,'SubInk','Subsection color','#475569');
field(t,'TocSize','Section size (pt)',[11,7,20]);
field(t,'SubSize','Subsection size (pt)',[10,7,20]);
field(t,'Rule','Dividers','dotted',{dotted:'Dotted',solid:'Solid',dashed:'Dashed',none:'None'});
field(t,'Numbers','Show page numbers',true);
field(t,'Return','Return link','Go to Table of Contents');
field(t,'TocBold','Bold section titles',true);
field(t,'TocItalic','Italic subsections',false);
field(t,'TocIndex','Number entries automatically',false);
const design=group('Text, tables & callouts',panel);
field(design,'Custom','Apply custom document colors',false);
for(const [id,label,color] of [['Body','Text','#242334'],['Link','Links','#594086'],...Array.from({length:6},(_,i)=>['H'+(i+1),'Heading '+(i+1),'#413056']),['Call','Callout title','#51366c'],['Head','Table heading fill','#eee9f5'],['Border','Table lines','#c9c2d2'],['Stripe','Alternate rows','#f9f7fc']]){
 field(design,id,label,color).oninput=()=>$('jfCustom').checked=true
}
field(design,'Pad','Cell padding (pt)',[5,0,16]);
field(design,'TableSize','Table font (pt, 0 inherits)',[0,0,22]);
field(design,'Follow','Running footer follows','heading',{section:'Main section (H1)',heading:'Latest heading (H1 or H2)'});
const val=k=>$('jf'+k).value,yes=k=>$('jf'+k).checked;
const title=()=>{const s=$('docLabel').textContent.trim();return s&&s!=='Untitled document'?s:$('metaTitle').value.trim()};
$('jf-title').addEventListener('change',()=>render());
const raw=()=>ed.value, cut=(a,b,x,select=false)=>{
 const y=ed.scrollTop;ed.focus({preventScroll:true});ed.setSelectionRange(a,b);
 if(!document.execCommand(x?'insertText':'delete',false,x)){ed.setRangeText(x,a,b,'end');ed.dispatchEvent(event())}
 ed.scrollTop=y;if(select)ed.setSelectionRange(a,a+x.length);
};
const endLine=(i)=>{const j=raw().indexOf('\n',i);return j<0?raw().length:j};
const begin=i=>raw().lastIndexOf('\n',i-1)+1;
const mapped=el=>+el.closest('[data-source-pos]').dataset.sourcePos;
const tools=make('div',null,'jf-float');tools.hidden=true;document.body.append(tools);
tools.onmousedown=e=>{if(e.target.closest('button'))e.preventDefault()};
function dismiss(){tools.hidden=true;range=null;tools.classList.remove('jf-format')}
const closeTool=button('×',dismiss,'Close toolbar (Esc)');
closeTool.className='jf-close';closeTool.setAttribute('aria-label','Close toolbar');
function show(anchor,...nodes){
 tools.classList.toggle('jf-format',nodes.includes(closeTool));
 tools.replaceChildren(...nodes);tools.hidden=false;
 const r=anchor.getBoundingClientRect();
 tools.style.left=Math.max(6,Math.min(innerWidth-tools.offsetWidth-8,r.left))+'px';
 tools.style.top=(r.top>tools.offsetHeight+10?r.top-tools.offsetHeight-6:Math.max(6,Math.min(innerHeight-tools.offsetHeight-6,r.bottom+5)))+'px'
}
document.addEventListener('pointerdown',e=>{if(!tools.contains(e.target)&&!tools.classList.contains('jf-format'))dismiss()},true);
document.addEventListener('scroll',e=>{if(!tools.contains(e.target)&&!tools.classList.contains('jf-format'))dismiss()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()});
function imageTools(pic){
 const id=pic.dataset.record,r=imageStore[id];if(!r)return;
 const width=make('input');width.type='range';width.min=20;width.max=100;width.value=r.width;
 const label=make('span',r.width+'%');width.oninput=()=>label.textContent=width.value+'%';
 const save=change=>{tools.hidden=true;storeImage({...r,...change}).then(saveDraft42)};
 width.onchange=()=>save({width:+width.value});
 show(pic,make('span','All uses'),width,label,...['left','center','right'].map(align=>button(align,()=>save({align}))),button('Caption',()=>{const description=prompt('Image caption',r.description||'');if(description!==null)save({description})}))
}
// Table widths travel with the Markdown when a section moves.
const marker=/^\{\{widths ([0-9,]+)\}\}\n$/;
marked.use({extensions:[
 {name:'jfWidths',level:'block',tokenizer(s){const m=/^\{\{widths [0-9,]+\}\}\n/.exec(s);if(m)return {type:'jfWidths',raw:m[0]}},renderer(){return ''}},
 {name:'jfInk',level:'inline',start:s=>s.indexOf('{ink:'),tokenizer(s){const m=/^\{ink:(#[a-f\d]{6}|u)\}(.+?)\{\/ink\}/i.exec(s);if(m)return {type:'jfInk',raw:m[0],ink:m[1],tokens:this.lexer.inlineTokens(m[2])}},renderer(t){return '<span style="'+(t.ink==='u'?'text-decoration:underline':'color:'+t.ink)+'">'+this.parser.parseInline(t.tokens)+'</span>'}}
]});
function tableInfo(table){
 const pos=mapped(table),start=pos?begin(pos-1):0,prev=marker.exec(raw().slice(start,pos)),n=table.rows[0].cells.length;
 const sizes=prev?prev[1].split(',').map(Number):[];
 return {pos,start:prev?start:pos,n,sizes:sizes.length===n&&sizes.every(x=>x>0&&x<=100)?sizes:Array(n).fill(100/n)}
}
function sizeTable(table,sizes){
 table.style.tableLayout='fixed';table.style.width='100%';
 [...table.rows[0].cells].forEach((c,i)=>c.style.width=sizes[i]+'%')
}
function columns(table,i){
 if(raw()!==renderedSourceRC)return;
 const {pos,start,sizes,n}=tableInfo(table);
 const answer=prompt('Column widths from left to right, as percentages totaling 100. Clear to reset.',sizes.map((v,j)=>j===n-1?100-sizes.slice(0,-1).reduce((s,x)=>s+Math.round(x),0):Math.round(v)).join(', '));
 if(answer==null)return;
 const widths=answer.split(',').map(Number);
 if(answer&&(widths.length!==n||widths.some(x=>!Number.isInteger(x)||x<1)||widths.reduce((a,b)=>a+b,0)!==100))return alert('Enter one positive whole percentage per column, totaling 100.');
 if(answer||start!==pos)cut(start,pos,answer?'{{widths '+widths.join(',')+'}}\n':'');tools.hidden=true
}
const api=window.writer={
 title,countCover:()=>Number(yes('Cover')&&yes('Count')),
 cover(preview){
  if(!yes('Cover'))return;
  const page=make('article',null,'paper sheet jf-cover '+val('CoverStyle')),body=make('div',null,'sheet-body'),foot=make('div',null,'sheet-footer');
  foot.hidden=true;for(const c of ['section','page','author'])foot.append(make('span',null,'footer-'+c));
  page.style.backgroundColor=val('PageTint');page.style.setProperty('--accent',val('Accent'));
  for(const [tag,s] of [['small',val('Org')],['h1',val('CoverTitle')||title()||preview.querySelector('.sheet:not(.toc-sheet) h1')?.textContent||'Untitled'],['h2',val('Subtitle')],['p',val('By')||$('metaAuthor').value],['small',val('Date')]])if(s)body.append(make(tag,s));
  page.append(body,foot);preview.prepend(page);return page
 },
 toc(h,c,k){h.textContent=(val('Contents')||'Contents')+(k?' (continued)':'');c.textContent=val('Caption');c.hidden=!c.textContent},
 entry(row,text,num,e){
  const sub=e.subsection;
  Object.assign(row.style,{fontWeight:sub?'400':'700',color:val(sub?'SubInk':'TocInk'),padding:val('TocSpace')+'pt 0 '+val('TocSpace')+'pt '+(sub?(e.level-1)*val('Indent'):0)+'pt',fontSize:val(sub?'SubSize':'TocSize')+'pt',borderBottomStyle:val('Rule')});
  if(!yes('Numbers'))num.style.display='none';
  if(!sub&&!yes('TocBold'))row.style.fontWeight='400';
  if(sub&&yes('TocItalic'))row.style.fontStyle='italic';
  if(yes('TocIndex')){
   const level=sub?e.level:1;
   this.counter.length=level;this.counter[level-1]=(this.counter[level-1]||0)+1;
   text.textContent=Array.from(this.counter,x=>x||1).join('.')+'  '+text.textContent
  }
 },
 library(wrap,r){
  const del=button('Delete',async()=>{
   if(raw().includes('studio://image/'+r.id))return alert('Remove this image from the document first.');
   if(!confirm('Delete '+r.name+' from this browser’s library?'))return;
   if(imageDb)await new Promise((ok,no)=>{const tx=imageDb.transaction('images','readwrite');tx.objectStore('images').delete(r.id);tx.oncomplete=ok;tx.onabort=no});
   delete imageStore[r.id];refreshImageLibrary()
  },'Delete '+r.name);wrap.append(del)
 },
 prepare(fragment){
  this.counter=[];
  pv.classList.toggle('jf-custom',yes('Custom'));
  for(const key of ['Body','Link','H1','H2','H3','H4','H5','H6','Call','Head','Stripe','Border'])pv.style.setProperty('--jf'+key,val(key));
  pv.style.setProperty('--jfPad',val('Pad')+'pt');pv.style.setProperty('--jfSize',+val('TableSize')?val('TableSize')+'pt':'inherit');
  for(const table of fragment.querySelectorAll('table[data-source-pos]')){
   const {sizes,start,pos}=tableInfo(table);if(start!==pos)sizeTable(table,sizes)
  }
 },
 finish(){
  for(const link of pv.querySelectorAll('a[href="#studio-toc-home"]'))link.textContent=val('Return')||'Contents';
  for(const box of pv.querySelectorAll('li[data-source-pos] input[type=checkbox]'))box.disabled=false;
  if(mode.value==='visual')editable();$('visualHintRC').textContent='Visual Edit · Type in the preview. Click away to update pages. Alt-click for block Markdown.'}
};
// Each editable run is bound to the original literal text, never to generated HTML.
let dirty=false,history=[],future=[];
ed.addEventListener('input',e=>{if(!dirty&&e.isTrusted)future=[]});

function editable(){
 const cursor=new Map(),walker=document.createTreeWalker(pv,NodeFilter.SHOW_TEXT),runs=[];
 while(walker.nextNode()){
  const node=walker.currentNode,el=node.parentElement,s=node.data;
  if(!s.trim()||el.closest('pre,.mathblock,.mathinline,.katex,.studio-image,.matherror,.manual-space,.toc-sheet,[contenteditable]'))continue;
  const block=el.closest('[data-source-pos]');if(!block)continue;
  const i=mapped(block),start=cursor.get(i)??i;
  let at=raw().indexOf(s,start);
  if(block.matches('tr')&&at>endLine(i))continue;
  if(at<0||at>endLine(start)&&raw().slice(start,at).includes('\n\n')||at>start+2000)continue;
  if(el.closest('.callout-title')&&!raw().slice(i,endLine(i)).includes('] '+s))continue;
  // Never bind visible prose to hidden link targets or inline style markers.
  const lineEnd=endLine(at);
  while(at>=0&&/\]\([^)]*$|\{(?:ink:|\/ink)[^}]*$/.test(raw().slice(begin(at),at))){
   at=raw().indexOf(s,at+1);if(at>lineEnd){at=-1;break}
  }
  if(at<0)continue;
  cursor.set(i,at+s.length);runs.push([node,at])
 }
 for(const [node,pos] of runs){
  const span=make('span',node.data,'jf-run');span.contentEditable='plaintext-only';span.dataset.at=pos;span.spellcheck=true;
  node.replaceWith(span)
 }
}
function commitRun(e){
 const el=e.target.closest('.jf-run');if(!el)return;
 const a=+el.dataset.at,b=a+el.original.length;
 if(el.original==null||raw().slice(a,b)!==el.original){render();return}
 const value=el.textContent.replace(/[\r\n]+/g,' '),delta=value.length-el.original.length;
 if(el.closest('td,th')&&value.includes('|')){el.textContent=el.original;return}
 if(!dirty){history.push([id42,raw()]);if(history.length>30)history.shift();future=[]}
 ed.setRangeText(value,a,b,'preserve');el.original=value;
 if(delta)for(const other of pv.querySelectorAll('.jf-run'))if(+other.dataset.at>a)other.dataset.at=+other.dataset.at+delta;
 dirty=true;ed.dispatchEvent(event());clearTimeout(typingTimer46)
}
function flush(){if(dirty){if(history.length)history.at(-1)[2]=raw();dirty=false;render();saveDraft42()}}
pv.addEventListener('focusin',e=>{if(e.target.matches('.jf-run'))e.target.original=e.target.textContent});
pv.addEventListener('input',commitRun);
pv.addEventListener('focusout',()=>setTimeout(()=>{if(!pv.contains(document.activeElement)&&!tools.contains(document.activeElement))flush()},30));
mode.addEventListener('change',()=>{dirty=false;render()});
pv.addEventListener('click',e=>{
 const pic=e.target.closest('.studio-image');
 if(pic&&pic.dataset.record){e.stopImmediatePropagation();imageTools(pic);return}
 if(e.altKey)return;
 const th=e.target.closest('th');
 if(th&&th.closest('table[data-source-pos]')&&!getSelection().toString()){
  const table=th.closest('table');show(th,button('Column widths…',()=>columns(table)),button('Equal widths',()=>{const {pos,start,n}=tableInfo(table);cut(start,pos,'{{widths '+Array.from({length:n},(_,k)=>Math.floor(100/n)+(k<100%n?1:0)).join(',')+'}}\n');tools.hidden=true}));e.stopImmediatePropagation();return
 }
 if(e.target.closest('.jf-run')){e.preventDefault();e.stopImmediatePropagation()}
},true);
function selection(){
 const s=getSelection(),el=s.anchorNode?.parentElement?.closest('.jf-run');
 if(el&&s.anchorNode===s.focusNode&&s.anchorNode.nodeType===3)return [+el.dataset.at+Math.min(s.anchorOffset,s.focusOffset),+el.dataset.at+Math.max(s.anchorOffset,s.focusOffset)];
 return [ed.selectionStart,ed.selectionEnd]
}
let range;
function format(kind,color){
 const [a,b]=range||selection(),s=raw().slice(a,b);
 range=null;
 let m={bold:'**',italic:'*',strike:'~~',highlight:'==',code:'`'}[kind];
 if(kind==='link'){
  const url=prompt('Link address (https://…)','https://');if(!/^https?:\/\/[^\s<>]+$/i.test(url))return;
  cut(a,b,'['+(s||'Link')+']('+url+')')
 }else if(kind==='ink'||kind==='underline')cut(a,b,'{ink:'+(color||'u')+'}'+(s||'Text')+'{/ink}');
 else if(m){
  if(a>=m.length&&raw().slice(a-m.length,a)===m&&raw().slice(b,b+m.length)===m)cut(a-m.length,b+m.length,s,true);
  else{cut(a,b,m+(s||'Text')+m);ed.setSelectionRange(a+m.length,a+m.length+(s.length||4))}
 }else{
  const i=begin(a),j=endLine(b);
  cut(i,j,raw().slice(i,j).split('\n').map((line,k)=>(kind==='number'?(k+1)+'. ':kind)+line.replace(/^(?:#{1,6} |[-*+] (?:\[[ xX]\] )?|\d+\. )/,'')).join('\n'))
 }
 flush()
}
function formatting(anchor){
 range=null;
 if(!tools.hidden&&tools.classList.contains('jf-format'))return;
 const ink=make('input');ink.type='color';ink.title='Text color';ink.value='#66438b';ink.onchange=()=>format('ink',ink.value);
 show(anchor,...[['B','bold'],['I','italic'],['U','underline'],['S','strike'],['Mark','highlight'],['Link','link'],['•','- '],['1.','number'],['H2','## ']].map(([label,kind])=>button(label,()=>format(kind),kind)),ink,closeTool)
}
ed.addEventListener('mouseup',e=>{if(ed.selectionStart!==ed.selectionEnd)formatting({getBoundingClientRect:()=>({top:e.clientY,bottom:e.clientY,left:e.clientX-110})})});
pv.addEventListener('mouseup',()=>{const s=getSelection();if(s.toString()&&s.anchorNode===s.focusNode&&s.anchorNode.parentElement.closest('.jf-run'))formatting(s.getRangeAt(0))});
document.addEventListener('pointerdown',e=>{
 if(tools.contains(e.target)&&tools.classList.contains('jf-format'))range=selection();
 else range=null
},true);
ed.addEventListener('input',()=>{range=null});
window.addEventListener('resize',()=>{
 if(tools.hidden)return;
 tools.style.left=Math.max(4,Math.min(tools.offsetLeft,innerWidth-tools.offsetWidth-6))+'px';
 tools.style.top=Math.max(4,Math.min(tools.offsetTop,innerHeight-tools.offsetHeight-6))+'px'
});
const actions=make('div',null,'jf-actions'),menu=make('select');
menu.add(new Option('＋ Insert',''));
const old=[...$('toolbar').querySelectorAll('button')];
const inserts=[...old.slice(5,9),$('insertSpace'),$('insertBreak')].map(b=>[b.textContent.trim(),()=>b.click()]);
inserts.push(['Callout with title',()=>{const name=prompt('Callout heading','Important');if(name)insertAtCursor('> [!NOTE] '+name+'\n> Add details here.')}],['Checklist',()=>insertAtCursor('- [ ] Task')]);
inserts.forEach(([label],i)=>menu.add(new Option(label,i)));
menu.onchange=()=>{if(menu.value!=='')inserts[+menu.value][1]();menu.selectedIndex=0};
menu.setAttribute('aria-label','Insert');
function undo(redo){
 const from=redo?future:history,to=redo?history:future;
 if(from.length&&from.at(-1)[0]===id42&&(dirty||from.at(-1)[2]===raw())){
  to.push([id42,raw(),from.at(-1)[1]]);ed.value=from.pop()[1];ed.dispatchEvent(event());dirty=false;render()
 }else{ed.focus({preventScroll:true});document.execCommand(redo?'redo':'undo')}
}
actions.append(button('↶',()=>undo(false),'Undo'),button('↷',()=>undo(true),'Redo'),menu,button('Aa',e=>formatting(e.currentTarget),'Formatting'),button('Keys',()=>alert('Ctrl / ⌘ + B, I, U, K · bold, italic, underline, link\nShift + Ctrl / ⌘ + 7, 8, 9 · numbers, bullets, checklist\nCtrl / ⌘ + Enter · page break\nAlt + Ctrl / ⌘ + 1–6 · headings\nEnter · continue list    Tab / Shift + Tab · indent / outdent\nAlt-click in Visual Edit · edit block Markdown\nClick an image or table heading for sizing.')));
ed.before(actions);
const list=/^(\s*)([-+*]|\d+[.)])\s+(\[[ xX]\]\s+)?(.*)$/;
function renumber(lines,n,indent){
 for(let j=0;j<lines.length;j++){
  const m=list.exec(lines[j]);if(!m||m[1].length<indent.length)break;
  if(m[1].length>indent.length)continue;
  if(!/^\d/.test(m[2]))break;
  lines[j]=lines[j].replace(/^(\s*)\d+/,'$1'+n++)
 }
 return lines.join('\n')
}
function key(e){
 if(e.isComposing)return;
 if(e.target!==ed&&getSelection().anchorNode!==getSelection().focusNode)return;
 const cmd=e.metaKey||e.ctrlKey,k=e.key.toLowerCase(),[a,b]=selection(),i=begin(a),j=endLine(b),m=list.exec(raw().slice(i,j));
 if(cmd){
  const action=e.altKey&&/^[1-6]$/.test(k)?'#'.repeat(+k)+' ':e.shiftKey?{Digit7:'number',Digit8:'- ',Digit9:'- [ ] ',KeyX:'strike',KeyH:'highlight'}[e.code]:{b:'bold',i:'italic',u:'underline',k:'link'}[k];
  if(action){e.preventDefault();range=[a,b];format(action);return}
  if(k==='enter'){e.preventDefault();cut(a,b,'\n\n{{pagebreak}}\n\n');flush();return}
  if(k==='z'&&e.target.closest('.jf-run')&&!dirty){e.preventDefault();undo(e.shiftKey)}
  return
 }
 if(e.target!==ed&&k==='enter'&&e.target.closest('th,td')){e.preventDefault();return}
 if(e.target!==ed&&k==='enter'&&!m){e.preventDefault();cut(a,b,e.target.closest('td,th')?' ':e.shiftKey?'\n':'\n\n');flush();return}
 if(!m||a!==b||!['enter','tab','backspace'].includes(k))return;
 if((raw().slice(0,i).match(/^ *(?:```|~~~)/gm)||[]).length%2)return;
 if(k==='backspace'&&(m[4]||a!==j))return;
 e.preventDefault();
 if(k==='tab'){if(!e.shiftKey)cut(i,i,'  ');else if(m[1])cut(i,i+Math.min(2,m[1].length),'');ed.setSelectionRange(Math.max(i,a+(e.shiftKey?-Math.min(2,m[1].length):2)),Math.max(i,a+(e.shiftKey?-Math.min(2,m[1].length):2)))}
 else if(!m[4])cut(i,j,m[1].slice(2));
 else if(e.shiftKey)cut(a,b,'\n'+m[1]+'  ');
 else{
  const n=parseInt(m[2])+1,prefix='\n'+m[1]+(n?n+m[2].slice(-1):m[2])+' '+(m[3]?'[ ] ':'');
  const rest=raw().slice(j+1).split('\n'),after=n?renumber(rest,n+1,m[1]):'';
  if(n&&after!==raw().slice(j+1))cut(a,raw().length,prefix+raw().slice(a,j+1)+after);else cut(a,b,prefix);
  ed.setSelectionRange(a+prefix.length,a+prefix.length)
 }
 flush()
}
ed.addEventListener('keydown',key);pv.addEventListener('keydown',e=>{if(e.target.closest('.jf-run'))key(e)});
// Resize adjacent columns in place and commit one source change on release.
let resizing=null;
function percent(widths){
 let sum=0,prev=0;
 return widths.map(w=>{sum+=w;const next=Math.round(sum),v=next-prev;prev=next;return v})
}
function edge(e){
 const th=e.target.closest('th:not(:last-child)');if(!th||!th.closest('table[data-source-pos]'))return;
 if(Math.abs(e.clientX-th.getBoundingClientRect().right)<9)return th
}
pv.addEventListener('pointermove',e=>{
 if(!resizing){
  const h=edge(e);pv.querySelectorAll('th[data-resize]').forEach(x=>{if(h!==x)delete x.dataset.resize});if(h)h.dataset.resize='';return
 }
 const {sizes,i,table,x,w}=resizing,delta=Math.round((e.clientX-x)*100/w);
 const copy=sizes.slice(),total=sizes[i]+sizes[i+1];
 copy[i]=Math.min(total-3,Math.max(3,sizes[i]+delta));copy[i+1]=total-copy[i];
 sizeTable(table,copy);resizing.last=copy
});
pv.addEventListener('pointerdown',e=>{
 const h=edge(e);if(!h||dirty||raw()!==renderedSourceRC)return;
 const table=h.closest('table'),w=table.getBoundingClientRect().width,info=tableInfo(table);
 if(!w||info.n>16)return;
 e.preventDefault();pv.setPointerCapture(e.pointerId);
 resizing={...info,table,w,x:e.clientX,i:h.cellIndex,sizes:percent([...table.rows[0].cells].map(c=>100*c.getBoundingClientRect().width/w))}
});
pv.addEventListener('pointerup',()=>{
 if(!resizing)return;const {start,pos,last}=resizing;resizing=null;
 if(last&&last.every(n=>n>0)&&last.reduce((a,b)=>a+b,0)===100)cut(start,pos,'{{widths '+last.join(',')+'}}\n')
});
pv.addEventListener('pointercancel',()=>{if(resizing){resizing=null;render()}});
ed.addEventListener('beforeinput',e=>{
 if(!e.inputType.startsWith('delete')||!e.cancelable)return;
 const a=ed.selectionStart,b=ed.selectionEnd;
 if(a===b||begin(a)!==a||begin(b)!==b)return;
 const first=list.exec(raw().slice(a,endLine(a))),last=list.exec(raw().slice(b,endLine(b)));
 if(!first||!last||first[1]!==last[1]||!parseInt(first[2])||!parseInt(last[2]))return;
 const text=renumber(raw().slice(b).split('\n'),parseInt(first[2]),first[1]);
 e.preventDefault();cut(a,raw().length,text);ed.setSelectionRange(a,a)
});

// Protect ordinary browsing of the preview when a different pane has focus.
pv.addEventListener('change',e=>{
 const box=e.target.closest('input[type=checkbox]');
 if(!box||raw()!==renderedSourceRC)return;
 const li=box.closest('li[data-source-pos]');if(!li)return;
 const a=mapped(li),line=raw().slice(a,endLine(a)),m=/^\s*(?:[-+*]|\d+[.)])\s+\[([ xX])\]/.exec(line);
 if(m){const pos=a+m[0].length-2;cut(pos,pos+1,box.checked?'x':' ')}
});
pv.addEventListener('click',e=>{
 if(e.target.matches('input[type=checkbox]'))e.stopImmediatePropagation();
},true);

const grip=make('button',null,'jf-grip');grip.title='Drag to resize the editor · double-click to reset';grip.setAttribute('aria-label','Resize editor');document.querySelector('aside').append(grip);
function resize(w){$('editorWidth').value=w;$('editorWidth').dispatchEvent(event());try{localStorage.setItem('jf-width',$('editorWidth').value)}catch{}}
grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId);
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId))resize(e.clientX-rail.getBoundingClientRect().left)};
grip.ondblclick=()=>resize(390);
grip.onkeydown=e=>{if(e.key.startsWith('Arrow'))resize(+$('editorWidth').value+(e.key==='ArrowRight'?20:-20))};
try{const w=localStorage.getItem('jf-width');if(w)resize(w)}catch{}
const tree=$('outlineList42');let drag;
function rows(){return [...tree.querySelectorAll('.outline-rowRC')]}
function move(from,to,after){
 if(raw()!==renderedSourceRC||from===to)return;
 const heads=[...pv.querySelectorAll('.sheet-body > :is(h1,h2,h3,h4,h5,h6)[data-source-pos]')];
 function bounds(pos){
  const h=heads.find(n=>mapped(n)===pos);if(!h)return;
  return heads.find(n=>mapped(n)>pos&&n.tagName<=h.tagName)?.dataset.sourcePos??raw().length
 }
 const end=+bounds(from),point=after?+bounds(to):to;
 if(!Number.isFinite(end+point)||point>=from&&point<=end)return;
 const part=raw().slice(from,end),mid=point<from?raw().slice(point,from):raw().slice(end,point);
 const join=(x,y)=>x+(x.endsWith('\n\n')?'':x.endsWith('\n')?'\n':'\n\n')+y;
 cut(Math.min(point,from),Math.max(end,point),point<from?join(part,mid):join(mid,part));render()
}
function handles(){
 for(const r of rows()){
  r.draggable=true;r.title='Drag before or after a heading · Alt + ↑ / ↓ to move among siblings';
  r.ondragstart=e=>{drag=r;e.dataTransfer.setData('text/plain',r.innerText)};
  r.ondragover=e=>{if(drag){e.preventDefault();r.dataset.drop=e.clientY>r.getBoundingClientRect().top+r.offsetHeight/2?'after':'before'}};
  r.ondragleave=()=>delete r.dataset.drop;
  r.ondragend=()=>{drag=null;rows().forEach(x=>delete x.dataset.drop)};
  r.ondrop=e=>{if(!drag)return;e.preventDefault();move(+drag.dataset.offset,+r.dataset.offset,r.dataset.drop==='after');drag=null;delete r.dataset.drop};
  r.onkeydown=e=>{if(!e.altKey||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const down=e.key==='ArrowDown',all=rows(),i=all.indexOf(r),other=(down?all.slice(i+1):all.slice(0,i).reverse()).find(x=>parseFloat(x.style.paddingLeft)<=parseFloat(r.style.paddingLeft));if(other&&other.style.paddingLeft===r.style.paddingLeft)move(+r.dataset.offset,+other.dataset.offset,down)}
 }
}
new MutationObserver(handles).observe(tree,{childList:true});handles();
new MutationObserver(()=>render()).observe($("docLabel"),{childList:true,subtree:true,characterData:true});
refreshImageLibrary();render();
})();
