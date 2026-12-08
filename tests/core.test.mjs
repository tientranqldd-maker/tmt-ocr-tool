import {test} from 'node:test';import assert from 'node:assert/strict';import {usefulText,cacheKey,pageText,documentStatus,normalizedSize,safeError} from '../web/core.mjs';
test('native text heuristic preserves Vietnamese and rejects sparse text',()=>{assert.equal(usefulText('CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM. Độc lập, Tự do, Hạnh phúc. Công văn về quản lý tài liệu.'),true);assert.equal(usefulText('12'),false);assert.equal(usefulText('�'.repeat(90)),false);});
test('cache identity covers every reading setting',()=>{const o={lang:'vie',mode:'auto',dpi:300,pre:'gray',qr:true};for(const [k,v] of Object.entries({lang:'eng',mode:'ocr',dpi:200,pre:'none',qr:false}))assert.notEqual(cacheKey('abc',o),cacheKey('abc',{...o,[k]:v}));assert.notEqual(cacheKey('abc',o),cacheKey('def',o));});
test('export marks unread pages instead of inventing content',()=>assert.match(pageText([{page:1,status:'ok',text:'Văn bản'},{page:2,status:'error',error:'Error'}]),/CHƯA ĐỌC/));
test('document states distinguish stopped and partial failures',()=>{assert.equal(documentStatus([{status:'ok'}],1).state,'done');assert.equal(documentStatus([{status:'ok'},{status:'error'}],2).state,'partial');assert.equal(documentStatus([{status:'ok'}],2).state,'stopped');});
test('image pixel limit',()=>{const s=normalizedSize(8000,8000);assert.ok(s.width*s.height<=16000000);assert.throws(()=>normalizedSize(0,1));});
test('log error codes never contain raw document content',()=>assert.equal(safeError({name:'text\nprivate'}),'Error'));

test('unprocessed pages remain visible in partial text export',()=>assert.match(pageText([{page:1,status:'ok',text:'Test'}],3),/Trang 3 ---\n\[CHƯA ĐỌC/));
