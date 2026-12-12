"""Lossless extraction and reconstruction of inline Studio source blocks."""
import argparse
import json
import re
import zipfile
import os
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / 'docs/studio.html'
SOURCE = ROOT / 'src'
BLOCK = re.compile(rb'<(script|style)\b([^>]*)>(.*?)</\1\s*>', re.I | re.S)
MARK = re.compile(rb'@@JF_BLOCK:([a-zA-Z0-9_/.-]+)@@')
SCRIPT_NAMES = ['vendor/marked.js','vendor/katex.js','app/core.js','app/toolbar.js','app/importers.js','app/welcome.js','app/visual-edit.js','app/visual-toolbar.js','app/font-ready.js','app/visual-scope.js']

def split(data):
    blocks = {}; counts = {'script':0, 'style':0}
    def replace(m):
        kind = m[1].decode().lower(); i = counts[kind]; counts[kind] += 1
        if kind == 'script': name = SCRIPT_NAMES[i]
        else:
            ident = re.search(rb'\bid="([\w-]+)"',m[2]); name = f'styles/{i:02d}-{ident[1].decode() if ident else "base"}.css'
        blocks[name] = m[3]
        return m[0][:m.start(3)-m.start()] + b'@@JF_BLOCK:' + name.encode() + b'@@' + m[0][m.end(3)-m.start():]
    template = BLOCK.sub(replace,data)
    if counts != {'script':10,'style':16}: raise ValueError(f'Unexpected block count: {counts}')
    return template, blocks

def build():
    template = (SOURCE/'studio.template.html').read_bytes()
    def replace(m):
        path = (SOURCE/m[1].decode()).resolve()
        if not path.is_relative_to(SOURCE.resolve()): raise ValueError('Invalid source path')
        return path.read_bytes()
    return MARK.sub(replace, template)

def mission_content():
    data=json.loads((ROOT/"content/missions.json").read_text(encoding="utf-8"))
    if [m['id'] for m in data] != ['first','markup','math','paper','chaos','offline']:
        raise ValueError('Keep existing mission IDs and order.')
    for m in data:
        ids=[o['id'] for o in m['objectives']]
        if not ids or len(ids)!=len(set(ids)) or any(type(i) is not int or i<0 for i in ids):
            raise ValueError('Mission objective IDs must be unique nonnegative integers.')
        for o in m['objectives']:
            if o.get('detection',{}).get('rule') not in ['appearance.changed', 'appearance.colorChanged', 'appearance.fontChanged', 'appearance.headerOrFooterChanged', 'appearance.marginsChanged', 'appearance.paperSizeChanged', 'document.new', 'document.titleChanged', 'editor.redo', 'editor.undo', 'import.markdownSucceeded', 'import.projectSucceeded', 'markdown.blockquote', 'markdown.codeBlock', 'markdown.emphasis', 'markdown.h1', 'markdown.h2', 'markdown.horizontalRule', 'markdown.orderedList', 'markdown.strong', 'markdown.table', 'markdown.unorderedList', 'math.display', 'math.fraction', 'math.inline', 'math.integralOrSum', 'math.matrix', 'math.radical', 'math.superAndSubscript', 'offline.active', 'offline.edited', 'offline.exportRequested', 'offline.mathRendered', 'preview.multiplePages', 'print.requested', 'project.exportRequested', 'sample.loaded', 'search.matchFound', 'search.replaced']: raise ValueError('Unknown detection rule')
            if not all(isinstance(o[k],str) for k in ('task','hint','example')):
                raise ValueError('Objective text must be strings.')
    return ("window.JellyLabContent = "+json.dumps(data, ensure_ascii=True)+";\n").encode()

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('action',choices=['extract','build','check']); args=parser.parse_args()
    shared = [('app/first-dive.js','first-dive.js'),('styles/first-dive.css','first-dive.css')]
    if args.action=='extract':
        if SOURCE.exists(): raise SystemExit('src already exists; refusing to overwrite')
        template,blocks=split(TARGET.read_bytes()); SOURCE.mkdir(); (SOURCE/'studio.template.html').write_bytes(template)
        for name,data in blocks.items():
            path=SOURCE/name; path.parent.mkdir(parents=True,exist_ok=True); path.write_bytes(data)
    elif args.action=='build':
        data=build(); TARGET.write_bytes(data)
        (TARGET.parent/"missions-content.js").write_bytes(mission_content())
        for source, dest in shared: (TARGET.parent/dest).write_bytes((SOURCE/source).read_bytes())
        archive=ROOT/'docs/JellyForge-offline.zip'
        if archive.exists():
            with zipfile.ZipFile(archive) as old:
                if old.read('studio.html')==data: return
                fd, name=tempfile.mkstemp(dir=archive.parent,suffix='.zip'); os.close(fd)
                try:
                    with zipfile.ZipFile(name,'w') as new:
                        for entry in old.infolist():
                            new.writestr(entry,data if entry.filename=='studio.html' else old.read(entry))
                except Exception:
                    os.unlink(name); raise
            os.replace(name,archive)
    else:
        if (TARGET.parent/"missions-content.js").read_bytes()!=mission_content(): raise SystemExit("Mission content differs; run build.")
        for source, dest in shared:
            if (SOURCE/source).read_bytes()!=(TARGET.parent/dest).read_bytes(): raise SystemExit('Generated tour asset differs; run build.')
        if build()!=TARGET.read_bytes(): raise SystemExit('Generated HTML differs; run build and review changes.')
        print('PASS: standalone HTML matches source exactly')
if __name__=='__main__': main()
