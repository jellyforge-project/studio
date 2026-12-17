from pathlib import Path
p = Path('docs/studio-lab.js')
if not p.is_file():
    raise SystemExit('Run from the Studio repository root.')
s = p.read_text(encoding='utf-8')
marker = '/* JellyLab outside dismissal v1 */'
if marker in s:
    raise SystemExit('Outside dismissal already installed.')
changes = [
('function open(v){', 'function open(v,restoreFocus=true){'),
("(v?$('lab-close'):(proxy||toggle)).focus()", "if(restoreFocus)(v?$('lab-close'):(proxy||toggle)).focus()"),
("function bind(){", """/* JellyLab outside dismissal v1 */
function outsideNotebook(e){
 if(panel.hidden)return;
 const path=e.composedPath();
 if(path.includes(panel)||path.includes(toggle)||path.includes(proxy))return;
 open(false,false);
}
document.addEventListener('pointerdown',outsideNotebook,true);
function bind(){"""),
("attached.removeEventListener('input',input,true);", "attached.removeEventListener('pointerdown',outsideNotebook,true);attached.removeEventListener('input',input,true);"),
("attached.addEventListener('input',input,true);", "attached.addEventListener('pointerdown',outsideNotebook,true);attached.addEventListener('input',input,true);")]
for old,new in changes:
    if s.count(old)!=1:
        raise SystemExit('Unexpected companion code; no changes made: '+old)
    s=s.replace(old,new,1)
p.write_text(s,encoding='utf-8')
print('PASS: Click outside to close enabled. Refresh JellyLab.')
