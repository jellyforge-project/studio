
(()=>{const bar=document.querySelector('#studioTop .workspace-bar');if(!bar)return;
const icon=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const icons={editor:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',split:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M6 8h3M6 12h3"/>',preview:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h8M8 15h8"/>'};
for(const b of bar.querySelectorAll('[data-mode]')){const text=b.textContent.trim();b.title=text;b.setAttribute('aria-label',text);const span=document.createElement('span');span.className='mode-text424';span.textContent=text;b.innerHTML=icon(icons[b.dataset.mode]);b.append(span);}
const find=document.getElementById('find42');find.title='Find & replace (Ctrl/Cmd + Shift + F)';find.setAttribute('aria-label','Find & replace');find.innerHTML=icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>')+'<span class="find-text424">Find &amp; replace</span>';
const nav=bar.querySelector('.nav42');nav.prepend(find);
for(const [id,cls] of [['syncMode','control-text424'],['previewZoom','control-text424'],['page42','page-text424']]){const el=document.getElementById(id),label=el.closest('label');const text=[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();el.setAttribute('aria-label',text==='Page'?'Page number':text);el.title=text;for(const n of [...label.childNodes])if(n.nodeType===3)n.remove();const span=document.createElement('span');span.className=cls;span.textContent=text;label.prepend(span);}
})();
