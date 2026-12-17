"""Append a narrowly scoped profile layout fix, preserving existing CSS."""
from pathlib import Path
import shutil
p=Path(__file__).resolve().parents[1]/'docs/jellylab.css'
marker='/* Content Studio: profile layout v1 */'
css='''
/* Content Studio: profile layout v1 */
@media screen {
body.jl-ocean #notebook .jl-profile-heading > div {
 display:grid; grid-template-columns:minmax(0,1fr) auto; gap:3px 8px; align-items:center; flex:1; min-width:0;
}
body.jl-ocean #notebook .jl-profile-heading > div .jl-profile-label {grid-column:1/-1;}
body.jl-ocean #notebook .jl-profile-heading #notebook-title {grid-column:1; grid-row:2; margin:0; overflow-wrap:anywhere; word-break:normal;}
body.jl-ocean #notebook .jl-profile-heading #jl-edit-name {grid-column:2; grid-row:2; margin:0;}
body.jl-ocean #notebook .jl-profile-heading #jl-profile-rank {grid-column:1/-1; grid-row:3;}
body.jl-ocean #notebook .jl-profile-heading img {flex:0 0 66px;}
}
'''
if not p.is_file(): raise SystemExit('Place tools folder in the Studio repository first.')
s=p.read_text(encoding='utf-8')
if marker not in s:
 backup=p.with_name('jellylab.css.before-profile-fix.bak')
 if not backup.exists(): shutil.copy2(p,backup)
 p.write_text(s+'\n'+css,encoding='utf-8')
 print('Profile layout updated. Backup:',backup)
else: print('Profile fix already installed.')
