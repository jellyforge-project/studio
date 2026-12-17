from pathlib import Path
import re
js=Path('docs/studio-lab.js'); css=Path('docs/studio-lab.css')
s=js.read_text(encoding='utf-8'); c=css.read_text(encoding='utf-8')
marker='/* JellyLab celebration v1 */'
if marker in s: raise SystemExit('Celebration upgrade already installed.')
new='''/* JellyLab celebration v1 */
const queue=[];let celebrating=false;
function notify(id){queue.push(id);nextCelebration()}
function nextCelebration(){
 if(celebrating||!queue.length)return;
 celebrating=true;const id=queue.shift();toast.replaceChildren();
 const emblem=document.createElement('div');emblem.className='lab-toast-emblem';emblem.setAttribute('aria-hidden','true');emblem.textContent='🪼';
 const copy=document.createElement('div');copy.className='lab-toast-copy';
 const title=document.createElement('strong');title.textContent='✦ Achievement unlocked';
 const name=document.createElement('span');name.textContent=defs[id][0];
 const desc=document.createElement('small');desc.textContent=defs[id][1];
 copy.append(title,name,desc);toast.append(emblem,copy);toast.hidden=false;
 timer=setTimeout(()=>{toast.hidden=true;celebrating=false;setTimeout(nextCelebration,250)},6000);
}
'''
s,n=re.subn(r'function notify\(id\)\{[^\n]*\}',lambda _:new.rstrip(),s,count=1)
if n!=1 or 'lab-toast' not in c: raise SystemExit('Expected notification code not found; no changes made.')
c+='''\n/* JellyLab celebration v1 */
.lab-toast{top:16px;bottom:auto;left:50%;transform:translateX(-50%);width:460px;max-width:calc(100% - 24px);padding:20px 24px;display:flex;align-items:center;gap:18px;background:linear-gradient(125deg,#362448,#65428a);color:#fff;border:2px solid #dfbf79;border-radius:18px;box-shadow:0 10px 40px #24133666;animation:lab-celebrate .45s cubic-bezier(.2,.8,.2,1) both}
.lab-toast[hidden]{display:none}.lab-toast-copy{display:grid;gap:5px;min-width:0}.lab-toast strong{color:#ffe1a0;font-size:12px;letter-spacing:.12em}.lab-toast span{font-size:25px;line-height:1.2;color:#fff}.lab-toast small{font-size:14px;color:#f2e8ff}.lab-toast-emblem{display:grid;place-items:center;flex:none;width:64px;height:64px;border-radius:50%;border:1px solid #dfbf79;background:#ffffff19;font-size:36px}
@keyframes lab-celebrate{from{opacity:0;transform:translate(-50%,-30px) scale(.92)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
@media(max-width:480px){.lab-toast{padding:14px;gap:12px}.lab-toast span{font-size:21px}.lab-toast-emblem{width:46px;height:46px;font-size:27px}}
@media(prefers-reduced-motion:reduce){.lab-toast{animation:none}}
'''
js.write_text(s,encoding='utf-8');css.write_text(c,encoding='utf-8');print('Updated celebration notifications. Refresh JellyLab.')
