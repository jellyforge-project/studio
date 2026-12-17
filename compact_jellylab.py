from pathlib import Path
from datetime import datetime
import shutil
root=Path('docs')
files=['jellylab-notebook.html','jellylab.css','guide.html','site-appearance.css','studio-lab.css']
s={n:(root/n).read_text(encoding='utf-8') for n in files}
marker='/* Compact notebook refinement */'
if marker in s['jellylab.css']:
    print('Already installed.'); raise SystemExit(0)
old='<p>Make discoveries, collect achievements and keep a record of your experiments. Your progress stays in this browser.</p>'
assert s['jellylab-notebook.html'].count(old)==1, 'Unexpected notebook version; no files changed.'
s['jellylab-notebook.html']=s['jellylab-notebook.html'].replace(old,'')
old='<div class="guide-copy"><a class="button primary" href="JellyForge-offline.zip" download>'
assert s['guide.html'].count(old)==1, 'Unexpected guide version; no files changed.'
s['guide.html']=s['guide.html'].replace(old,'<div class="guide-download"><a class="button primary" href="JellyForge-offline.zip" download>')
s['jellylab.css']+='''\n/* Compact notebook refinement */
@media screen {
.jl-compact {font-size:14px;line-height:1.45;color-scheme:light;overflow-x:hidden;}
.jl-compact .jl {padding:9px!important;min-width:0;}
.jl-compact .jl #notebook {padding:10px 12px;border-radius:13px;margin:0 0 8px;}
.jl-compact #notebook .jl-kicker {font-size:.65rem;letter-spacing:.07em;font-weight:600;}
.jl-compact #notebook .jl-profile-heading {margin:5px 0;gap:7px;}
.jl-compact #notebook .jl-profile-heading h2 {font-size:1.15rem;line-height:1.3;font-weight:600;}
.jl-compact #jl-profile-jelly {width:36px;height:36px;}
.jl-compact #jl-edit-name {padding:4px;min-height:28px;}
.jl-compact #notebook .jl-companion {margin:5px 0;}
.jl-compact #notebook .jl-companion summary {font-size:.82rem;padding:4px 0;font-weight:550;}
.jl-compact #notebook .jl-stats {gap:5px;margin:7px 0 5px;}
.jl-compact #notebook .jl-stats div {padding:6px;border-radius:8px;}
.jl-compact #notebook .jl-stats strong {font-size:.95rem;font-weight:600;line-height:1.25;}
.jl-compact #notebook .jl-stats span {font-size:.72rem;line-height:1.3;}
.jl-compact #notebook #jl-status {margin:4px 0 0;font-size:.7rem;}
.jl-compact #jl-tabs {margin:8px 0;gap:4px;}
.jl-compact #jl-tabs button {padding:7px 2px;min-height:34px;font-size:.8rem;}
.jl-compact .jl [role=tabpanel]>h2 {font-size:1.1rem;margin:8px 0;}
.jl-compact #jl-mission-picker {margin:7px 0;gap:5px;}
.jl-compact .jl-mission-pick {padding:6px;min-height:34px;}
.jl-compact .jl-active-content .jl-task {padding:6px 0;}
.jl-compact .jl .jl-passport {padding:12px;border-radius:13px;}
.jl-compact .jl-passport h2 {font-size:1.25rem;}
.jl-compact progress {height:6px;margin:5px 0;background:var(--jl-track,#e5daef);}
.jl-compact progress::-webkit-progress-bar {background:var(--jl-track,#e5daef);}
.jl-compact progress::-webkit-progress-value {background:var(--jl-fill,#9473c7);}
.jl-compact progress::-moz-progress-bar {background:var(--jl-fill,#9473c7);}
html[data-jf-theme=dark] .jl-compact {color-scheme:dark;--jl-track:#514064;--jl-fill:#b18ae6;}
.jl-compact #jl-companions {gap:4px;}
.jl-compact .jl-companion-choice {min-height:60px;padding:4px;}
.jl-compact .jl-companion-choice img {width:36px;height:36px;}
}
'''
s['site-appearance.css']+='''\n/* Offline guide: separate grid cells, including reverse layout */
.guide-step.reverse .guide-download {grid-column:1;grid-row:1;min-width:0;align-self:center;justify-self:center;text-align:center;padding:12px;}
.guide-download .button {display:inline-flex;max-width:100%;white-space:normal;}
@media(max-width:760px){.guide-step.reverse .guide-download{grid-column:auto;grid-row:auto;justify-self:start;text-align:left;}}
'''
# Match existing responsive breakpoint, if earlier stylesheet collapses at a larger width.
import re
base=(root/'style.css').read_text(encoding='utf-8')
for m in re.finditer(r'@media\s*\(max-width\s*:\s*(\d+)px\)',base):
    if '.guide-step' in base[m.end():m.end()+2500]:
        bp=int(m.group(1))
        if bp>760:s['site-appearance.css']+=f'\n@media(max-width:{bp}px){{.guide-step.reverse .guide-download{{grid-column:auto;grid-row:auto;justify-self:start;text-align:left;}}}}\n'
s['studio-lab.css']+='''\n/* Notebook companion sizing */
@media screen {
#lab-panel {width:min(380px,calc(100% - 24px));}
#lab-panel .panel-head {padding:7px 11px;min-height:40px;}
#lab-panel .panel-head button {padding:4px 8px;min-height:28px;}
html[data-jf-theme=dark] #lab-panel .panel-head button {background:#392b4d;color:#f1e8ff;border-color:#665478;}
@media(max-width:540px){#lab-panel{width:calc(100% - 12px);}}
}
'''
backup=Path.home()/'JellyForge-backups'/('compact-notebook-'+datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
backup.mkdir(parents=True)
for n in files:shutil.copy2(root/n,backup/n)
for n in files:(root/n).write_text(s[n],encoding='utf-8')
print('Updated compact notebook and offline guide. Backups:',backup)
