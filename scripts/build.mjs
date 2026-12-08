import { buildPaddle } from './build-paddle.mjs';
import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
const dist='dist'; await rm(dist,{recursive:true,force:true}); await cp('web',dist,{recursive:true});
const vendor=join(dist,'vendor'); await mkdir(vendor,{recursive:true});
async function copy(src,dest){await mkdir(join(vendor,dest,'..'),{recursive:true}); await cp(join('node_modules',src),join(vendor,dest),{recursive:true});}
for (const name of ['pdf.min.mjs','pdf.worker.min.mjs']) await copy('pdfjs-dist/build/'+name,'pdf/'+name);
for (const name of ['cmaps','standard_fonts']) await copy('pdfjs-dist/'+name,'pdf/'+name);
for (const name of ['tesseract.min.js','worker.min.js']) await copy('tesseract.js/dist/'+name,'ocr/'+name);
const core=await readdir('node_modules/tesseract.js-core');
for(const name of core.filter(n=>/\.wasm(?:\.js)?$/.test(n))) await copy('tesseract.js-core/'+name,'ocr/core/'+name);
for(const name of ['tesseract-core.wasm.js','tesseract-core-simd.wasm.js','tesseract-core-lstm.wasm.js','tesseract-core-simd-lstm.wasm.js']) await stat(join(vendor,'ocr/core',name));
for(const lang of ['vie','eng']) await copy(`@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`,`ocr/lang/${lang}.traineddata.gz`);
await copy('jsqr/dist/jsQR.js','qr/jsQR.js');
for(const [pkg,dest] of [['pdfjs-dist','pdf'],['tesseract.js','ocr'],['tesseract.js-core','ocr/core'],['jsqr','qr'],['@tesseract.js-data/vie','ocr/lang/vie'],['@tesseract.js-data/eng','ocr/lang/eng']]){
 const files=await readdir('node_modules/'+pkg); for(const file of files.filter(n=>/^(license|notice|copying)(\.|$)/i.test(n))) await copy(pkg+'/'+file,dest+'/'+file);
}
await buildPaddle(dist);
// Cloudflare Workers Static Assets: validate the free-tier asset limits before deploy.
let count=0, largest=0;
async function validateAssets(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const path=join(dir,entry.name);
  if(entry.isDirectory()){await validateAssets(path);continue;}
  if(!entry.isFile())throw Error('Unexpected asset type: '+path);
  const size=(await stat(path)).size;
  if(size>25*1024*1024)throw Error('Asset exceeds 25 MiB: '+path);
  count++;largest=Math.max(largest,size);
 }
}
await validateAssets(dist);
if(count>20000)throw Error('More than 20000 asset files: '+count);
console.log('Built dist/ with same-origin OCR assets: '+count+' files, largest '+largest+' bytes.');
