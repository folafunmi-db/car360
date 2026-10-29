/** Re-encode Meshopt streams without touching scene structure or decoded data.
 * Usage: node scripts/repack-model-lossless.mjs input.glb output.glb report.json
 */
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import {MeshoptDecoder as previousDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const [input,output,reportPath]=process.argv.slice(2);
if(!input||!output||!reportPath||input===output)throw Error('Provide separate input, output and report paths.');
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready,previousDecoder.ready]);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const bytes=await readFile(input),length=bytes.readUInt32LE(12);
if(bytes.readUInt32LE(0)!==0x46546c67||bytes.readUInt32LE(4)!==2)throw Error('Expected GLB 2.0.');
const originalDoc=JSON.parse(bytes.subarray(20,20+length)),doc=structuredClone(originalDoc),binary=bytes.subarray(28+length);
function structureHash(document){
 const value=structuredClone(document);delete value.buffers[0].byteLength;
 for(const view of value.bufferViews){const ext=view.extensions?.EXT_meshopt_compression;if(ext){delete ext.byteLength;delete ext.byteOffset;}}
 return hash(JSON.stringify(value));
}
const chunks=[],views=[];let offset=0;
for(const [index,view] of doc.bufferViews.entries()){
 const ext=view.extensions?.EXT_meshopt_compression;
 if(!ext||ext.buffer!==0||view.buffer===0)throw Error('Only external-fallback Meshopt views are supported; input was left untouched.');
 const source=binary.subarray(ext.byteOffset,ext.byteOffset+ext.byteLength),raw=new Uint8Array(ext.count*ext.byteStride);
 previousDecoder.decodeGltfBuffer(raw,ext.count,ext.byteStride,source,ext.mode,ext.filter);
 // Filters can be lossy on re-encoding. This tool only handles unfiltered input.
 if(ext.filter&&ext.filter!=='NONE')throw Error('Filtered input is not supported.');
 let best={name:'original',bytes:source};
 if(ext.mode==='ATTRIBUTES')for(const level of [2,3]){
  const candidate=MeshoptEncoder.encodeVertexBufferLevel(raw,ext.count,ext.byteStride,level,1);
  const decoded=new Uint8Array(raw.length);MeshoptDecoder.decodeGltfBuffer(decoded,ext.count,ext.byteStride,candidate,ext.mode);
  if(!Buffer.from(decoded).equals(Buffer.from(raw)))throw Error(`Decoded bytes changed in view ${index}.`);
  if(candidate.length<best.bytes.length)best={name:`Meshopt 1.3.0 / vertex v1 / level ${level}`,bytes:candidate};
 }
 const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}
 ext.byteOffset=offset;ext.byteLength=best.bytes.length;chunks.push(best.bytes);offset+=best.bytes.length;
 views.push({index,mode:ext.mode,count:ext.count,stride:ext.byteStride,originalBytes:source.length,outputBytes:best.bytes.length,decodedSha256:hash(raw),identical:true,encoder:best.name});
}
const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}
doc.buffers[0].byteLength=offset;
if(structureHash(originalDoc)!==structureHash(doc))throw Error('Scene structure changed.');
let json=Buffer.from(JSON.stringify(doc));const jsonPad=(4-json.length%4)%4;if(jsonPad)json=Buffer.concat([json,Buffer.alloc(jsonPad,32)]);
const bin=Buffer.concat(chunks),result=Buffer.alloc(28+json.length+bin.length);
result.writeUInt32LE(0x46546c67,0);result.writeUInt32LE(2,4);result.writeUInt32LE(result.length,8);result.writeUInt32LE(json.length,12);result.writeUInt32LE(0x4e4f534a,16);json.copy(result,20);result.writeUInt32LE(bin.length,20+json.length);result.writeUInt32LE(0x004e4942,24+json.length);bin.copy(result,28+json.length);
// Validate the final assembled file as well as every trial stream.
for(const [index,view] of doc.bufferViews.entries()){
 const e=view.extensions.EXT_meshopt_compression,decoded=new Uint8Array(e.count*e.byteStride);
 MeshoptDecoder.decodeGltfBuffer(decoded,e.count,e.byteStride,bin.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);
 if(hash(decoded)!==views[index].decodedSha256)throw Error('Final payload mismatch.');
}
function benchmark(document,data,decoder){
 const samples=[];
 for(let iteration=0;iteration<7;iteration++){
  const start=performance.now();
  for(const v of document.bufferViews){const e=v.extensions.EXT_meshopt_compression;decoder.decodeGltfBuffer(new Uint8Array(e.count*e.byteStride),e.count,e.byteStride,data.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);}
  if(iteration)samples.push(performance.now()-start);
 }
 return {meanMs:samples.reduce((a,b)=>a+b,0)/samples.length,samples};
}
const report={model:'engine',encoder:'meshoptimizer 1.3.0',originalSha256:hash(bytes),optimizedSha256:hash(result),originalBytes:bytes.length,optimizedBytes:result.length,savedBytes:bytes.length-result.length,savedPercent:(1-result.length/bytes.length)*100,structureSha256:structureHash(doc),views,decodeBenchmark:{note:'Node.js CPU-only microbenchmark; excludes download, textures, GPU upload and first frame. Not an FPS measurement.',original:benchmark(originalDoc,binary,previousDecoder),optimized:benchmark(doc,bin,MeshoptDecoder)}};
await writeFile(output,result);await writeFile(reportPath,JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({originalBytes:report.originalBytes,optimizedBytes:report.optimizedBytes,savedPercent:report.savedPercent,identical:true}));
