import { PaddleOCR } from '@paddleocr/paddleocr-js';
// URLs refer to assets mirrored by the build, not external OCR services.
export function createPaddle(base){const u=(s)=>new URL(s,base).href;return PaddleOCR.create({lang:'vi',ocrVersion:'PP-OCRv6',textDetectionModelName:'PP-OCRv6_small_det',textRecognitionModelName:'PP-OCRv6_small_rec',textDetectionModelAsset:{url:u('det.tar')},textRecognitionModelAsset:{url:u('rec.tar')},worker:true,ortOptions:{backend:'wasm',wasmPaths:u('ort/'),numThreads:1,simd:true}});}
