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
