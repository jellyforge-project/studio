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
      if(!/^H[1-6]$/.test(heading.tagName))continue;
      const text=heading.textContent.trim();
      if(!text)continue;
      const numbered=sectionFromHeading(text);
      candidates.push({heading,pageIndex,text,numbered,level:+heading.tagName[1]});
    }
  });
  const hasNumbered=candidates.some(e=>e.numbered);
  const h1Count=candidates.filter(e=>e.level===1).length;
  const hasH2=candidates.some(e=>e.level===2);
  return candidates.filter(e=>{
    if(depth==='subsections')return e.level<=2;
    if(+depth)return e.level<=+depth;
    if(h1Count>1)return e.level===1;
    if(hasNumbered)return !!e.numbered;
    return h1Count>1||!hasH2?e.level===1:e.level===2;
  }).map((entry,index)=>{
    const {numbered,text}=entry;
    // Avoid repeating the course name on every line; preserve the exact lesson ID and title.
    const label=numbered?.course?text.slice(numbered.course.length).replace(/^[\s,;:–—-]+/,''):text;
    return {...entry,label,subsection:entry.level>1&&depth!=='lessons',id:'studio-toc-target-'+(index+1)};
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
    window.writer?.toc(title,caption,tocPages.length);tocBody.append(title,caption);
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
    window.writer?.entry(row,text,number,entry);row.append(text,number);tocBody.append(row);
    if(rows&&tocBody.scrollHeight>tocBody.clientHeight){row.remove();openContentsPage();tocBody.append(row);}
    rows++;
    entry.number=number;entry.link=row;
  }
  // Offset by actual contents sheets, even when contents spans multiple pages.
  for(const entry of entries){
    const target=entry.pageIndex+tocPages.length+1+(window.writer?.countCover()||0);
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
  window.writer?.prepare(template.content);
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
    if((node.matches('h1,h2,h3,h4,h5,h6')||node.matches('p:has(>strong:only-child)')&&node.textContent.trim()===node.firstElementChild.textContent.trim())&&body.children.length){
      const trial=document.createElement('div');trial.style.display='flow-root';
      trial.append(node.cloneNode(true));
      let j=i+1;while(j<queue.length&&queue[j].matches('h1,h2,h3,h4,h5,h6,.manual-space'))trial.append(queue[j++].cloneNode(true));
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
  const cover=pages.length&&window.writer?.cover(preview);if(cover&&window.writer.countCover())pages.unshift(cover);
  if(centerMode==='page'||centerMode==='total')pages.forEach((p,i)=>p.querySelector('.footer-page').textContent=centerMode==='total'?(i+1)+' / '+pages.length:String(i+1));
  decoratePages41(pages);if(cover&&!window.writer.countCover())pages.unshift(cover);
  // Final geometry check at unscaled size. Never clip or discard source content.
  for(const sheet of pages){const b=sheet.querySelector('.sheet-body');if(!b||sheet.classList.contains('overflow-page'))continue;if(b.scrollHeight>b.clientHeight+1||b.lastElementChild?.getBoundingClientRect().bottom>b.getBoundingClientRect().bottom+0.25){sheet.classList.add('overflow-page');oversize=true;}}
  applyZoom41();window.writer?.finish();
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
