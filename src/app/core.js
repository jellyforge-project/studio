
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let errors=0;
function math(tex,display){try{return katex.renderToString(tex.trim(),{output:'mathml',displayMode:display,throwOnError:true,trust:false,strict:'ignore'})}catch(e){errors++;return '<span class="matherror">'+esc(tex)+'</span>'}}
const calloutLabels={note:'Note',tip:'Tip',important:'Important',warning:'Warning',caution:'Caution',info:'Info',example:'Example'};
marked.use({gfm:true,breaks:true,renderer:{
blockquote(token){
  // Marked has already removed quote prefixes, including those in multi-line math.
  const match=/^\[!([a-z]+)\][ \t]*([^\n]*)(?:\n|$)/i.exec(token.text||'');
  if(!match)return false;
  const type=match[1].toLowerCase();
  if(!Object.hasOwn(calloutLabels,type))return false;
  const title=match[2].trim();
  const body=token.text.slice(match[0].length);
  return '<section class="callout callout-'+type+'"><div class="callout-title">'+
    (title?marked.parseInline(title):calloutLabels[type])+
    '</div><div class="callout-body">'+marked.parse(body)+'</div></section>\n';
},html(token){return esc(token.text||token.raw||'')},image(token){
  const raw=String(token.href||'').trim();
  const isLibrary=/^studio:\/\/image\/[a-z0-9_-]+$/i.test(raw);
  const safe=isLibrary||/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(raw);
  if(!safe)return '<span class="matherror">[Unsupported image: '+esc(token.text||'attachment')+']</span>';
  const id=isLibrary?raw.split('/').pop():null,record=id?imageStore[id]:null;
  if(isLibrary&&!record)return '<span class="matherror">[Missing image from library: '+esc(id)+'. Open the project file.]</span>';
  let alt=String(token.text||record?.name||'Diagram'),size='80%',align='center';
  const parts=alt.split('|').map(p=>p.trim());alt=parts.shift()||record?.name||'Diagram';
  for(const part of parts){if(/^\d{1,3}%$/.test(part))size=Math.max(20,Math.min(100,parseInt(part)))+'%';else if(/^(left|center|right)$/i.test(part))align=part.toLowerCase();}
  // Named library image metadata is authoritative, so edits immediately affect existing references.
  // The short Markdown reference is just an identifier, not a frozen layout configuration.
  if(record){size=Math.max(20,Math.min(100,Number(record.width)||45))+'%';align=/^(left|center|right)$/.test(record.align)?record.align:'center';}
  const caption=record?(record.description||''):alt;
  const src=record?record.data:raw;
  if(!validImage46(src))return '<span class="matherror">[Image blocked: use a local image file.]</span>';
  const side=(align==='left'||align==='right')?' data-side="'+align+'"':'';
  return '<span class="studio-image" style="width:'+size+'"'+side+' data-width="'+size+'"><img src="'+esc(src)+'" alt="'+esc(alt)+'" decoding="async">'+(caption?'<span class="studio-image-caption">'+esc(caption)+'</span>':'')+'</span>';
},link(token){const href=String(token.href||''),label=this.parser.parseInline(token.tokens);return /^https?:\/\/[^\s<>]+$/i.test(href)?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':'<span>'+label+'</span>'}},extensions:[
{name:'manualLayout',level:'block',start(src){let m=/\{\{(?:space|pagebreak)\}\}/.exec(src);return m?.index},tokenizer(src){let m=/^ {0,3}\{\{(space|pagebreak)\}\}[ \t]*(?:\n|$)/.exec(src);if(m)return {type:'manualLayout',raw:m[0],kind:m[1]}},renderer(t){return t.kind==='space'?'<div class="manual-space" aria-hidden="true"></div>\n':'<div class="manual-break" aria-hidden="true"></div>\n'}},
{name:'blockMath',level:'block',start(src){let i=src.indexOf('$$');return i<0?undefined:i},tokenizer(src){const m=/^ {0,3}\$\$\s*\n?([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src);if(m)return {type:'blockMath',raw:m[0],tex:m[1]}},renderer(t){return '<div class="mathblock">'+math(t.tex,true)+'</div>\n'}},
{name:'inlineMath',level:'inline',start(src){let i=src.indexOf('$');return i<0?undefined:i},tokenizer(src){const m=/^\$(?!\$)((?:\\.|[^$\n\\])+?)\$(?!\$)/.exec(src);if(m)return {type:'inlineMath',raw:m[0],tex:m[1]}},renderer(t){return '<span class="mathinline">'+math(t.tex,false)+'</span>'}},
{name:'wiki',level:'inline',start(src){return src.indexOf('[[')},tokenizer(src){let m=/^\[\[([^\]\n]+)\]\]/.exec(src);if(m)return {type:'wiki',raw:m[0],label:m[1].split('|').pop()}},renderer(t){return esc(t.label)}},
{name:'highlight',level:'inline',start(src){return src.indexOf('==')},tokenizer(src){let m=/^==([^\n]+?)==/.exec(src);if(m)return {type:'highlight',raw:m[0],text:m[1]}},renderer(t){return '<mark>'+esc(t.text)+'</mark>'}}
]});
let SAMPLE="# Academic Notes: Motion and Energy\n\n## Lesson 1: Constant acceleration\n\nVelocity describes how position changes over time.\n\n$$\nv(t)=v_0+at\n$$\n\n> [!EXAMPLE] Worked example\n> A cart starts from rest with acceleration $2\\,\\text{m/s}^2$.\n> After three seconds, $v=0+2(3)=6\\,\\text{m/s}$.\n\n| Quantity | Symbol | Unit |\n|:---|:---:|:---:|\n| Velocity | $v$ | m/s |\n| Acceleration | $a$ | m/s\u00b2 |\n\n## Lesson 2: Energy\n\n$$\nK=\\frac12mv^2\n$$\n\n> [!TIP] Key idea\n> Kinetic energy depends on the square of speed.\n\n```matlab\nm = 2;\nv = 6;\nK = 0.5*m*v^2;\n```\n";
// Bear treats single newlines as visible line breaks. Keep text after a list
// outside the list when it is unindented, without changing fenced code or math.
function preserveExtraBlankLines(src,lineMap){
  const lines=src.split('\n'),out=[],mapped=[];let current=0;const emit=(line,offset=0)=>{out.push(line);if(lineMap)mapped.push(lineMap[current]+offset)};let fence=null,mathBlock=false;
  for(let i=0;i<lines.length;i++){
    current=i;const line=lines[i],trim=line.trim(),f=/^ {0,3}(`{3,}|~{3,})/.exec(line);
    if(fence){emit(line);if(f&&f[1][0]===fence[0]&&f[1].length>=fence.length)fence=null;continue;}
    if(f){fence=f[1];emit(line);continue;}
    if(mathBlock){emit(line);if(trim==='$$')mathBlock=false;continue;}
    if(/^\s*\$\$/.test(line)){emit(line);if(!/^\s*\$\$.*\$\$\s*$/.test(line))mathBlock=true;continue;}
    if(!trim){
      let j=i;while(j+1<lines.length&&!lines[j+1].trim())j++;
      const count=j-i+1;
      // A single empty line is the usual Markdown paragraph break.
      // Every additional intentional empty line becomes a visible spacer.
      emit('');
      for(let n=1;n<count;n++){current=i+n;emit('{{space}}');emit('');}
      i=j;continue;
    }
    emit(line);
  }
  if(lineMap){lineMap.length=mapped.length;for(let i=0;i<mapped.length;i++)lineMap[i]=mapped[i];}
  return out.join('\n');
}
function normalizeBearLines(src,lineMap){
  let out=[],mapped=[], fence=null, blockMath=false, prevList=false;
  let current=-1;const emit=(line,offset=0)=>{out.push(line);if(lineMap)mapped.push(lineMap[current]+offset)};
  for(const line of src.split('\n')){
    current++;
    const trimmed=line.trim();
    const f=/^ {0,3}(`{3,}|~{3,})/.exec(line);
    if(fence){emit(line);if(f&&f[1][0]===fence[0]&&f[1].length>=fence.length)fence=null;prevList=false;continue;}
    if(f){fence=f[1];emit(line);prevList=false;continue;}
    if(blockMath){emit(line);if(trimmed==='$$')blockMath=false;prevList=false;continue;}
    if(/^\s*\$\$/.test(line)){emit(line);if(!/^\s*\$\$.*\$\$\s*$/.test(line))blockMath=true;prevList=false;continue;}
    const list=/^ {0,3}(?:[-+*]|\d+[.)])\s+/.test(line);
    // Bear can collapse a standalone highlighted takeaway into the final list line.
    // Only detach a complete highlighted sentence following sentence punctuation.
    const attached=list&&/^(.*[.!?])\s+(==[^=\n]+[.!?]==)\s*$/.exec(line);
    if(attached){emit(attached[1]);emit('');emit(attached[2],line.indexOf(attached[2]));emit('');prevList=false;continue;}
    // Bear can also indent the standalone highlight as if it were part of the list.
    if(prevList&&/^==[^=\n]+==\s*$/.test(trimmed)){
      emit('');emit(trimmed,line.indexOf(trimmed));emit('');prevList=false;continue;
    }
    const normal=/^\S/.test(line)&&!list;
    if(prevList&&normal&&!/^ {0,3}(?:#\s|>|---\s*$)/.test(line))emit('');
    emit(line);
    if(trimmed)prevList=list;
  }
  if(lineMap){lineMap.length=mapped.length;for(let i=0;i<mapped.length;i++)lineMap[i]=mapped[i];}
  return out.join('\n');
}
// Keep original textarea positions through tag removal and inserted layout lines.
function prepareSource(raw,showTags){
  let src=raw, map=Array.from({length:raw.length+1},(_,i)=>i);
  function replaceTracked(regex,replacement){
    let next='', positions=[], start=0;
    for(const m of src.matchAll(regex)){
      next+=src.slice(start,m.index)+replacement;
      for(let j=start;j<m.index;j++)positions.push(map[j]);
      for(let j=0;j<replacement.length;j++)positions.push(map[m.index]);
      start=m.index+m[0].length;
    }
    next+=src.slice(start);for(let j=start;j<map.length;j++)positions.push(map[j]);src=next;map=positions;
  }
  replaceTracked(/^\uFEFF/g,'');replaceTracked(/\r\n?|[\u2028\u2029]/g,'\n');replaceTracked(/\u00a0/g,' ');
  if(!showTags)replaceTracked(/^\s*#(?!#|\s)[^\n]+(?:\n|$)/gm,'');
  const lineMap=[map[0]??0];
  for(let i=0;i<src.length;i++)if(src[i]==='\n')lineMap.push(map[i+1]??raw.length);
  const normalized=normalizeBearLines(preserveExtraBlankLines(src,lineMap),lineMap);
  const starts=[0];for(let i=0;i<normalized.length;i++)if(normalized[i]==='\n')starts.push(i+1);
  function originalPosition(offset){
    let lo=0,hi=starts.length;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(starts[mid]<=offset)lo=mid;else hi=mid;}
    return lineMap[lo]??raw.length;
  }
  return {src,normalized,originalPosition};
}
function sourceBlocks(prepared){
  const {normalized,originalPosition}=prepared,tokens=marked.lexer(normalized);
  let cursor=0;
  return tokens.map(token=>{
    let start=normalized.indexOf(token.raw,cursor);
    if(start<0)start=cursor;
    cursor=start+token.raw.length;
    const block={token,pos:originalPosition(start),children:[]};
    if(token.type==='list'){
      let at=0;
      for(const item of token.items){
        let found=token.raw.indexOf(item.raw,at);
        if(found<0)found=at;
        block.children.push(originalPosition(start+found));
        at=found+item.raw.length;
      }
    }else if(token.type==='blockquote'){
      const header=/^\[!([a-z]+)\][ \t]*([^\n]*)(?:\n|$)/i.exec(token.text||'');
      if(header&&Object.hasOwn(calloutLabels,header[1].toLowerCase())){
        const text=token.text.slice(header[0].length),quotedStarts=[0];
        for(let i=0;i<token.raw.length;i++)if(token.raw[i]==='\n')quotedStarts.push(i+1);
        let at=0;
        for(const child of marked.lexer(text)){
          let found=text.indexOf(child.raw,at);if(found<0)found=at;
          at=found+child.raw.length;
          if(child.type==='space'||child.type==='def')continue;
          const line=1+text.slice(0,found).split('\n').length-1;
          block.children.push(originalPosition(start+(quotedStarts[line]??0)));
        }
      }
    }else if(token.type==='table'){
      const lines=token.raw.split('\n');let at=0;
      for(let i=0;i<lines.length;i++){
        if(i===0||i>=2&&lines[i].trim())block.children.push(originalPosition(start+at));
        at+=lines[i].length+1;
      }
    }
    return block;
  });
}
function renderWithSource(prepared){
  const template=document.createElement('template');
  for(const block of sourceBlocks(prepared)){
    const piece=document.createElement('template');
    piece.innerHTML=marked.parser([block.token]);
    for(const el of piece.content.children){
      el.dataset.sourcePos=block.pos;
      if(block.token.type==='list'){
        Array.from(el.children).forEach((li,i)=>{if(block.children[i]!==undefined)li.dataset.sourcePos=block.children[i]});
      }else if(el.classList.contains('callout')){
        const content=el.querySelector('.callout-body');
        Array.from(content.children).forEach((child,i)=>{if(block.children[i]!==undefined)child.dataset.sourcePos=block.children[i]});
      }else if(block.token.type==='table'){
        Array.from(el.querySelectorAll('tr')).forEach((row,i)=>{if(block.children[i]!==undefined)row.dataset.sourcePos=block.children[i]});
      }
    }
    template.content.append(piece.content);
  }
  // An image on its own line next to a prose paragraph becomes a compact side-by-side block.
  // This keeps images and their companion text together during pagination.
  const children=Array.from(template.content.children);
  for(const node of children){
    if(!node.isConnected && !node.parentNode)continue;
    if(node.tagName!=='P')continue;
    const pic=node.querySelector(':scope > .studio-image[data-side]');
    if(!pic || (node.textContent||'').replace(/\s+/g,' ').trim()!==(pic.textContent||'').replace(/\s+/g,' ').trim())continue;
    // Pair with the next paragraph when inserted before text. If the image was
    // inserted after an explanation (often immediately before a heading), pair
    // with the preceding paragraph instead. Neither requires editing HTML.
    // Markdown blank lines are represented as .manual-space elements. Skip those
    // while seeking adjacent prose, but never cross headings, callouts or other blocks.
    const adjacentProse=direction=>{
      let el=direction==='previous'?node.previousElementSibling:node.nextElementSibling;
      while(el && el.classList.contains('manual-space'))
        el=direction==='previous'?el.previousElementSibling:el.nextElementSibling;
      return el && el.tagName==='P' && !el.querySelector('.studio-image') && !!el.textContent.trim()?el:null;
    };
    const previous=adjacentProse('previous'),next=adjacentProse('next');
    const companion=previous||next;
    if(!companion)continue;
    const layout=document.createElement('div');
    const side=pic.dataset.side, width=Math.max(20,Math.min(65,parseInt(pic.dataset.width)||40));
    layout.className='image-text-layout image-on-'+side;
    layout.style.setProperty('--side-size',width+'%');
    layout.dataset.sourcePos=companion.dataset.sourcePos||node.dataset.sourcePos;
    const prose=document.createElement('div');prose.className='image-text-copy';
    if(companion===previous)companion.before(layout);else node.before(layout);
    layout.append(pic);prose.append(companion);layout.append(prose);node.remove();
  }
  return template.innerHTML;
}
function scrollEditorTo(pos){
  document.getElementById('editorSectionRC').open=true;
  const editor=$('source'),style=getComputedStyle(editor);
  // Mirror the textarea's wrapping and font to locate the caret even in long notes.
  const mirror=document.createElement('div');
  Object.assign(mirror.style,{position:'fixed',left:'-10000px',top:'0',visibility:'hidden',width:editor.clientWidth+'px',boxSizing:'border-box',whiteSpace:'pre-wrap',overflowWrap:'break-word',wordBreak:style.wordBreak,tabSize:style.tabSize,font:style.font,lineHeight:style.lineHeight,letterSpacing:style.letterSpacing,padding:style.padding,border:'0'});
  mirror.append(document.createTextNode(editor.value.slice(0,pos)));
  const marker=document.createElement('span');marker.textContent='\u200b';mirror.append(marker);
  document.body.append(mirror);
  const y=marker.offsetTop;mirror.remove();
  editor.focus({preventScroll:true});
  editor.setSelectionRange(pos,pos);
  editor.scrollTop=Math.max(0,y-editor.clientHeight*.35);
  const rect=editor.getBoundingClientRect();
  if(rect.top<0||rect.bottom>window.innerHeight)editor.scrollIntoView({block:'nearest'});
  $('jumpStatus').textContent='Jumped to Markdown line '+(editor.value.slice(0,pos).split('\n').length)+'.';
}
function jumpFromPreview(event){
  if($('syncMode').value==='off'||event.target.closest?.('a'))return;
  if(document.body.dataset.workspace==='preview')setWorkspace41('split');
  if(window.getSelection()?.toString())return;
  const el=event.target.closest?.('[data-source-pos]');
  if(!el||!$('preview').contains(el))return;
  $('preview').querySelectorAll('.source-selected').forEach(n=>n.classList.remove('source-selected'));
  el.classList.add('source-selected');
  scrollEditorTo(Number(el.dataset.sourcePos));
}
let renderedHTML='', paginationTimer=0;
// Read numbered headings only from real top-level rendered content.
function sectionFromHeading(title){
  title=title.trim();
  const named=title.match(/^(?:(.+?)\s*[,;:–—-]\s*)?(Lesson|Section|Chapter)\s+(\d+(?:\.\d+)*[A-Za-z]?)(?=\s|[:.,–—-]|$)/i);
  if(named){
    const kind=named[2][0].toUpperCase()+named[2].slice(1).toLowerCase();
    return {course:(named[1]||'').trim(),section:kind+' '+named[3].toUpperCase(),title};
  }
  const numbered=title.match(/^(?:(.+?)\s*[,;:–—-]\s*)?(\d{1,3}\.\d{1,3}(?:\.\d{1,3})?[A-Za-z]?)(?=\s|[:–—-]|$)/);
  if(numbered)return {course:(numbered[1]||'').trim(),section:numbered[2],title};
  return null;
}
function updateRunningFooters(pages,staticLeft){
  if(!$('footerRunning').checked)return;
  const prefix=$('footerLeft').value.trim(),auto=$('footerAuto').checked;
  let current=null, course='';
  // This pass happens AFTER page fitting, so it never changes body pagination.
  // If two lesson headings appear on a page, the most recent one wins.
  for(const sheet of pages){
    for(const child of sheet.querySelector('.sheet-body').children){
      if(!child.matches('h1,h2'))continue;
      const next=sectionFromHeading(child.textContent);
      if(next){
        if(next.course)course=next.course;
        current=next;
      }else if(!current&&!course&&child.matches('h1')){
        course=child.textContent.trim();
      }
    }
    const footer=sheet.querySelector('.footer-section');
    const base=prefix||(auto?course:'');
    // No recognized section yet: retain original static footer without guessing.
    footer.textContent=current?[base,current.section].filter(Boolean).join(' · '):(prefix||(auto?course||staticLeft:''));
    footer.title=current?.title||footer.textContent;
  }
}
// Build the contents from the headings' actual sheet positions, after the notes fit.
// The generated sheets are not inserted into Markdown and do not reflow any notes.
function collectContents(pages,depth){
  const candidates=[];
  pages.forEach((sheet,pageIndex)=>{
    for(const heading of sheet.querySelector('.sheet-body').children){
      if(!heading.matches('h1,h2'))continue;
      const text=heading.textContent.trim();
      if(!text)continue;
      const numbered=sectionFromHeading(text);
      candidates.push({heading,pageIndex,text,numbered,level:heading.matches('h1')?1:2});
    }
  });
  const hasNumbered=candidates.some(e=>e.numbered);
  const h1Count=candidates.filter(e=>e.level===1).length;
  const hasH2=candidates.some(e=>e.level===2);
  return candidates.filter(e=>{
    if(depth==='subsections')return true;
    if(hasNumbered)return !!e.numbered;
    return h1Count>1||!hasH2?e.level===1:e.level===2;
  }).map((entry,index)=>{
    const {numbered,text}=entry;
    // Avoid repeating the course name on every line; preserve the exact lesson ID and title.
    const label=numbered?.course?text.slice(numbered.course.length).replace(/^[\s,;:–—-]+/,''):text;
    return {...entry,label,subsection:depth==='subsections'&&entry.level===2&&!numbered,id:'studio-toc-target-'+(index+1)};
  });
}
function insertContents(preview,pages){
  if(!$('tocEnabled').checked||!pages.length)return;
  const entries=collectContents(pages,$('tocDepth').value);
  if(!entries.length)return;
  const firstPage=pages[0],tocPages=[];
  let tocBody,rows=0;
  function openContentsPage(){
    const sheet=document.createElement('article');sheet.className='paper sheet toc-sheet';
    tocBody=document.createElement('div');tocBody.className='sheet-body';
    const title=document.createElement('h1');title.textContent=tocPages.length?'Table of Contents (continued)':'Table of Contents';
    if(!tocPages.length)title.id='studio-toc-home';
    const caption=document.createElement('p');caption.className='toc-caption';caption.textContent=tocPages.length?'CONTENTS · CONTINUED':'CONTENTS  ·  PAGE';
    tocBody.append(title,caption);
    const footer=firstPage.querySelector('.sheet-footer').cloneNode(true);
    footer.querySelector('.footer-section').textContent='Contents';
    footer.querySelector('.footer-section').title='Table of Contents';
    sheet.append(tocBody,footer);preview.insertBefore(sheet,firstPage);tocPages.push(sheet);rows=0;
  }
  openContentsPage();
  for(const entry of entries){
    entry.heading.id=entry.id;
    const row=document.createElement('a');row.className='toc-entry'+(entry.subsection?' toc-subsection':'');
    row.setAttribute('href','#'+entry.id);
    const text=document.createElement('span');text.className='toc-title';text.textContent=entry.label;
    const number=document.createElement('span');number.className='toc-number';number.textContent='0000';
    row.append(text,number);tocBody.append(row);
    if(rows&&tocBody.scrollHeight>tocBody.clientHeight){row.remove();openContentsPage();tocBody.append(row);}
    rows++;
    entry.number=number;entry.link=row;
  }
  // Offset by actual contents sheets, even when contents spans multiple pages.
  for(const entry of entries){
    const target=entry.pageIndex+tocPages.length+1;
    entry.number.textContent=String(target);
    entry.link.setAttribute('aria-label',entry.label+', page '+target);
  }
  // Links are separate from the footer grid and added after pagination.
  // A normal HTML fragment link works in the preview and is eligible for PDF export.
  if($('tocReturn').checked){
    for(const sheet of pages){
      const link=document.createElement('a');
      link.className='toc-return';
      link.setAttribute('href','#studio-toc-home');
      link.textContent='Go to Table of Contents';
      sheet.append(link);
    }
  }
  pages.unshift(...tocPages);
}
function paginate(){
  const preview=$('preview'), count=$('pagecount');
  preview.style.zoom='1';
  preview.classList.toggle('compact44',$('compact44').checked);
  preview.style.setProperty('--base-gap44',getComputedStyle(document.documentElement).getPropertyValue('--gap').trim()||'4pt');
  const template=document.createElement('template');template.innerHTML=renderedHTML;
  const queue=Array.from(template.content.children), pages=[];preview.replaceChildren();
  // Read the section from the document title, not equations or body text.
  const heading=template.content.querySelector('h1,h2');
  const title=heading?.textContent||'';
  const section=title.match(/(?:^|[^\w.])(\d{1,3}\.\d{1,3})(?![\d.])/u)?.[1]||'';
  const author=$('footerRight').value, leftFooter=$('footerLeft').value.trim()||($('footerAuto').checked?section:''), centerMode=$('footerCenter').value;
  let body, page, oversize=false;
  function newPage(){
    page=document.createElement('article');page.className='paper sheet';
    body=document.createElement('div');body.className='sheet-body';
    const footer=document.createElement('div');footer.className='sheet-footer';
    const pageNumber=pages.length+1;
    footer.hidden=!$('footerEnabled').checked;
    const center=centerMode==='page'||centerMode==='total'?String(pageNumber):centerMode==='custom'?$('footerCustom').value:'';
    for(const [className,value] of [['footer-section',leftFooter],['footer-page',center],['footer-author',author]]){
      const part=document.createElement('span');part.className=className;part.textContent=value;footer.append(part);
    }
    page.append(body,footer);preview.append(page);pages.push(page);
  }
  function fits(){return body.scrollHeight<=body.clientHeight && (!body.lastElementChild || body.lastElementChild.getBoundingClientRect().bottom<=body.getBoundingClientRect().bottom+0.25);}
  function sizeTrial(node){body.append(node);let ok=fits();node.remove();return ok;}
  function calloutShell(node,continued=false){
    const copy=node.cloneNode(false),title=node.querySelector('.callout-title').cloneNode(true);
    if(continued){title.append(document.createTextNode(' (continued)'));}
    const content=document.createElement('div');content.className='callout-body';
    copy.append(title,content);return copy;
  }
  function calloutContent(node){return node.querySelector('.callout-body');}
  function calloutGroups(node){
    const children=Array.from(calloutContent(node).children),groups=[];
    for(let i=0;i<children.length;i++){
      const first=children[i],group=[first];
      // Keep step labels and their first equation or explanation together.
      if((first.matches('h1,h2,h3,h4,h5,h6')||first.matches('p')&&first.textContent.trim().endsWith(':'))&&i+1<children.length&&!children[i+1].classList.contains('manual-break'))group.push(children[++i]);
      groups.push(group);
    }
    return groups;
  }
  function fitsFresh(node){
    if(!body.children.length)return sizeTrial(node.cloneNode(true));
    const previousBody=body,previousPage=page;
    newPage();const ok=sizeTrial(node.cloneNode(true));page.remove();pages.pop();
    body=previousBody;page=previousPage;return ok;
  }
  function addCallout(node){
    const hasBreak=!!node.querySelector('.manual-break');
    // Short boxes remain intact; only genuinely long boxes or explicit breaks split.
    if(!hasBreak&&fitsFresh(node)){
      if(body.children.length)newPage();body.append(node);return;
    }
    const groups=calloutGroups(node);
    let part=null,content=null,started=false;
    function openPart(){
      part=calloutShell(node,started);content=calloutContent(part);body.append(part);
    }
    function discardEmpty(){
      if(part&&!content.children.length){part.remove();part=null;content=null;}
    }
    function place(group){
      if(page.classList.contains('overflow-page')&&body.children.length){newPage();part=null;content=null;}
      if(!part)openPart();
      content.append(...group);
      if(fits()){started=true;return;}
      group.forEach(child=>child.remove());discardEmpty();
      // Move the entire step to the next page rather than leave its label orphaned.
      if(body.children.length){newPage();part=null;content=null;}
      if(!part)openPart();
      content.append(...group);
      if(fits()){started=true;return;}
      // An unusually long step can split between its blocks, never within a formula.
      if(group.length>1){
        group.forEach(child=>child.remove());discardEmpty();
        for(const child of group)place([child]);
      }else{
        started=true;markOverflow();part=null;content=null;
      }
    }
    for(const group of groups){
      if(group[0].classList.contains('manual-break')){
        discardEmpty();if(body.children.length)newPage();part=null;content=null;continue;
      }
      if(page.classList.contains('overflow-page')&&body.children.length){newPage();part=null;content=null;}
      place(group);
    }
    discardEmpty();
  }
  function firstPiece(node){
    if(node.matches('.callout')){
      const copy=calloutShell(node);const first=calloutGroups(node)[0]||[];
      calloutContent(copy).append(...first.map(child=>child.cloneNode(true)));return copy;
    }
    if(node.matches('ul,ol')&&node.children.length){const copy=node.cloneNode(false);copy.append(node.firstElementChild.cloneNode(true));return copy;}
    if(node.matches('table')&&node.tBodies[0]?.rows.length){
      const copy=tableShell(node);copy.tBodies[0].append(node.tBodies[0].rows[0].cloneNode(true));return copy;
    }
    return node.cloneNode(true);
  }
  function tableShell(node){
    const copy=node.cloneNode(false);if(node.caption)copy.append(node.caption.cloneNode(true));
    if(node.tHead)copy.append(node.tHead.cloneNode(true));
    copy.append(document.createElement('tbody'));return copy;
  }
  function markOverflow(){page.classList.add('overflow-page');oversize=true;}
  function addList(node){
    let part=null;let ordered=node.tagName==='OL',start=Number(node.getAttribute('start')||1);
    const items=Array.from(node.children);
    function makePart(index){
      part=node.cloneNode(false);if(ordered)part.setAttribute('start',start+index);body.append(part);
    }
    for(let i=0;i<items.length;i++){
      if(!part)makePart(i);
      const li=items[i];part.append(li);
      if(!fits()){
        li.remove();
        if(!part.children.length)part.remove();
        if(body.children.length){newPage();makePart(i);}
        else if(!part.parentNode)makePart(i);
        part.append(li);
        if(!fits()){markOverflow();if(i<items.length-1){newPage();part=null;}}
      }
    }
  }
  function addTable(node){
    let part=null;
    const rows=Array.from(node.tBodies).flatMap(t=>Array.from(t.rows));
    if(!rows.length){body.append(node);if(!fits())markOverflow();return;}
    function makePart(){part=tableShell(node);body.append(part);}
    for(let i=0;i<rows.length;i++){
      if(!part)makePart();
      const row=rows[i];part.tBodies[0].append(row);
      if(!fits()){
        row.remove();
        if(!part.tBodies[0].rows.length)part.remove();
        if(body.children.length){newPage();makePart();}
        else if(!part.parentNode)makePart();
        part.tBodies[0].append(row);
        if(!fits()){markOverflow();if(i<rows.length-1){newPage();part=null;}}
      }
    }
  }
  newPage();
  for(let i=0;i<queue.length;i++){
    let node=queue[i];
    if(node.classList.contains('manual-break')){if(body.children.length){page.dataset.break44='manual';newPage();}continue;}
    if(page.classList.contains('overflow-page')&&body.children.length)newPage();
    // Reserve room for the first element after a heading (or stacked headings).
    if($('sectionBreak44').checked&&node.matches('h1')&&body.children.length){page.dataset.break44='section';newPage();}
    if(node.matches('h1,h2,h3,h4,h5,h6')&&body.children.length){
      const trial=document.createElement('div');trial.style.display='flow-root';
      trial.append(node.cloneNode(true));
      let j=i+1;while(j<queue.length&&queue[j].matches('h1,h2,h3,h4,h5,h6'))trial.append(queue[j++].cloneNode(true));
      if(j<queue.length&&!queue[j].classList.contains('manual-break')){
        const next=queue[j];
        // Only reserve a complete short block if it can fit with the heading on a fresh page.
        if($('keepNext44').checked&&next.matches('table,.callout')&&!next.querySelector('.manual-break')){
          trial.append(next.cloneNode(true));
          if(!fitsFresh(trial)){trial.lastElementChild.remove();trial.append(firstPiece(next));}
        }else trial.append(firstPiece(next));
      }
      if(!sizeTrial(trial))newPage();
    }
    if(node.matches('.callout')&&node.querySelector('.manual-break')){addCallout(node);continue;}
    if(sizeTrial(node.cloneNode(true))){body.append(node);if(!fits()){node.remove();if(body.children.length)newPage();body.append(node);if(!fits())markOverflow();}continue;}
    if(node.matches('.callout')){addCallout(node);continue;}
    if(node.matches('ul,ol')){addList(node);continue;}
    if(node.matches('table')){if($('keepTable44').checked&&fitsFresh(node)){if(body.children.length)newPage();body.append(node);}else addTable(node);continue;}
    if(body.children.length)newPage();
    body.append(node);
    if(!fits())markOverflow();
  }
  if(pages.length>1&&!body.children.length){page.remove();pages.pop();}
  updateRunningFooters(pages,leftFooter);
  insertContents(preview,pages);
  if(centerMode==='page'||centerMode==='total')pages.forEach((p,i)=>p.querySelector('.footer-page').textContent=centerMode==='total'?(i+1)+' / '+pages.length:String(i+1));
  decoratePages41(pages);
  // Final geometry check at unscaled size. Never clip or discard source content.
  for(const sheet of pages){const b=sheet.querySelector('.sheet-body');if(!b||sheet.classList.contains('overflow-page'))continue;if(b.scrollHeight>b.clientHeight+1||b.lastElementChild?.getBoundingClientRect().bottom>b.getBoundingClientRect().bottom+0.25){sheet.classList.add('overflow-page');oversize=true;}}
  applyZoom41();
  if(typeof queueDiagnostics44==='function')queueDiagnostics44();
  const label=pages.length===1?'1 page':pages.length+' pages';
  count.textContent='PRINT PREVIEW · '+label+(oversize?' · Long block may continue onto an additional printed page.':' · page breaks shown');
  // Image dimensions can become available after the first layout pass.
  // Recalculate page breaks once those images finish loading.
  for(const img of preview.querySelectorAll('.studio-image img')){
    if(!img.complete)img.addEventListener('load',schedulePagination,{once:true});
  }
}
function schedulePagination(){clearTimeout(paginationTimer);paginationTimer=setTimeout(paginate,80);}
var typingTimer46;
function queueRender46(){clearTimeout(typingTimer46);$('status').textContent='Updating preview…';typingTimer46=setTimeout(render,240);}
var renderedSourceRC;
function render(){renderedSourceRC=$('source').value;clearTimeout(typingTimer46);typingTimer46=null;errors=0;const prepared=prepareSource($('source').value,$('tags').checked),src=prepared.src;renderedHTML=renderWithSource(prepared);paginate();if(document.getElementById("refresh422")&&!document.getElementById("refresh422").hidden)setPending422(false);$('jumpStatus').textContent=$('syncMode').value==='visual'?'Visual Edit: click a preview block or heading to edit or delete.':$('syncMode').value==='off'?'Navigation synchronization is off.':'Click either pane to locate matching content.';$('status').textContent=src.trim()?(errors?errors+' unsupported equation(s) highlighted; review before printing.':'Ready · '+src.trim().split(/\s+/).length+' words'):'Load or paste Markdown to begin.';document.title=($('preview').querySelector('.sheet:not(.toc-sheet) h1')?.textContent||'Untitled')+' · JellyForge Studio'}
const styles={academic:['Georgia,serif','"Avenir Next","Segoe UI",Arial,sans-serif'],minimal:['"Avenir Next","Segoe UI",Arial,sans-serif','"Avenir Next","Segoe UI",Arial,sans-serif'],classic:['Georgia,serif','Georgia,serif'],engineering:['Arial,sans-serif','Arial,sans-serif']};
const fontStacks411={georgia:"Georgia,serif",times:"Times New Roman,serif",palatino:"Palatino Linotype,Palatino,serif",cambria:"Cambria,Georgia,serif",arial:"Arial,sans-serif",verdana:"Verdana,sans-serif",tahoma:"Tahoma,sans-serif",segoe:"Segoe UI,sans-serif",calibri:"Calibri,Arial,sans-serif",system:"system-ui,sans-serif",mono:"ui-monospace,monospace"};
function settings(){let [w,h]=$('paper').value.split(',').map(Number), [body,head]=styles[$('style').value];body=fontStacks411[$('bodyFont').value]||body;head=fontStacks411[$('headingFont').value]||head;let v=id=>$(id).value===''?Number($(id).defaultValue):Number($(id).value),r=document.documentElement.style;for(const [k,val] of Object.entries({'paper-width':w+'mm','paper-height':h+'mm',inner:v('left')+'mm',outer:v('right')+'mm',top:v('top')+'mm',bottom:v('bottom')+'mm',body,head,'title-size':v('titleSize')+'pt',size:v('size')+'pt',lh:v('leading'),gap:v('gap')+'pt'}))r.setProperty('--'+k,val);$('pagesize').textContent='@page {size:'+w+'mm '+h+'mm; margin:0;}';schedulePagination();}
const footerDefaults={footerEnabled:true,footerLeft:'',footerRunning:true,footerAuto:true,footerCenter:'page',footerCustom:'',footerRight:'',footerSize:'9'};
function setFooterValues(values){for(const [id,def] of Object.entries(footerDefaults)){const el=$(id),v=values[id]??def;if(el.type==='checkbox')el.checked=v===true;else el.value=v;}}
function updateFooter(save=true){
 const enabled=$('footerEnabled').checked;
 for(const id of Object.keys(footerDefaults))if(id!=='footerEnabled')$(id).disabled=!enabled;
 $('footerLeft').disabled=!enabled;
 $('footerCustomLabel').hidden=$('footerCenter').value!=='custom';
 $('footerCustomLabel').style.display=$('footerCustomLabel').hidden?'none':'';
 const size=Math.max(6,Math.min(12,Number($('footerSize').value)||9));
 document.documentElement.style.setProperty('--footer-size',size+'pt');
 if(save){try{localStorage.setItem('markdown-b5-footer-v1',JSON.stringify(Object.fromEntries(Object.keys(footerDefaults).map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))));}catch(e){}}
 schedulePagination();
}
function initFooter(){let saved={};try{saved=JSON.parse(localStorage.getItem('markdown-b5-footer-v1')||'{}')||{};}catch(e){}setFooterValues(saved);for(const id of Object.keys(footerDefaults))$(id).addEventListener('input',()=>updateFooter());$('footerReset').onclick=()=>{setFooterValues(footerDefaults);updateFooter();};updateFooter(false);}
function initContents(){
  let saved={};try{saved=JSON.parse(localStorage.getItem('markdown-b5-toc-v1')||'{}')||{};}catch(e){}
  $('tocEnabled').checked=saved.enabled!==false;
  $('tocReturn').checked=saved.returnLink!==false;
  $('tocDepth').value=saved.depth==='subsections'?'subsections':'lessons';
  function update(save=true){
    $('tocDepth').disabled=!$('tocEnabled').checked;
    $('tocReturn').disabled=!$('tocEnabled').checked;
    if(save){try{localStorage.setItem('markdown-b5-toc-v1',JSON.stringify({enabled:$('tocEnabled').checked,depth:$('tocDepth').value,returnLink:$('tocReturn').checked}));}catch(e){}}
    schedulePagination();
  }
  $('tocEnabled').addEventListener('input',()=>update());$('tocDepth').addEventListener('input',()=>update());$('tocReturn').addEventListener('input',()=>update());update(false);
}
function insertLayout(kind){
  const editor=$('source'),text=editor.value,pos=editor.selectionStart??text.length;
  const at=pos===text.length?pos:text.lastIndexOf('\n',Math.max(-1,pos-1))+1;
  const line=text.slice(at).split('\n')[0];
  if(/^ {0,3}>/.test(line)&&!/^ {0,3}>[ \t]*\[!/.test(line)){
    const prior=text.slice(0,at).split('\n');if(prior[prior.length-1]==='')prior.pop();
    let inCallout=false;
    for(let i=prior.length-1;i>=0&&/^ {0,3}>/.test(prior[i]);i--){
      if(/^ {0,3}>[ \t]*\[!/.test(prior[i])){inCallout=true;break;}
    }
    if(inCallout){
      editor.setRangeText('> \n> {{'+kind+'}}\n> \n',at,at,'end');editor.focus();render();return;
    }
  }
  const prefix=at>0&&!text.slice(0,at).endsWith('\n\n')?(text[at-1]==='\n'?'\n':'\n\n'):'';
  const marker=prefix+'{{'+kind+'}}\n\n';
  editor.setRangeText(marker,at,at,'end');editor.focus();render();
}
// Named image library: stable short references, local IndexedDB persistence,
// and portable JSON project backups with all image assets embedded.
const imageStore=Object.create(null);
function validImage46(data){return typeof data==='string'&&/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(data)&&data.length<=30_000_000;}
function validRecord46(r){return r&&typeof r.id==='string'&&/^im[a-z0-9]+$/i.test(r.id)&&validImage46(r.data);}
let imageDb=null,selectedImageId=null;
function newImageId(){return 'im'+Date.now().toString(36)+Math.random().toString(36).slice(2,9);}
async function openImageDB(){
 return new Promise(resolve=>{
  try{
   const req=indexedDB.open('markdown-b5-image-library-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('images',{keyPath:'id'});
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>resolve(null);
  }catch(e){resolve(null);}
 });
}
async function storeImage(record){
 if(!validRecord46(record))return;
 imageStore[record.id]=record;
 if(imageDb){try{await new Promise(resolve=>{const tx=imageDb.transaction('images','readwrite');tx.objectStore('images').put(record);tx.oncomplete=resolve;tx.onerror=resolve;});}catch(e){}}
 refreshImageLibrary();render();
}
function refreshImageLibrary(){
 const wrap=$('imageLibraryList');wrap.replaceChildren();
 const records=Object.values(imageStore);
 if(!records.length){const note=document.createElement('p');note.className='note';note.textContent='No images yet. Upload a diagram to start.';wrap.append(note);}
 for(const rec of records){
  const btn=document.createElement('button');btn.className='library-entry'+(rec.id===selectedImageId?' selected':'');btn.type='button';
  const thumb=document.createElement('img');thumb.src=rec.data;thumb.alt='';
  const name=document.createElement('span');name.textContent=rec.name;
  btn.append(thumb,name);btn.onclick=()=>chooseImage(rec.id);wrap.append(btn);
 }
 $('imageDetails').hidden=!selectedImageId || !imageStore[selectedImageId];
}
function chooseImage(id){
 selectedImageId=id;const rec=imageStore[id];if(!rec)return;
 $('imgName').value=rec.name||'';$('imgDescription').value=rec.description||'';
 $('imgAlign').value=rec.align||'center';$('imgWidth').value=rec.width||45;
 refreshImageLibrary();
}
async function imageToDataURL(file){
 if(!file||!/^image\/(?:png|jpeg|webp|gif)$/.test(file.type))throw Error('Choose a PNG, JPG, WebP or GIF image.');
 if(file.size>20*1024*1024)throw Error('Image is too large (20 MB maximum).');
 const bitmap=await createImageBitmap(file);
 const max=1100,scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height));
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
 if(typeof bitmap.close==='function')bitmap.close();
 return canvas.toDataURL('image/jpeg',0.87);
}
async function addImageFile(file){
 try{
  const data=await imageToDataURL(file);
  const name=(file.name||'Pasted diagram').replace(/\.[^.]+$/,'').trim()||'Diagram';
  const rec={id:newImageId(),name,description:'',align:'center',width:45,data};
  await storeImage(rec);chooseImage(rec.id);
  $('status').textContent='Image added to your library. Set its name, description, position, and width, then Insert into notes.';
 }catch(e){alert('Could not add image: '+(e?.message||e));}
}
function insertAtCursor(markdown){const editor=$('source');editor.setRangeText('\n\n'+markdown+'\n\n',editor.selectionStart,editor.selectionEnd,'end');editor.focus();render();}
$('insertImage').onclick=()=>$('imageFile').click();
$('imageFile').onchange=async()=>{const f=$('imageFile').files[0];if(f)await addImageFile(f);$('imageFile').value='';};
$('source').addEventListener('paste',async e=>{
 const file=Array.from(e.clipboardData?.items||[]).find(item=>item.type.startsWith('image/'))?.getAsFile();
 if(file){e.preventDefault();await addImageFile(file);}
});
$('saveImageDetails').onclick=async()=>{
 const rec=imageStore[selectedImageId];if(!rec)return;
 rec.name=($('imgName').value||'Diagram').trim().slice(0,120);
 rec.description=$('imgDescription').value.trim().slice(0,500);
 rec.align=$('imgAlign').value;rec.width=Math.max(20,Math.min(100,Number($('imgWidth').value)||45));
 await storeImage(rec);chooseImage(rec.id);render();
 $('status').textContent='Saved. All uses of this image now follow its library width, alignment and caption.';
};
$('placeImage').onclick=async()=>{
 await $('saveImageDetails').onclick();const rec=imageStore[selectedImageId];if(!rec)return;
 const label=rec.name.replace(/[\[\]\\\n\r|]/g,' ').trim()||'Diagram';
 insertAtCursor('!['+label+'](studio://image/'+rec.id+')');
 $('status').textContent='Inserted short image reference. For left/right placement, put a paragraph immediately before or after the image.';
};
function downloadText(name,content,type){
 const blob=new Blob([content],{type}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function documentTitle(){return ($('source').value.match(/^# (.+)$/m)?.[1]||'Math notes').replace(/[^a-z0-9_. -]/gi,'').trim().replace(/\s+/g,'_').slice(0,70)||'Math_notes';}
$('saveMarkdown').onclick=()=>downloadText(documentTitle()+'.md',$('source').value,'text/markdown;charset=utf-8');
const projectSettingIds=['paper','style','bodyFont','headingFont','titleSize','size','leading','left','right','top','bottom','gap','tags',...Object.keys(footerDefaults),'tocEnabled','tocReturn','tocDepth','headerEnabled','headerLeft','headerCenter','headerRight','headerLeftText','headerCenterText','headerRightText','headerSize','metaTitle','metaAuthor','footSlotLeft','footSlotCenter','footSlotRight','footSlotLeftText','footSlotCenterText','footSlotRightText','inkSaver','compact44','keepTable44','keepNext44','sectionBreak44','gapLimit44','showIntent44'];
function projectSettings(){return Object.fromEntries(projectSettingIds.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]));}
$('exportProject').onclick=()=>{const project={type:'markdown-print-studio-project',version:2,markdown:$('source').value,images:Object.values(imageStore).filter(r=>$('source').value.includes('studio://image/'+r.id)),settings:projectSettings()};downloadText(documentTitle()+'.studio.json',JSON.stringify(project),'application/json;charset=utf-8');$('status').textContent='Project saved with notes, referenced images and layout settings.';};
function applyProjectSettings(values){if(!values||typeof values!=='object')return;for(const id of projectSettingIds){if(!Object.hasOwn(values,id))continue;const el=$(id),v=values[id];if(el.type==='checkbox'){if(typeof v==='boolean')el.checked=v;}else if(el.tagName==='SELECT'){if(Array.from(el.options).some(o=>o.value===v))el.value=v;}else if(el.type==='number'){const n=Number(v);if(Number.isFinite(n)&&n>=Number(el.min)&&n<=Number(el.max))el.value=n;}else if(typeof v==='string')el.value=v;}settings();updateFooter();$('tocEnabled').dispatchEvent(new Event('input'));if(typeof updateDesign==='function')updateDesign();}
async function openStudioFile(file){if(!file)return;try{const text=await file.text();let project=null;const isJSON=/\.json$/i.test(file.name)||/^\s*\{\s*"type"\s*:\s*"markdown-print-studio-project"/.test(text);if(isJSON){project=JSON.parse(text);if(project.type!=='markdown-print-studio-project'||typeof project.markdown!=='string'||!Array.isArray(project.images)||![1,2].includes(project.version))throw Error('Not a compatible Studio project.');}else if(!/\.(md|markdown|txt)$/i.test(file.name))throw Error('This version supports Markdown, text and Studio projects.');if($('source').value.trim()&&!confirm('Replace the current document? Save a project first if you need a backup.'))return;if(project){for(const item of project.images){if(!/^im[a-z0-9]+$/i.test(item.id||'')||!/^data:image\/(png|jpeg|webp|gif);base64,/i.test(item.data||''))continue;await storeImage(item);} $('source').value=project.markdown;applyProjectSettings(project.settings);}else $('source').value=text;selectedImageId=null;refreshImageLibrary();render();$('docLabel').textContent=file.name;$('status').textContent=project?'Project opened.':'Document imported.';}catch(e){$('status').textContent='Could not open file: '+e.message;}finally{$('file').value='';}}
$('migrateImages').onclick=async()=>{
 let content=$('source').value,count=0;
 const pattern=/!\[([^\]]*)\]\((data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+)\)/gi;
 const matches=Array.from(content.matchAll(pattern));
 for(const match of matches){
  const label=match[1].split('|')[0].trim(),widthMatch=/\|(\d{1,3})%/.exec(match[1]);
  const rec={id:newImageId(),name:label||'Diagram',description:'',align:'center',width:widthMatch?Math.min(100,Math.max(20,Number(widthMatch[1]))):45,data:match[2]};
  await storeImage(rec);
  content=content.replace(match[0],'!['+rec.name+'|'+rec.width+'%|center](studio://image/'+rec.id+')');count++;
 }
 $('source').value=content;render();
 $('status').textContent=count?count+' embedded image(s) moved to the library. Export a Studio project to back them up.':'No embedded Base64 images found in the Markdown.';
};
async function initImages(){
 imageDb=await openImageDB();
 if(imageDb){try{
  await new Promise(resolve=>{const tx=imageDb.transaction('images','readonly');const req=tx.objectStore('images').getAll();req.onsuccess=()=>{for(const rec of req.result)if(validRecord46(rec))imageStore[rec.id]=rec;resolve();};req.onerror=resolve;});
 }catch(e){}}
 refreshImageLibrary();render();
}
initImages();
$('insertSpace').onclick=()=>insertLayout('space');
$('insertBreak').onclick=()=>insertLayout('pagebreak');
$('preview').addEventListener('click',jumpFromPreview);$('source').addEventListener('input',queueRender46);$('sample').onclick=()=>{if(!$('source').value.trim()||confirm('Replace current notes with the sample?')){$('source').value=SAMPLE;$('docLabel').textContent='Sample document';render()}};$('clear').onclick=()=>{if($('source').value.trim()&&!confirm('Clear the current document? Save a project first if needed.'))return;$('source').value='';$('file').value='';$('docLabel').textContent='Untitled document';render()};$('file').onchange=()=>openStudioFile($('file').files[0]);for(const id of ['paper','style','bodyFont','headingFont','titleSize','size','leading','left','right','top','bottom','gap'])$(id).addEventListener('input',settings);$('tags').onchange=render;$('print').onclick=async()=>{if(!$('source').value.trim())return;if(errors&&!confirm('Some equations did not render. Print anyway?'))return;await document.fonts.ready;await Promise.all(Array.from($('preview').querySelectorAll('.studio-image img')).map(img=>img.decode().catch(()=>{})));paginate();window.print()};initFooter();initContents();$('source').value='';settings();render();document.fonts.ready.then(paginate);window.addEventListener('resize',schedulePagination);

const dz=$('dropzone');dz.onclick=()=>$('file').click();for(const ev of ['dragenter','dragover'])dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('dragging')});for(const ev of ['dragleave','drop'])dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('dragging')});dz.addEventListener('drop',e=>openStudioFile(e.dataTransfer.files[0]));
const guideItems=[
 ['Heading','Organize the document; headings can appear in the contents.','# Document title\n\n## Section title\n\n### Subsection'],
 ['Bold and italic','Emphasize a term.','**Bold text** and *italic text*'],
 ['Lists','Use bullets or numbered steps.','- First item\n- Second item\n\n1. First step\n2. Second step'],
 ['Table','Colons control alignment.','| Concept | Value |\n|:---|:---:|\n| Example | 42 |'],
 ['Inline math','Use single dollar signs.','$x^2+y^2=r^2$'],
 ['Display math','Use double dollar signs on separate lines.','$$\n'+String.raw`\frac{a}{b}+\sqrt{x}`+'\n$$'],
 ['Matrix','Use bmatrix and separate rows with double backslashes.','$$\n'+String.raw`A=\begin{bmatrix}1&2\\3&4\end{bmatrix}`+'\n$$'],
 ['Aligned equations','Align equal signs using an array.','$$\n'+String.raw`\begin{array}{rcl}x&=&2+3\\&=&5\end{array}`+'\n$$'],
 ['Code block','Fence code with three backticks.','```matlab\nA = [1 2; 3 4];\n```'],
 ['Example callout','Highlight a worked example.','> [!EXAMPLE] Worked example\n> Explain your solution here.'],
 ['Tip callout','Highlight a key idea.','> [!TIP] Key Idea\n> Remember this.'],
 ['Warning callout','Highlight a common mistake.','> [!WARNING] Common Mistake\n> Check your assumptions.'],
 ['Important callout','Highlight an essential question.','> [!IMPORTANT] Essential Question\n> What are we trying to understand?'],
 ['Image','Use the image library for local files. This syntax is for an embedded or permitted image reference.','![Image description](image.png)'],
 ['Link','Link to a resource.','[Resource](https://example.com)'],
 ['Blank line','Insert explicit vertical spacing.','{{space}}'],
 ['Page break','Start the next printed sheet.','{{pagebreak}}']];
function insertSnippet(t){const ed=$('source');const a=ed.selectionStart,b=ed.selectionEnd;ed.focus();ed.setSelectionRange(a,b);if(!document.execCommand('insertText',false,t)){ed.setRangeText(t,a,b,'end');render();}}
function wrapText(left,right,placeholder){const ed=$('source');insertSnippet(left+(ed.value.slice(ed.selectionStart,ed.selectionEnd)||placeholder)+right);}
const toolbar=[['H','Heading',()=>insertSnippet('\n## Heading\n')],['B','Bold',()=>wrapText('**','**','bold')],['I','Italic',()=>wrapText('*','*','italic')],['• List','Bullet list',()=>insertSnippet('\n- Item\n')],['1. List','Numbered list',()=>insertSnippet('\n1. Item\n')],['Table','Insert table',()=>insertSnippet('\n\n'+guideItems[3][2]+'\n\n')],['Σ Math','Insert display equation',()=>insertSnippet('\n\n'+guideItems[5][2]+'\n\n')],['Code','Code block',()=>insertSnippet('\n\n'+guideItems[8][2]+'\n\n')],['Image','Open image library',()=>{$('imageLibraryPanel').closest('details').open=true;$('imageFile').click()}],['↶','Undo',()=>{$('source').focus();document.execCommand('undo')}],['↷','Redo',()=>{$('source').focus();document.execCommand('redo')}]];
const groups=[['Text',0,5],['Insert',5,9],['History',9,11]];
const toolLabels=['Heading','B','I','• List','1. List','Table','Σ Math','Code','Image','↶ Undo','↷ Redo'];
for(const [name,first,last] of groups){const group=document.createElement('div');group.className='tool-group';group.dataset.group=name;group.setAttribute('role','group');group.setAttribute('aria-label',name);const heading=document.createElement('div');heading.className='tool-group-label';heading.textContent=name;group.append(heading);for(let i=first;i<last;i++){const [label,tip,action]=toolbar[i];const btn=document.createElement('button');btn.type='button';btn.textContent=toolLabels[i];btn.title=tip;btn.setAttribute('aria-label',tip);btn.onmousedown=e=>e.preventDefault();btn.onclick=action;group.append(btn);}$('toolbar').append(group);}
const guide=document.createElement('dialog');guide.setAttribute('aria-labelledby','guideTitle');guide.innerHTML='<div class="guide-head"><h2 id="guideTitle">Markdown reference</h2><button type="button" id="guideClose">Close</button></div><div class="guide-body"><p class="note">See the syntax beside the printed result. Insert any example at the editor cursor, then make it your own.</p></div>';document.body.append(guide);guide.querySelector('#guideClose').onclick=()=>guide.close();
function guidePreview(name,code,target){
 if(name==='Image'){target.innerHTML='<svg class="guide-demo-image" viewBox="0 0 240 100" role="img" aria-label="Example landscape illustration"><rect width="240" height="100" rx="4" fill="#edf0f5"/><circle cx="183" cy="24" r="12" fill="#e5c77f"/><path d="M0 100L65 30L118 100M83 100L151 46L240 100" fill="#a6b7c8"/><path d="M0 100L55 71L108 100" fill="#c3d4c4"/></svg><span class="guide-demo-caption">Image description</span>';return;}
 if(name==='Blank line'){target.innerHTML='<p>First paragraph</p><div class="guide-space-demo" aria-label="One blank line"></div><p>Next paragraph</p>';return;}
 if(name==='Page break'){target.innerHTML='<div class="guide-page-demo">End of page 1</div><div class="guide-break-label">Page break</div><div class="guide-page-demo">Start of page 2</div>';return;}
 const previousErrors=errors;try{target.innerHTML=marked.parse(prepareSource(code,true).normalized);}finally{errors=previousErrors;}
}
for(const [name,desc,code] of guideItems){const entry=document.createElement('div');entry.className='guide-entry';const h=document.createElement('h3');h.textContent=name;const p=document.createElement('p');p.textContent=desc;const pair=document.createElement('div');pair.className='guide-pair';const left=document.createElement('div');left.className='guide-col';const right=left.cloneNode();const caption=document.createElement('div');caption.className='guide-label';caption.textContent='Markdown syntax';const resultCaption=caption.cloneNode();resultCaption.textContent='Rendered result';const pre=document.createElement('pre');pre.className='guide-source';pre.textContent=code;const result=document.createElement('div');result.className='guide-render paper';guidePreview(name,code,result);left.append(caption,pre);right.append(resultCaption,result);pair.append(left,right);const btn=document.createElement('button');btn.type='button';btn.textContent='Insert example';btn.onclick=()=>{guide.close();insertSnippet('\n\n'+code+'\n\n')};entry.append(h,p,pair,btn);if(name==='Image'||name==='Blank line'||name==='Page break'||name==='Link'){const note=document.createElement('p');note.className='guide-note';note.textContent=name==='Image'?'Illustration only. Add your own image through the image library.':name==='Link'?'The current print renderer displays the link label as plain text.':name==='Blank line'?'Shading is illustrative; the printed space is blank.':'Illustration of two separate printed pages.';entry.append(note);}guide.querySelector('.guide-body').append(entry);}$('guideOpen').onclick=()=>guide.showModal();

// v4.1: design and navigation layer; existing page fitting remains unchanged.
function applyZoom41(){
 const preview=$('preview'),pane=preview.parentElement, mode=$('previewZoom').value;
 const sheet=preview.querySelector('.sheet');if(!sheet)return;
 const [w,h]=$('paper').value.split(',').map(Number);const px=96/25.4;
 let z=Number(mode)/100;if(mode==='fitWidth'||mode==='fitPage'){
  const available=Math.max(100,pane.clientWidth-24);z=available/(w*px);
  if(mode==='fitPage')z=Math.min(z,Math.max(140,window.innerHeight-(document.getElementById("studioTop")?.offsetHeight||120)-25)/(h*px));
 }
 preview.style.zoom=String(Math.max(.2,Math.min(2,z||1)));
}
function setWorkspace41(mode){
 if(mode==='editor')document.getElementById('editorSectionRC').open=true;
 document.body.dataset.workspace=mode;
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 applyZoom41();
}
function decoratePages41(pages){
 const docTitle=$('metaTitle').value.trim()||pages.find(p=>!p.classList.contains('toc-sheet'))?.querySelector('h1,h2')?.textContent.trim()||'Untitled';
 const author=$('metaAuthor').value.trim()||$('footerRight').value;
 const sides=['Left','Center','Right'];let section='',heading='';
 const fmt=(kind,text,i,toc)=>({none:'',title:docTitle,section:toc?'Contents':section,heading:toc?'Table of Contents':heading,author,date:new Date().toLocaleDateString(),page:String(i+1),total:(i+1)+' / '+pages.length,custom:text,contents:'Go to Table of Contents'}[kind]||'');
 const hasToc=pages.some(p=>p.classList.contains('toc-sheet'));
 const write=(el,kind,text,i,toc)=>{el.replaceChildren();if(kind==='contents'){if(hasToc&&!toc){const a=document.createElement('a');a.href='#studio-toc-home';a.textContent='Go to Table of Contents';el.append(a);}}else el.textContent=fmt(kind,text,i,toc);};
 pages.forEach((p,i)=>{
  const toc=p.classList.contains('toc-sheet');if(!toc){for(const h of p.querySelector('.sheet-body').children){if(!h.matches('h1,h2'))continue;heading=h.textContent.trim();const numbered=sectionFromHeading(heading);if(numbered)section=numbered.section;else if(h.matches('h1'))section=heading;}}
  const footer=p.querySelector('.sheet-footer');const fs=['.footer-section','.footer-page','.footer-author'];let assigned=false;
  if($('footerEnabled').checked) sides.forEach((side,k)=>{const kind=$('footSlot'+side).value;if(kind!=='legacy'){write(footer.querySelector(fs[k]),kind,$('footSlot'+side+'Text').value,i,toc);if(kind==='contents')assigned=true;}});
  const old=p.querySelector('.toc-return');
  if($('headerEnabled').checked){const header=document.createElement('div');header.className='sheet-header';sides.forEach(side=>{const kind=$('header'+side).value;const span=document.createElement('span');write(span,kind,$('header'+side+'Text').value,i,toc);header.append(span);if(kind==='contents')assigned=true;});p.append(header);if(old&&!assigned){header.classList.add('with-return');header.append(old);}}
  if(old&&assigned)old.remove();
 });
 document.documentElement.style.setProperty('--header-size',Math.max(6,Math.min(10,Number($('headerSize').value)||8))+'pt');
 const first=pages.find(p=>!p.classList.contains('toc-sheet'))||pages[0];const mini=$('headerMini');if(first&&mini){mini.replaceChildren();for(const selector of ['.sheet-header','.sheet-footer']){if(selector==='.sheet-footer'){const b=document.createElement('div');b.className='mini-body';mini.append(b);}const r=document.createElement('div');r.className='mini-row';const original=first.querySelector(selector);for(let k=0;k<3;k++){const sp=document.createElement('span');sp.textContent=original&&!original.hidden?original.children[k]?.textContent||'':'';r.append(sp);}mini.append(r);}}
}
function updateDesign(){for(const prefix of ['header','footSlot'])for(const side of ['Left','Center','Right']){$(prefix+side+'Text').hidden=$(prefix+side).value!=='custom';}document.body.classList.toggle('ink-saver',$('inkSaver').checked);schedulePagination();}
function jumpToPreview41(){if($('syncMode').value==='off'||document.body.dataset.workspace==='editor')return;const pos=$('source').selectionStart;let best=null,offset=-1;for(const el of $('preview').querySelectorAll('[data-source-pos]')){const n=Number(el.dataset.sourcePos);if(n<=pos&&(n>offset||n===offset&&best?.contains(el))){best=el;offset=n;}}if(!best)return;const prev=$('preview').querySelector('.source-selected');if(prev===best)return;$('preview').querySelectorAll('.source-selected').forEach(e=>e.classList.remove('source-selected'));best.classList.add('source-selected');best.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});$('jumpStatus').textContent='Preview · page '+(Array.from($('preview').querySelectorAll('.sheet')).indexOf(best.closest('.sheet'))+1);}
const designIds=['headerEnabled','headerLeft','headerCenter','headerRight','headerLeftText','headerCenterText','headerRightText','headerSize','metaTitle','metaAuthor','footSlotLeft','footSlotCenter','footSlotRight','footSlotLeftText','footSlotCenterText','footSlotRightText','inkSaver'];
for(const id of designIds)$(id).addEventListener('input',updateDesign);
$('headerLeft').value='title';$('headerRight').value='none';
$('footerReset').addEventListener('click',()=>{for(const side of ['Left','Center','Right']){$('footSlot'+side).value='legacy';$('footSlot'+side+'Text').value='';}updateDesign();});
$('previewZoom').addEventListener('change',applyZoom41);$('editorWidth').addEventListener('input',()=>{document.documentElement.style.setProperty('--editor-width',$('editorWidth').value+'px');applyZoom41();});document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setWorkspace41(b.dataset.mode));
$('source').addEventListener('click',()=>jumpToPreview41());
$('syncMode').onchange=()=>{$('jumpStatus').textContent=$('syncMode').value==='visual'?'Visual Edit: click a preview block or heading to edit or delete.':$('syncMode').value==='off'?'Navigation synchronization is off.':'Click either pane to locate matching content.';};
const presetFields=['style','titleSize','size','leading','left','right','top','bottom','gap','inkSaver','bodyFont','headingFont'];
const builtPresets=[['Academic Notes','Serif body, clean headings','academic',16,10.5,1.35,17,12,12,12,4,false],['Minimal','Clean sans-serif','minimal',17,11,1.4,14,14,13,13,5,false],['Study Guide','Compact reference sheets','engineering',15,10,1.2,13,11,10,10,2,false],['Research','Classic formal typography','classic',16,11,1.5,18,15,15,15,6,false],['Notebook','Extra annotation space','academic',16,10.5,1.4,17,30,12,12,5,false],['Ink Saver','Compact grayscale','academic',15,10.5,1.25,14,12,10,10,3,true]];
function applyPreset41(vals){for(const id of presetFields){if(!Object.hasOwn(vals,id))continue;const el=$(id);if(el.type==='checkbox')el.checked=!!vals[id];else el.value=vals[id];}settings();updateDesign();}
for(const [name,description,...values] of builtPresets){const b=document.createElement('button');b.type='button';b.className='preset-card';const title=document.createElement('strong');title.textContent=name;const sub=document.createElement('small');sub.textContent=description;b.append(title,sub);b.onclick=()=>{applyPreset41(Object.fromEntries(presetFields.map((key,i)=>[key,values[i]??'preset'])));$('presetStatus').textContent=name+' applied.';};$('presetCards').append(b);}
let customPresets=Object.create(null);try{const saved=JSON.parse(localStorage.getItem('print-studio-presets-v1')||'{}');if(saved&&typeof saved==='object')Object.assign(customPresets,saved);}catch(e){}
function refreshPresets41(){const sel=$('customPreset'),prev=sel.value;sel.replaceChildren(new Option('Choose saved preset',''));for(const name of Object.keys(customPresets))sel.add(new Option(name,name));if(Object.hasOwn(customPresets,prev))sel.value=prev;}
function savePresets41(){try{localStorage.setItem('print-studio-presets-v1',JSON.stringify(customPresets));return true;}catch(e){return false;}}
$('savePreset').onclick=()=>{const name=$('presetName').value.trim();if(!name){$('presetStatus').textContent='Enter a preset name first.';return;}if(Object.hasOwn(customPresets,name)&&!confirm('Replace this preset?'))return;customPresets[name]=Object.fromEntries(presetFields.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]));const saved=savePresets41();refreshPresets41();$('customPreset').value=name;$('presetStatus').textContent=saved?'Preset saved locally.':'Preset saved for this session only (storage unavailable).';};
$('applyCustom').onclick=()=>{const name=$('customPreset').value;if(Object.hasOwn(customPresets,name)){applyPreset41(customPresets[name]);$('presetStatus').textContent=name+' applied.';}};
$('deleteCustom').onclick=()=>{const name=$('customPreset').value;if(Object.hasOwn(customPresets,name)&&confirm('Delete this preset?')){delete customPresets[name];savePresets41();refreshPresets41();$('presetStatus').textContent='Preset deleted.';}};
const top411=document.getElementById('studioTop');function measureTop411(){document.documentElement.style.setProperty('--studio-top',top411.getBoundingClientRect().height+'px');applyZoom41();}if(typeof ResizeObserver!=='undefined')new ResizeObserver(measureTop411).observe(top411);measureTop411();
refreshPresets41();setWorkspace41('split');updateDesign();
/* v4.2.2: local recovery and document navigation. No network requests. */
const nav42=document.createElement('div');nav42.className='nav42';nav42.innerHTML='<button id="find42" type="button">Find & replace</button><label>Page <input id="page42" type="number" min="1" value="1" aria-label="Page number"></label><button id="go42" type="button">Go</button><span id="stats42" aria-live="polite"></span>';const bar422=$('studioTop').querySelector('.workspace-bar');const group422=document.createElement('div');group422.className='view-group422';for(const el of [...bar422.children])group422.append(el);group422.append(nav42.querySelector('#find42'));bar422.append(group422,nav42);
const local42=document.createElement('div');local42.className='local42';local42.innerHTML='<div class="row42"><label><input type="checkbox" id="auto42" checked> Autosave locally</label><button id="recent42" type="button">Recent projects</button></div><span id="saveStatus42" role="status">Checking local storage…</span>';$('docLabel').after(local42);
const outline42=document.createElement('details');outline42.className='studio-section';outline42.innerHTML='<summary>Document outline <span id="outlineCount42"></span></summary><div class="section-body"><input id="outlineQuery42" type="search" placeholder="Search headings…" aria-label="Search headings"><div id="outlineList42" class="outline-list42"></div></div>';$('source').closest('.studio-scroll').querySelector('details.studio-section').before(outline42);
function dialog42(id,title,content){const d=document.createElement('dialog');d.id=id;d.setAttribute('aria-labelledby',id+'-title');d.innerHTML='<div class="guide-head"><h2 id="'+id+'-title">'+title+'</h2><button type="button" data-close>Close</button></div><div class="guide-body">'+content+'</div>';document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close();return d;}
const findDialog42=dialog42('findDialog42','Find & replace','<label>Find<input id="query42" type="text" autocomplete="off"></label><label>Replace with<input id="replace42" type="text" autocomplete="off"></label><div class="find-options422"><label><input id="case42" type="checkbox"> Match case</label><span id="matches42" role="status"></span></div><div class="find-context422" id="matchContext422"></div><div class="find-actions422"><button id="prev42">‹ Previous</button><button id="next42">Next ›</button><button id="one42">Replace</button><button id="all42">Replace all</button></div><div class="find-actions422 secondary422"><button id="undoReplace422" disabled>Undo replacement</button><button id="findRefresh422">Refresh preview</button></div><p class="note">Literal Markdown search. Replacements are applied together; refresh the preview when ready.</p>');
const refresh422=document.createElement('button');refresh422.id='refresh422';refresh422.textContent='Refresh preview';refresh422.hidden=true;nav42.append(refresh422);const notice422=document.createElement('div');notice422.id='previewNotice422';notice422.hidden=true;notice422.textContent='Preview is out of date. Refresh before using page navigation.';$('preview').before(notice422);

const recentDialog42=dialog42('recentDialog42','Recent projects & recovery','<p class="note">Stored only in this browser. Clearing site data can remove these drafts. Download a project for a durable backup.</p><div id="recentList42"></div>');
function pages42(){return [...$('preview').querySelectorAll('.sheet')];}
function updateNav42(){const pages=pages42(), source=$('source').value; $('page42').max=Math.max(1,pages.length);$('stats42').textContent=`${pages.length} pages · ${source.trim()?source.trim().split(/\s+/).length:0} source words`;if(outline42.open)drawOutline42();}
const outlineExpandedRC=new Set();let outlineRootRC=null;
function drawOutline42(){const list=$('outlineList42'),q=$('outlineQuery42').value.trim().toLowerCase(),pages=pages42(),roots=[],stack=[];let total=0;const seen=new Set();
for(const h of $('preview').querySelectorAll('.sheet:not(.toc-sheet) .sheet-body h1,.sheet:not(.toc-sheet) .sheet-body h2,.sheet:not(.toc-sheet) .sheet-body h3,.sheet:not(.toc-sheet) .sheet-body h4,.sheet:not(.toc-sheet) .sheet-body h5,.sheet:not(.toc-sheet) .sheet-body h6')){if(!h.hasAttribute('data-source-pos'))continue;const pos=Number(h.dataset.sourcePos),level=Number(h.tagName[1]),key=pos+':'+h.textContent;if(seen.has(key))continue;seen.add(key);total++;const n={h,pos,level,key,children:[],page:pages.indexOf(h.closest('.sheet'))+1};while(stack.length&&stack.at(-1).level>=level)stack.pop();(stack.length?stack.at(-1).children:roots).push(n);stack.push(n);}
if(outlineRootRC!==$('docLabel').textContent){outlineExpandedRC.clear();outlineRootRC=$('docLabel').textContent;}
list.replaceChildren();function matches(n){return !q||n.h.textContent.toLowerCase().includes(q)||n.children.some(matches);}
function show(n,depth,parentMatch=false){if(!parentMatch&&!matches(n))return;const selfMatch=!!q&&n.h.textContent.toLowerCase().includes(q),open=!!q||outlineExpandedRC.has(n.key);const row=document.createElement('div');row.className='outline-rowRC';row.style.paddingLeft=Math.min(depth,5)*12+'px';const toggle=document.createElement('button');toggle.type='button';toggle.className='outline-toggleRC';toggle.textContent=n.children.length?(open?'▾':'▸'):'·';toggle.disabled=!n.children.length||!!q;toggle.setAttribute('aria-label',(open?'Collapse ':'Expand ')+n.h.textContent);toggle.setAttribute('aria-expanded',String(open));toggle.onclick=()=>{if(open)outlineExpandedRC.delete(n.key);else outlineExpandedRC.add(n.key);drawOutline42();};const b=document.createElement('button');b.type='button';b.className='outline-item42';const t=document.createElement('span');t.textContent=n.h.textContent;const p=document.createElement('small');p.textContent=n.page;b.append(t,p);b.onclick=()=>{if($('source').value!==renderedSourceRC){render();return;}scrollEditorTo(n.pos);if(document.body.dataset.workspace!=='editor'){n.h.scrollIntoView({block:'center'});$('preview').querySelectorAll('.source-selected').forEach(x=>x.classList.remove('source-selected'));n.h.classList.add('source-selected');}};row.append(toggle,b);list.append(row);if(open)n.children.forEach(c=>show(c,depth+1,parentMatch||selfMatch));}
roots.forEach(n=>show(n,0));$('outlineCount42').textContent=total?'· '+total:'';if(!list.children.length)list.textContent='No matching headings.';window.outlineExpandRC=()=>{function walk(n){outlineExpandedRC.add(n.key);n.children.forEach(walk);}roots.forEach(walk);drawOutline42();};}

outline42.addEventListener('toggle',()=>{if(outline42.open)drawOutline42()});$('outlineQuery42').oninput=drawOutline42;
$('go42').onclick=()=>{if(document.body.dataset.workspace==='editor')setWorkspace41('split');const p=pages42()[Number($('page42').value)-1];if(p)p.scrollIntoView({block:'start'});};$('page42').onkeydown=e=>{if(e.key==='Enter')$('go42').click()};
let navTimer42;new MutationObserver(()=>{clearTimeout(navTimer42);navTimer42=setTimeout(updateNav42,120)}).observe($('preview'),{childList:true});updateNav42();
let matchIndex42=-1,matchCache42=null,previewPending422=false,bulkUndo422=null;
function matches42(){const source=$('source').value,q=$('query42').value,cs=$('case42').checked;if(matchCache42&&matchCache42.source===source&&matchCache42.q===q&&matchCache42.cs===cs)return matchCache42.hits;const hits=[];if(q){const re=new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),cs?'g':'gi');for(const m of source.matchAll(re))hits.push({start:m.index,end:m.index+m[0].length});}matchCache42={source,q,cs,hits};return hits;}
function countMatches42(){const m=matches42();$('matches42').textContent=!$('query42').value?'Enter text to find':!m.length?'No matches':matchIndex42>=0&&matchIndex42<m.length?`${matchIndex42+1} of ${m.length} matches`:`${m.length} matches`;for(const id of ['prev42','next42','all42'])$(id).disabled=!m.length;$('one42').disabled=matchIndex42<0||matchIndex42>=m.length;const hit=m[matchIndex42];$('matchContext422').textContent=hit?$('source').value.slice(Math.max(0,hit.start-65),Math.min($('source').value.length,hit.end+65)):'';return m;}
function selectMatch42(direction){const m=matches42();if(!m.length)return;matchIndex42=matchIndex42<0?(direction<0?m.length-1:0):(matchIndex42+direction+m.length)%m.length;const hit=m[matchIndex42];if(document.body.dataset.workspace==='preview')setWorkspace41('split');scrollEditorTo(hit.start);$('source').setSelectionRange(hit.start,hit.end);if(!previewPending422)jumpToPreview41();countMatches42();}
$('find42').onclick=()=>{if(!findDialog42.open)findDialog42.showModal();countMatches42();$('query42').focus();$('query42').select();};let findTimer422;$('query42').oninput=$('case42').onchange=()=>{matchIndex42=-1;clearTimeout(findTimer422);findTimer422=setTimeout(countMatches42,80)};$('next42').onclick=()=>selectMatch42(1);$('prev42').onclick=()=>selectMatch42(-1);
function setPending422(on){previewPending422=on;$('refresh422').hidden=!on;$('previewNotice422').hidden=!on;$('go42').disabled=on;outline42.inert=on;if(on)$('jumpStatus').textContent='Preview needs refreshing after replacement.';}
function refreshPreview422(){if(!previewPending422)return;clearTimeout(paginationTimer);render();setPending422(false);updateNav42();}
function commitReplace422(value,count,cursor){const ed=$('source'),old=ed.value;bulkUndo422={before:old,after:value};ed.removeEventListener('input',queueRender46);try{ed.focus({preventScroll:true});ed.setSelectionRange(0,old.length);if(!document.execCommand('insertText',false,value))ed.setRangeText(value,0,old.length,'end');ed.setSelectionRange(cursor,cursor);}finally{ed.addEventListener('input',queueRender46);}matchCache42=null;matchIndex42=-1;countMatches42();setPending422(true);$('matches42').textContent=`Replaced ${count} ${count===1?'match':'matches'} · refresh preview when ready`; $('undoReplace422').disabled=false;}
$('one42').onclick=()=>{const hit=matches42()[matchIndex42];if(!hit)return;const src=$('source').value,r=$('replace42').value;commitReplace422(src.slice(0,hit.start)+r+src.slice(hit.end),1,hit.start+r.length);};
$('all42').onclick=()=>{const m=matches42();if(!m.length||!confirm(`Replace all ${m.length} matches in the Markdown? The preview will refresh only when you request it.`))return;const src=$('source').value,r=$('replace42').value,parts=[];let start=0;for(const hit of m){parts.push(src.slice(start,hit.start),r);start=hit.end;}parts.push(src.slice(start));commitReplace422(parts.join(''),m.length,0);};
$('undoReplace422').onclick=()=>{const ed=$('source');if(!bulkUndo422||ed.value!==bulkUndo422.after){$('matches42').textContent='Document changed since replacement; use editor Undo instead.';return;}const previous=bulkUndo422.before;commitReplace422(previous,1,0);bulkUndo422=null;$('undoReplace422').disabled=true;$('matches42').textContent='Replacement undone · refresh preview when ready';};
$('refresh422').onclick=refreshPreview422;$('findRefresh422').onclick=()=>{refreshPreview422();countMatches42();};
const printOriginal422=$('print').onclick;$('print').onclick=async function(){if(typingTimer46){clearTimeout(typingTimer46);typingTimer46=null;render();}refreshPreview422();return printOriginal422.call(this);};
// Any normal source edit already triggers the original renderer; clear the stale state afterwards.
$('source').addEventListener('input',()=>{if(previewPending422){setPending422(false);updateNav42();}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&e.shiftKey){e.preventDefault();$('find42').click()}if(findDialog42.open&&e.key==='Escape')findDialog42.close();});$('query42').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();selectMatch42(e.shiftKey?-1:1)}});
// A separate database stores complete snapshots, independent of the original image library.
let db42=null,id42=crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),last42='',busy42=false,ready42=false;
function newId42(){return crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function localStatus42(text){$('saveStatus42').textContent=text;}
function request42(mode,action){return new Promise((resolve,reject)=>{try{const tx=db42.transaction('drafts',mode),r=action(tx.objectStore('drafts'));tx.oncomplete=()=>resolve(r?.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Storage transaction aborted'));}catch(e){reject(e)}})}
function snapshot42(){return {type:'markdown-print-studio-project',version:2,markdown:$('source').value,images:Object.values(imageStore).filter(r=>$('source').value.includes('studio://image/'+r.id)),settings:projectSettings()};}
async function saveDraft42(){if(!ready42||!db42||!$('auto42').checked||busy42||!$('source').value.trim())return;const project=snapshot42(),key=JSON.stringify(project),id=id42;if(key===last42)return;busy42=true;try{await request42('readwrite',s=>s.put({id,title:$('docLabel').textContent==='Untitled document'?documentTitle():$('docLabel').textContent,updated:Date.now(),project}));if(id===id42){last42=key;localStatus42('Saved locally · '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}));}}catch(e){localStatus42('Autosave failed. Download a project backup.');}finally{busy42=false;}}
async function recentList42(){const list=$('recentList42');list.replaceChildren();if(!db42){list.textContent='Browser storage is unavailable. Use Save project instead.';return;}try{const records=await request42('readonly',s=>s.getAll());records.sort((a,b)=>b.updated-a.updated);if(!records.length){list.textContent='No local drafts yet.';return;}for(const r of records){const card=document.createElement('div');card.className='recent-item42';const title=document.createElement('strong');title.textContent=r.title;const time=document.createElement('small');time.textContent=new Date(r.updated).toLocaleString();const row=document.createElement('div');row.className='row';const open=document.createElement('button');open.textContent='Restore';open.onclick=async()=>{if($('source').value.trim()&&!confirm('Replace current notes with this draft?'))return;await saveDraft42();ready42=false;try{for(const image of r.project.images)await storeImage(image);$('source').value=r.project.markdown;applyProjectSettings(r.project.settings);$('docLabel').textContent=r.title;id42=r.id;last42=JSON.stringify(snapshot42());render();localStatus42('Restored local draft');recentDialog42.close();}finally{ready42=true;}};const del=document.createElement('button');del.textContent='Delete';del.onclick=async()=>{if(!confirm('Delete this local recovery copy?'))return;await request42('readwrite',s=>s.delete(r.id));if(id42===r.id){id42=newId42();last42=JSON.stringify(snapshot42());localStatus42('Recovery copy deleted');}recentList42();};row.append(open,del);card.append(title,time,row);list.append(card);}}catch(e){list.textContent='Could not read local drafts.';}}
$('recent42').onclick=()=>{recentDialog42.showModal();recentList42()};$('auto42').onchange=()=>{try{localStorage.setItem('print-studio-auto42',String($('auto42').checked))}catch(e){}if($('auto42').checked){last42='';saveDraft42();}else localStatus42('Autosave off · existing drafts retained');};
try{$('auto42').checked=localStorage.getItem('print-studio-auto42')!=='false'}catch(e){}
try{const req=indexedDB.open('print-studio-drafts-v42',1);req.onupgradeneeded=()=>req.result.createObjectStore('drafts',{keyPath:'id'});req.onsuccess=async()=>{db42=req.result;ready42=true;const records=await request42('readonly',s=>s.getAll()).catch(()=>[]);localStatus42(!$('auto42').checked?'Autosave off':records.length?'Local drafts available · Recent projects':'Autosave ready');if(records.length&&!$('source').value.trim()){$('recent42').textContent='Recover / recent projects';}};req.onerror=()=>localStatus42('Local storage unavailable · save projects manually');}catch(e){localStatus42('Local storage unavailable · save projects manually');}
// Preserve the previous recovery copy before switching documents.
const openOriginal42=openStudioFile;openStudioFile=async function(file){await saveDraft42();const before=$('source').value,label=$('docLabel').textContent;ready42=false;try{await openOriginal42(file);if(before!==$('source').value||label!==$('docLabel').textContent){id42=newId42();last42='';}}finally{ready42=!!db42;saveDraft42();}};
for(const name of ['sample','clear']){const b=$(name),fn=b.onclick;b.onclick=async function(e){await saveDraft42();const old=$('source').value;fn.call(b,e);if(old!==$('source').value){id42=newId42();last42='';localStatus42($('source').value?'New document · awaiting autosave':'New document');saveDraft42();}};}
// Font pair presets change only font fields, not the carefully tuned page layout.
const fontRow422=document.createElement('div');fontRow422.className='font-pairs422';fontRow422.innerHTML='<label>Font pairing<select id="fontPair422"><option value="">Choose a font pairing</option><option value="georgia,segoe">Academic · Georgia + Segoe UI</option><option value="times,times">Classic · Times New Roman</option><option value="cambria,calibri">Modern academic · Cambria + Calibri</option><option value="system,system">Modern · System UI</option><option value="palatino,arial">Editorial · Palatino + Arial</option><option value="arial,arial">Simple · Arial</option></select></label><small>Changes fonts only; paper, margins and spacing stay the same.</small>';$('bodyFont').closest('.row').before(fontRow422);$('fontPair422').onchange=()=>{const pair=$('fontPair422').value.split(',');if(pair.length!==2)return;$('bodyFont').value=pair[0];$('headingFont').value=pair[1];settings();$('fontPair422').value='';};

// Preserve the original editor operations while using a modal search dialog.
findDialog42.setAttribute('aria-labelledby','findTitle425');
findDialog42.querySelector('h2').id='findTitle425';
for(const id of ['prev42','next42','one42','all42','undoReplace422','findRefresh422']){
 const btn=$(id), action=btn.onclick;
 btn.onclick=function(e){const wasOpen=findDialog42.open;if(wasOpen)findDialog42.close();try{return action.call(this,e);}finally{if(wasOpen){findDialog42.showModal();(btn.disabled?$('query42'):btn).focus({preventScroll:true});}}};
}
// Enter search uses the same focus-safe handlers as the buttons.
$('query42').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();$(e.shiftKey?'prev42':'next42').click();}},true);
setInterval(saveDraft42,2000);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveDraft42()});

