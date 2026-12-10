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

