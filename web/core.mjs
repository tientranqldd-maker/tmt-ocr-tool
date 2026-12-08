import { effectiveText } from './pro.mjs';
export const VERSION='3.0.0';
export const MAX_PIXELS=16_000_000;
export function usefulText(s){const t=String(s||'').trim(); const nonspace=t.replace(/\s/g,'');return nonspace.length>=60 && (t.match(/[\p{L}\p{N}]/gu)||[]).length>=0.72*nonspace.length && (t.match(/[\uFFFD\u0000-\u0008]/g)||[]).length<3;}
export function cacheKey(hash,opts){return JSON.stringify([VERSION,hash,opts.lang,opts.mode,opts.dpi,opts.pre,opts.qr,!!opts.deskew]);}
export function pageText(pages,total=pages.length){const byPage=new Map(pages.map(p=>[p.page,p]));return Array.from({length:total},(_,i)=>byPage.get(i+1)||{page:i+1,status:'pending',error:'Chưa xử lý'}).map(p=>`--- Trang ${p.page} ---\n${p.status==='ok'?effectiveText(p):`[CHƯA ĐỌC: ${p.error||p.status}]`}`).join('\n\n');}
export function normalizedSize(w,h,max=MAX_PIXELS){if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)throw Error('Kích thước ảnh không hợp lệ');const scale=Math.min(1,Math.sqrt(max/(w*h)));return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale))};}
export function safeError(e){const m=String(e?.message||'');if(/^(?:OCR_(INIT|PAGE)_TIMEOUT|PADDLE_[A-Z_]+)$/.test(m))return m;const s=String(e?.name||'Error');return /^[a-zA-Z0-9_ -]{1,40}$/.test(s)?s:'Error';}
export function documentStatus(pages,total){const ok=pages.filter(p=>p.status==='ok').length,failed=pages.filter(p=>p.status==='error').length;return {ok,failed,total,state:ok===total&&total>0?'done':failed?'partial':'stopped'};}
