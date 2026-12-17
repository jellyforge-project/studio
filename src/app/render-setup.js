
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let errors=0;
function math(tex,display){try{return katex.renderToString(tex.trim(),{output:'mathml',displayMode:display,throwOnError:true,trust:false,strict:'ignore'})}catch(e){errors++;return '<span class="matherror">'+esc(tex)+'</span>'}}
const calloutLabels={note:'Note',tip:'Tip',important:'Important',warning:'Warning',caution:'Caution',info:'Info',example:'Example'};
marked.use({gfm:true,breaks:true,renderer:{
blockquote(token){
  // Marked has already removed quote prefixes, including those in multi-line math.
  const match=/^\[!([a-z]+)\][ \t]*([^\n]*)(?:\n|$)/i.exec(token.text||'');
  if(!match)return false;
  const type=match[1].toLowerCase();
  if(!Object.hasOwn(calloutLabels,type))return false;
  const title=match[2].trim();
  const body=token.text.slice(match[0].length);
  return '<section class="callout callout-'+type+'"><div class="callout-title">'+
    (title?marked.parseInline(title):calloutLabels[type])+
    '</div><div class="callout-body">'+marked.parse(body)+'</div></section>\n';
},html(token){return esc(token.text||token.raw||'')},image(token){
  const raw=String(token.href||'').trim();
  const isLibrary=/^studio:\/\/image\/[a-z0-9_-]+$/i.test(raw);
  const safe=isLibrary||/^data:image\/(?:png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(raw);
  if(!safe)return '<span class="matherror">[Unsupported image: '+esc(token.text||'attachment')+']</span>';
  const id=isLibrary?raw.split('/').pop():null,record=id?imageStore[id]:null;
  if(isLibrary&&!record)return '<span class="matherror">[Missing image from library: '+esc(id)+'. Open the project file.]</span>';
  let alt=String(token.text||record?.name||'Diagram'),size='80%',align='center';
  const parts=alt.split('|').map(p=>p.trim());alt=parts.shift()||record?.name||'Diagram';
  for(const part of parts){if(/^\d{1,3}%$/.test(part))size=Math.max(20,Math.min(100,parseInt(part)))+'%';else if(/^(left|center|right)$/i.test(part))align=part.toLowerCase();}
  // Named library image metadata is authoritative, so edits immediately affect existing references.
  // The short Markdown reference is just an identifier, not a frozen layout configuration.
  if(record){size=Math.max(20,Math.min(100,Number(record.width)||45))+'%';align=/^(left|center|right)$/.test(record.align)?record.align:'center';}
  const caption=record?(record.description||''):alt;
  const src=record?record.data:raw;
  if(!validImage46(src))return '<span class="matherror">[Image blocked: use a local image file.]</span>';
  const side=(align==='left'||align==='right')?' data-side="'+align+'"':'';
  return '<span class="studio-image" data-record="'+(id||'')+'" style="width:'+size+'"'+side+' data-width="'+size+'"><img src="'+esc(src)+'" alt="'+esc(alt)+'" decoding="async">'+(caption?'<span class="studio-image-caption">'+esc(caption)+'</span>':'')+'</span>';
},link(token){const href=String(token.href||''),label=this.parser.parseInline(token.tokens);return /^https?:\/\/[^\s<>]+$/i.test(href)?'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>':'<span>'+label+'</span>'}},extensions:[
{name:'manualLayout',level:'block',start(src){let m=/\{\{(?:space|pagebreak)\}\}/.exec(src);return m?.index},tokenizer(src){let m=/^ {0,3}\{\{(space|pagebreak)\}\}[ \t]*(?:\n|$)/.exec(src);if(m)return {type:'manualLayout',raw:m[0],kind:m[1]}},renderer(t){return t.kind==='space'?'<div class="manual-space" aria-hidden="true"></div>\n':'<div class="manual-break" aria-hidden="true"></div>\n'}},
{name:'blockMath',level:'block',start(src){let i=src.indexOf('$$');return i<0?undefined:i},tokenizer(src){const m=/^ {0,3}\$\$\s*\n?([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(src);if(m)return {type:'blockMath',raw:m[0],tex:m[1]}},renderer(t){return '<div class="mathblock">'+math(t.tex,true)+'</div>\n'}},
{name:'inlineMath',level:'inline',start(src){let i=src.indexOf('$');return i<0?undefined:i},tokenizer(src){const m=/^\$(?!\$)((?:\\.|[^$\n\\])+?)\$(?!\$)/.exec(src);if(m)return {type:'inlineMath',raw:m[0],tex:m[1]}},renderer(t){return '<span class="mathinline">'+math(t.tex,false)+'</span>'}},
{name:'wiki',level:'inline',start(src){return src.indexOf('[[')},tokenizer(src){let m=/^\[\[([^\]\n]+)\]\]/.exec(src);if(m)return {type:'wiki',raw:m[0],label:m[1].split('|').pop()}},renderer(t){return esc(t.label)}},
{name:'highlight',level:'inline',start(src){return src.indexOf('==')},tokenizer(src){let m=/^==([^\n]+?)==/.exec(src);if(m)return {type:'highlight',raw:m[0],text:m[1]}},renderer(t){return '<mark>'+esc(t.text)+'</mark>'}}
]});
let SAMPLE="# Academic Notes: Motion and Energy\n\n## Lesson 1: Constant acceleration\n\nVelocity describes how position changes over time.\n\n$$\nv(t)=v_0+at\n$$\n\n> [!EXAMPLE] Worked example\n> A cart starts from rest with acceleration $2\\,\\text{m/s}^2$.\n> After three seconds, $v=0+2(3)=6\\,\\text{m/s}$.\n\n| Quantity | Symbol | Unit |\n|:---|:---:|:---:|\n| Velocity | $v$ | m/s |\n| Acceleration | $a$ | m/s\u00b2 |\n\n## Lesson 2: Energy\n\n$$\nK=\\frac12mv^2\n$$\n\n> [!TIP] Key idea\n> Kinetic energy depends on the square of speed.\n\n```matlab\nm = 2;\nv = 6;\nK = 0.5*m*v^2;\n```\n";
