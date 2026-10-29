import {mkdir,copyFile} from 'node:fs/promises';
const runtime=new URL('../public/hand-tracking/runtime/',import.meta.url);
const source=new URL('../node_modules/@mediapipe/tasks-vision/',import.meta.url);
await mkdir(new URL('wasm/',runtime),{recursive:true});
await copyFile(new URL('vision_bundle.cjs',source),new URL('vision_bundle.js',runtime));
for(const file of ['vision_wasm_internal.js','vision_wasm_internal.wasm','vision_wasm_nosimd_internal.js','vision_wasm_nosimd_internal.wasm'])await copyFile(new URL('wasm/'+file,source),new URL('wasm/'+file,runtime));
