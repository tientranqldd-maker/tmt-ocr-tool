// Page-level comparison: confidence is not accuracy; only a verified reference measures error.
export function canonical(value){return String(value??'').normalize('NFC').replace(/\s+/gu,' ').trim();}
export function editDistance(a,b,maxWork=25_000_000){
  let start=0;while(start<a.length&&start<b.length&&a[start]===b[start])start++;
  let ea=a.length,eb=b.length;while(ea>start&&eb>start&&a[ea-1]===b[eb-1]){ea--;eb--;}
  a=a.slice(start,ea);b=b.slice(start,eb);if(!a.length||!b.length)return a.length+b.length;
  if(a.length*b.length>maxWork)return null;
  if(a.length<b.length)[a,b]=[b,a];let prev=Uint32Array.from({length:b.length+1},(_,i)=>i),cur=new Uint32Array(b.length+1);
  for(let i=1;i<=a.length;i++){cur[0]=i;for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));[prev,cur]=[cur,prev];}
  return prev[b.length];
}
export function numbers(text){return canonical(text).match(/\d+(?:[.,:/-]\d+)*/gu)||[];}
export function compareText(reference,hypothesis){const a=canonical(reference),b=canonical(hypothesis),ca=Array.from(a),cb=Array.from(b),wa=a?a.split(' '):[],wb=b?b.split(' '):[];const c=editDistance(ca,cb),w=editDistance(wa,wb);return {referenceChars:ca.length,referenceWords:wa.length,characterErrors:c,wordErrors:w,cer:ca.length&&c!==null?c/ca.length:null,wer:wa.length&&w!==null?w/wa.length:null,numbersMatch:JSON.stringify(numbers(a))===JSON.stringify(numbers(b))};}
export function compareCandidates(items){const first=items[0];if(!first)return [];return items.slice(1).map(item=>{const metrics=compareText(first.text,item.text);return {left:first.engine,right:item.engine,characterDifference:metrics.cer,numbersMatch:metrics.numbersMatch};});}
export function paddleLines(items,width,height){return (Array.isArray(items)?items:[]).flatMap(i=>{if(typeof i?.text!=='string'||!i.text.trim()||!Array.isArray(i.poly)||i.poly.length<4)return [];const xs=i.poly.map(p=>Number(p?.[0])),ys=i.poly.map(p=>Number(p?.[1]));if(![...xs,...ys].every(Number.isFinite))return [];const clamp=(v,max)=>Math.max(0,Math.min(max,v));const bbox={x0:clamp(Math.min(...xs),width),x1:clamp(Math.max(...xs),width),y0:clamp(Math.min(...ys),height),y1:clamp(Math.max(...ys),height)};if(bbox.x1<=bbox.x0||bbox.y1<=bbox.y0)return [];const confidence=Number.isFinite(i.score)&&i.score>=0&&i.score<=1?i.score*100:null;return [{text:i.text.normalize('NFC'),bbox,confidence,granularity:'line'}];});}
// Estimate slight scan tilt from the variance of horizontal ink projections.
// Return zero for weak/ambiguous evidence; never rotate the source file.
export function estimateSkew(gray,width,height){if(width<40||height<40||gray.length!==width*height)return 0;const pts=[];let dark=0;for(let y=4;y<height-4;y+=2)for(let x=4;x<width-4;x+=2){if(gray[y*width+x]<125){dark++;if(dark<=60000)pts.push([x-width/2,y-height/2]);}}if(pts.length<150||dark>width*height*.12||dark>60000)return 0;
  const scores=[];for(let angle=-4;angle<=4.001;angle+=.5){const tan=Math.tan(angle*Math.PI/180),bins=new Uint32Array(Math.ceil(height+width*.16)+8),offset=bins.length/2;for(const [x,y] of pts){const row=Math.round(y-tan*x+offset);if(row>=0&&row<bins.length)bins[row]++;}scores.push({angle,score:bins.reduce((s,n)=>s+n*n,0)});}
  const zero=scores.find(x=>x.angle===0),best=scores.reduce((a,b)=>a.score>=b.score?a:b);if(Math.abs(best.angle)>=4||Math.abs(best.angle)<.5||best.score<zero.score*1.18)return 0;return -best.angle;
}
