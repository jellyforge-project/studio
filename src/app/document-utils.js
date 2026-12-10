// Bear treats single newlines as visible line breaks. Keep text after a list
// outside the list when it is unindented, without changing fenced code or math.
function preserveExtraBlankLines(src,lineMap){
  const lines=src.split('\n'),out=[],mapped=[];let current=0;const emit=(line,offset=0)=>{out.push(line);if(lineMap)mapped.push(lineMap[current]+offset)};let fence=null,mathBlock=false;
  for(let i=0;i<lines.length;i++){
    current=i;const line=lines[i],trim=line.trim(),f=/^ {0,3}(`{3,}|~{3,})/.exec(line);
    if(fence){emit(line);if(f&&f[1][0]===fence[0]&&f[1].length>=fence.length)fence=null;continue;}
    if(f){fence=f[1];emit(line);continue;}
    if(mathBlock){emit(line);if(trim==='$$')mathBlock=false;continue;}
    if(/^\s*\$\$/.test(line)){emit(line);if(!/^\s*\$\$.*\$\$\s*$/.test(line))mathBlock=true;continue;}
    if(!trim){
      let j=i;while(j+1<lines.length&&!lines[j+1].trim())j++;
      const count=j-i+1;
      // A single empty line is the usual Markdown paragraph break.
      // Every additional intentional empty line becomes a visible spacer.
      emit('');
      for(let n=1;n<count;n++){current=i+n;emit('{{space}}');emit('');}
      i=j;continue;
    }
    emit(line);
  }
  if(lineMap){lineMap.length=mapped.length;for(let i=0;i<mapped.length;i++)lineMap[i]=mapped[i];}
  return out.join('\n');
}
function normalizeBearLines(src,lineMap){
  let out=[],mapped=[], fence=null, blockMath=false, prevList=false;
  let current=-1;const emit=(line,offset=0)=>{out.push(line);if(lineMap)mapped.push(lineMap[current]+offset)};
  for(const line of src.split('\n')){
    current++;
    const trimmed=line.trim();
    const f=/^ {0,3}(`{3,}|~{3,})/.exec(line);
    if(fence){emit(line);if(f&&f[1][0]===fence[0]&&f[1].length>=fence.length)fence=null;prevList=false;continue;}
    if(f){fence=f[1];emit(line);prevList=false;continue;}
    if(blockMath){emit(line);if(trimmed==='$$')blockMath=false;prevList=false;continue;}
    if(/^\s*\$\$/.test(line)){emit(line);if(!/^\s*\$\$.*\$\$\s*$/.test(line))blockMath=true;prevList=false;continue;}
    const list=/^ {0,3}(?:[-+*]|\d+[.)])\s+/.test(line);
    // Bear can collapse a standalone highlighted takeaway into the final list line.
    // Only detach a complete highlighted sentence following sentence punctuation.
    const attached=list&&/^(.*[.!?])\s+(==[^=\n]+[.!?]==)\s*$/.exec(line);
    if(attached){emit(attached[1]);emit('');emit(attached[2],line.indexOf(attached[2]));emit('');prevList=false;continue;}
    // Bear can also indent the standalone highlight as if it were part of the list.
    if(prevList&&/^==[^=\n]+==\s*$/.test(trimmed)){
      emit('');emit(trimmed,line.indexOf(trimmed));emit('');prevList=false;continue;
    }
    const normal=/^\S/.test(line)&&!list;
    if(prevList&&normal&&!/^ {0,3}(?:#\s|>|---\s*$)/.test(line))emit('');
    emit(line);
    if(trimmed)prevList=list;
  }
  if(lineMap){lineMap.length=mapped.length;for(let i=0;i<mapped.length;i++)lineMap[i]=mapped[i];}
  return out.join('\n');
}
// Keep original textarea positions through tag removal and inserted layout lines.
function prepareSource(raw,showTags){
  let src=raw, map=Array.from({length:raw.length+1},(_,i)=>i);
  function replaceTracked(regex,replacement){
    let next='', positions=[], start=0;
    for(const m of src.matchAll(regex)){
      next+=src.slice(start,m.index)+replacement;
      for(let j=start;j<m.index;j++)positions.push(map[j]);
      for(let j=0;j<replacement.length;j++)positions.push(map[m.index]);
      start=m.index+m[0].length;
    }
    next+=src.slice(start);for(let j=start;j<map.length;j++)positions.push(map[j]);src=next;map=positions;
  }
  replaceTracked(/^\uFEFF/g,'');replaceTracked(/\r\n?|[\u2028\u2029]/g,'\n');replaceTracked(/\u00a0/g,' ');
  if(!showTags)replaceTracked(/^\s*#(?!#|\s)[^\n]+(?:\n|$)/gm,'');
  const lineMap=[map[0]??0];
  for(let i=0;i<src.length;i++)if(src[i]==='\n')lineMap.push(map[i+1]??raw.length);
  const normalized=normalizeBearLines(preserveExtraBlankLines(src,lineMap),lineMap);
  const starts=[0];for(let i=0;i<normalized.length;i++)if(normalized[i]==='\n')starts.push(i+1);
  function originalPosition(offset){
    let lo=0,hi=starts.length;
    while(lo+1<hi){const mid=(lo+hi)>>1;if(starts[mid]<=offset)lo=mid;else hi=mid;}
    return lineMap[lo]??raw.length;
  }
  return {src,normalized,originalPosition};
}
