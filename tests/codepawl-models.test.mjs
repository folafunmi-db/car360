import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {MeshoptDecoder} from '../lib/meshopt-decoder.mjs';
import report from '../docs/benchmarks/codepawl-models.json' with {type:'json'};
const hash=b=>createHash('sha256').update(b).digest('hex');
test('every catalog model uses the pinned replacement with exact adapted source streams',async()=>{
 const root=new URL('../public/models/',import.meta.url);assert.deepEqual((await readdir(root)).sort(),Object.keys(report.models).sort());await MeshoptDecoder.ready;
 for(const [id,expected] of Object.entries(report.models)){
  const bytes=await readFile(new URL(`${id}/model.glb`,root));assert.equal(hash(bytes),expected.adaptedSha256,id);
  const length=bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,20+length)),binary=bytes.subarray(28+length);
  assert.equal(doc.asset.extras.sourceDataset,'codepawl/simready-glb');assert.equal(doc.asset.extras.sourceRevision,report.revision);assert.equal(doc.asset.extras.sourceSha256,expected.sourceSha256);
  for(const stream of expected.streams){const e=doc.bufferViews[stream.view].extensions.EXT_meshopt_compression,raw=new Uint8Array(e.count*e.byteStride);MeshoptDecoder.decodeGltfBuffer(raw,e.count,e.byteStride,binary.subarray(e.byteOffset,e.byteOffset+e.byteLength),e.mode,e.filter);assert.equal(hash(raw),stream.sha256,`${id}/${stream.view}`);}
  const inventory=JSON.parse(await readFile(new URL(`${id}/inventory.json`,root)));assert.equal(inventory.displayFaces,expected.triangles);assert.equal(inventory.parts.length,expected.parts);assert.equal(inventory.conversion.sourceSha256,expected.sourceSha256);
 }
});
test('V8 replacement includes the source orange finish and normal map',async()=>{
 const bytes=await readFile(new URL('../public/models/v8/model.glb',import.meta.url)),doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))),paint=doc.materials.find(m=>m.name==='m_opaque__metal__paintedRough_orange_a01');
 assert.ok(paint.normalTexture);assert.ok(paint.pbrMetallicRoughness.metallicRoughnessTexture);assert.deepEqual(paint.normalTexture.extensions.KHR_texture_transform.scale,[2,2]);
 const index=doc.textures[paint.normalTexture.index].extensions.EXT_texture_webp.source;assert.ok(doc.images[index].bufferView!==undefined,'normal map embedded and self-contained');
});
