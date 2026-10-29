import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {MeshoptDecoder} from '../lib/meshopt-decoder.mjs';
import report from '../docs/benchmarks/engine-lossless.json' with {type:'json'};

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
test('optimized V6 preserves original decoded data, scene, inventory and texture files',async()=>{
 const root=new URL('../public/models/engine/',import.meta.url);
 const bytes=await readFile(new URL('model.glb',root));
 assert.equal(hash(bytes),report.optimizedSha256);
 assert.equal(bytes.length,report.optimizedBytes);
 assert.ok(bytes.length<report.originalBytes);
 assert.equal(hash(await readFile(new URL('inventory.json',root))),report.inventorySha256);
 const length=bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,20+length)),binary=bytes.subarray(28+length);
 const structure=structuredClone(doc);delete structure.buffers[0].byteLength;
 for(const view of structure.bufferViews){const e=view.extensions?.EXT_meshopt_compression;if(e){delete e.byteOffset;delete e.byteLength;}}
 assert.equal(hash(JSON.stringify(structure)),report.structureSha256,'original scene structure retained');
 await MeshoptDecoder.ready;
 for(const view of report.views){
  const e=doc.bufferViews[view.index].extensions.EXT_meshopt_compression,decoded=new Uint8Array(e.count*e.byteStride);
  MeshoptDecoder.decodeGltfBuffer(decoded,e.count,e.byteStride,binary.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);
  assert.equal(hash(decoded),view.decodedSha256,`original decoded bytes for view ${view.index}`);
 }
 for(const [uri,expected] of Object.entries(report.imageFiles))assert.equal(hash(await readFile(new URL(uri,root))),expected,uri);
});
