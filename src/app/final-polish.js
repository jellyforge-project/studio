(()=>{'use strict';
const by=id=>document.getElementById(id),source=by('source'),label=by('docLabel');
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const btn=(text,fn)=>{const b=make('button',text);b.type='button';b.onclick=fn;return b};
// Keep the original label for import, recovery and outline code.
const title=make('input');title.type='text';title.id='jf-title';title.maxLength=160;title.setAttribute('aria-label','Document title');title.value=label.textContent;label.before(title);label.hidden=true;
new MutationObserver(()=>{if(title.value!==label.textContent)title.value=label.textContent}).observe(label,{childList:true,characterData:true,subtree:true});
function rename(){const v=title.value.trim()||'Untitled document';title.value=v;if(v===label.textContent)return;label.textContent=v;document.dispatchEvent(new CustomEvent('jf-objective',{detail:'document.titleChanged'}));pending();saveDraft42()}
title.addEventListener('change',rename);title.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();title.blur()}if(e.key==='Escape'){title.value=label.textContent;title.blur()}});
function pending(){if(by('auto42').checked&&db42&&ready42)localStatus42('Changes pending…')}
source.addEventListener('input',pending);document.addEventListener('input',e=>{if(projectSettingIds.includes(e.target.id))pending()});
const actions=document.querySelector('.studio-actions'),status=by('saveStatus42');actions.prepend(status);
const exp=make('details');exp.id='jf-export';const summary=make('summary','Export as…');exp.append(summary);const list=make('div');list.className='jf-export-list';exp.append(list);
for(const [id,txt,desc] of [['print','PDF / Print','Open the print dialog; choose Save as PDF or a printer.'],['saveMarkdown','Markdown (.md)','Download your original Markdown text.'],['exportProject','Studio project (.studio.json)','Portable editable backup with settings and images.']]){const b=by(id);b.replaceChildren(make('strong',txt),make('small',desc));list.append(b);b.addEventListener('click',()=>{exp.open=false;summary.focus()});}
const note=make('p','PDF: use matching paper size, 100% scale, no browser margins or headers/footers.');note.className='note';list.append(note);actions.replaceChildren(status,exp);
exp.addEventListener('keydown',e=>{if(e.key==='Escape'){exp.open=false;summary.focus()}});document.addEventListener('pointerdown',e=>{if(!exp.contains(e.target))exp.open=false});
const bar=make('div');bar.className='jf-editor-stats';const counts=make('span');const expand=btn('Expand editor',()=>{const was=document.body.dataset.workspace==='editor';setWorkspace41(was?'split':'editor');source.focus()});expand.setAttribute('aria-pressed','false');bar.append(counts,expand);source.after(bar);source.placeholder='Your next idea belongs here…';
function update(){const text=source.value,words=text.trim()?text.trim().split(/\s+/u).length:0;counts.textContent=`${words} source words · ${text.length} characters · ${text.trim()?(renderedSourceRC===text?pages42().length:'…'):0} pages`;const full=document.body.dataset.workspace==='editor';expand.textContent=full?'Split view':'Expand editor';expand.setAttribute('aria-pressed',String(full))}
source.addEventListener('input',update);new MutationObserver(update).observe(by('preview'),{childList:true,subtree:true});new MutationObserver(update).observe(document.body,{attributes:true,attributeFilter:['data-workspace']});update();
// The existing comprehensive reference is reused, not duplicated.
const guideButton=by('guideOpen');const quick=btn('Markdown reference',()=>guideButton.click());quick.className='jf-quick';bar.append(quick);
const importDialog=dialog42('jf-import','Import a document','<p class="note">Choose a file type, or drag a document onto the import control.</p>');const file=by('file'),all=file.accept;
for(const [text,accept] of [['Markdown / plain text','.md,.markdown,.txt'],['Word document','.docx'],['HTML document','.html,.htm'],['PDF — experimental text extraction','.pdf'],['Studio project — restore backup','.json'],['All supported files',all]]){const b=btn(text,()=>{importDialog.close();file.accept=accept;file.click()});importDialog.querySelector('.guide-body').append(b)}
file.addEventListener('change',()=>{file.accept=all});by('dropzone').onclick=()=>importDialog.showModal();by('dropzone').querySelector('strong').textContent='Import a document';by('dropzone').querySelector('small').textContent='Choose a file or drop it here';

const help=by('jf-tour-guide');if(help){const ref=btn('Markdown reference',()=>guideButton.click());ref.className='jf-header-reference';help.after(ref);}
const oldStatus=by('status');oldStatus.classList.add('jf-render-status');
// Rendering status belongs to the editor, not between collapsed panels.
bar.after(oldStatus);
// Keep the header action in the current workspace; the shared window delegates to JellyLab when embedded.
const feedback=document.querySelector('#studioTop .jf-feedback-link');
if(feedback){feedback.removeAttribute('target');feedback.setAttribute('aria-haspopup','dialog');feedback.addEventListener('click',e=>{if(!window.JellyForgeFeedback?.open)return;e.preventDefault();e.stopPropagation();window.JellyForgeFeedback.open();});}
})();
