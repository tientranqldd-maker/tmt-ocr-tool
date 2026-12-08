// Conservative quality checks: never invent or spell-correct source words.
export function textQuality(value){
  const text=String(value||'').normalize('NFC').trim();
  const tokens=text.match(/\p{L}+/gu)||[];
  const singles=tokens.filter(t=>[...t].length===1).length;
  const letters=(text.match(/[\p{L}\p{N}]/gu)||[]).length;
  const bad=(text.match(/[\uFFFD\u0000-\u0008\uE000-\uF8FF]/g)||[]).length;
  const fragmentation=tokens.length?singles/tokens.length:0;
  const reasons=[];
  if(letters<30)reasons.push('SPARSE_TEXT');
  if(bad>0)reasons.push('INVALID_GLYPHS');
  if(tokens.length>=10&&fragmentation>=0.28)reasons.push('FRAGMENTED_TEXT');
  if(letters/Math.max(1,text.replace(/\s/g,'').length)<0.65)reasons.push('LOW_LETTER_RATIO');
  return {usable:reasons.length===0,reasons,letters,fragmentation};
}
export function reconstructNative(items){
  let text='',previous=null;
  for(const item of items){
    const s=String(item.text||'').normalize('NFC');
    if(!s.trim()){if(item.eol&&text)text=text.trimEnd()+'\n';else if(text&&!/\s$/u.test(text))text+=' ';continue;}
    const b=item.bbox;
    if(previous&&b&&previous.bbox){
      const a=previous.bbox,h=Math.max(1,Math.min(a.y1-a.y0,b.y1-b.y0));
      const lineBreak=previous.eol||Math.abs(b.y1-a.y1)>h*.65||b.x0<a.x0-h;
      const gap=b.x0-a.x1;
      if(lineBreak)text=text.trimEnd()+'\n';
      else if(!/\s$/u.test(text)&&!/^\s/u.test(s)){
        // Join only adjacent glyph fragments with an unusually small geometric gap.
        const fragment=[...previous.text.trim()].length===1||[...s.trim()].length===1;
        if(!fragment||gap>h*.16||gap< -h*.4)text+=' ';
      }
    }else if(text&&!/\s$/u.test(text))text+=' ';
    text+=s;previous=item;
  }
  return text.trim();
}
export function candidateScore(data){const q=textQuality(data?.text);return (Number.isFinite(data?.confidence)?data.confidence:0)-(q.reasons.includes('FRAGMENTED_TEXT')?20:0)-(q.reasons.includes('INVALID_GLYPHS')?30:0)+(q.letters?0:-100);}
export function betterCandidate(a,b){return b&&String(b.text||'').trim()&&candidateScore(b)>candidateScore(a)+2?b:a;}
export function effectiveText(p){return p?.edited===true?String(p.editedText??''):String(p?.text??'');}
export function findPages(jobs,query){const q=String(query||'').trim().normalize('NFC').toLocaleLowerCase('vi');if(!q)return [];return jobs.flatMap(j=>(j.pages||[]).filter(p=>p.status==='ok'&&effectiveText(p).normalize('NFC').toLocaleLowerCase('vi').includes(q)).map(p=>({id:j.id,page:p.page})));}
// Coordinate-based row and gap reconstruction. This is NOT a verified table grid.
export function layoutTSV(words){
  const items=(words||[]).filter(w=>w.text?.trim()&&w.bbox&&['x0','x1','y0','y1'].every(k=>Number.isFinite(w.bbox[k]))).map(w=>({...w,...w.bbox}));
  if(!items.length)return '';
  const heights=items.map(w=>Math.max(1,w.y1-w.y0)).sort((a,b)=>a-b),h=heights[Math.floor(heights.length/2)];
  const rows=[];for(const w of items.sort((a,b)=>(a.y0+a.y1)-(b.y0+b.y1)||a.x0-b.x0)){const y=(w.y0+w.y1)/2;let row=rows.at(-1);if(!row||Math.abs(y-row.y)>h*.55){row={y,items:[]};rows.push(row);}row.items.push(w);}
  return rows.map(row=>{let prev=null,out='';for(const w of row.items.sort((a,b)=>a.x0-b.x0)){if(prev)out+=w.x0-prev.x1>h*1.7?'\t':w.x0-prev.x1<h*.12&&([...w.text.trim()].length===1||[...prev.text.trim()].length===1)?'':' ';out+=w.text.replace(/[\t\r\n]+/g,' ');prev=w;}return out.split('\t').map(cell=>/^[=+@-]/.test(cell.trimStart())?"'"+cell:cell).join('\t');}).join('\n');
}
