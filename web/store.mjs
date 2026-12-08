let promise;
function db(){if(!promise)promise=new Promise((resolve,reject)=>{const req=indexedDB.open('tmt-ocr-results',1);req.onupgradeneeded=()=>req.result.createObjectStore('results');req.onsuccess=()=>resolve(req.result);req.onerror=()=>{promise=null;reject(req.error);};req.onblocked=()=>{promise=null;reject(Error('Kho OCR đang bị khóa'));};});return promise;}
async function op(mode,action){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('results',mode);let value;const req=action(tx.objectStore('results'));req.onsuccess=()=>value=req.result;tx.oncomplete=()=>resolve(value);tx.onabort=tx.onerror=()=>reject(tx.error||req.error||Error('Lỗi bộ nhớ OCR'));});}
export const getCache=key=>op('readonly',s=>s.get(key));
export const putCache=(key,value)=>op('readwrite',s=>s.put(value,key));
export const clearCache=()=>op('readwrite',s=>s.clear());
