import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {read as readKtx2} from 'three/examples/jsm/libs/ktx-parse.module.js';
import report from '../lib/ktx2-textures.json' with {type:'json'};
import versions from '../lib/asset-versions.json' with {type:'json'};
import {supportsQualityKtx2,loadWithTextureFallback} from '../lib/ktx2-policy.mjs';
test('only high quality ASTC or BC7 devices use compressed textures',()=>{
 for(const extension of ['WEBGL_compressed_texture_astc','EXT_texture_compression_bptc'])assert.equal(supportsQualityKtx2({has:value=>value===extension}),true);
 assert.equal(supportsQualityKtx2({has:value=>value==='WEBGL_compressed_texture_etc'}),false);
 assert.equal(supportsQualityKtx2({has:()=>false}),false);
});
test('transcoder failures recover with the original texture path',async()=>{
 const attempts=[];const value=await loadWithTextureFallback(async compressed=>{attempts.push(compressed);if(compressed)throw Error('decoder unavailable');return 'original';},true);
 assert.equal(value,'original');assert.deepEqual(attempts,[true,false]);
 const calls=[];assert.equal(await loadWithTextureFallback(async compressed=>{calls.push(compressed);return 'source';},false),'source');assert.deepEqual(calls,[false]);
 await assert.rejects(loadWithTextureFallback(async()=>{throw Error('offline');},true),/offline/);
});
test('converted textures keep resolution, alpha and color profile and meet quality and download gates',async()=>{
 assert.ok(Object.keys(report.textures).length>0);
 for(const texture of Object.values(report.textures)){
  assert.ok(texture.psnr>=45&&texture.bc7Psnr>=45);assert.ok(texture.maxError<=16&&texture.bc7MaxError<=16);assert.ok(texture.alphaError<=1&&texture.bc7AlphaError<=1);
  assert.ok(texture.bytes<=texture.originalBytes*.95);
  const bytes=await readFile(new URL('../public'+texture.url,import.meta.url));assert.equal(bytes.subarray(0,12).toString('hex'),'ab4b5458203230bb0d0a1a0a');
  assert.equal(bytes.readUInt32LE(20),texture.width);assert.equal(bytes.readUInt32LE(24),texture.height);assert.ok(bytes.readUInt32LE(40)>1,'mipmaps retained');
  const container=readKtx2(bytes);assert.equal(container.dataFormatDescriptor[0].transferFunction,texture.profile==='srgb'?2:1);assert.equal(container.keyValue.KTXorientation,'rd','glTF orientation');
  assert.equal((await stat(new URL('../public'+texture.source,import.meta.url))).size,texture.originalBytes,'original fallback retained');
  assert.ok(versions[texture.url],'versioned texture');
 }
});
test('KTX2 models retain all original model buffers and WebP texture fallbacks',async()=>{
 for(const [id,model] of Object.entries(report.models)){
  const bytes=await readFile(new URL(`../public/models/${id}/model.glb`,import.meta.url)),jsonLength=bytes.readUInt32LE(12),doc=JSON.parse(bytes.subarray(20,20+jsonLength));
  assert.equal(createHash('sha256').update(bytes.subarray(20+jsonLength)).digest('hex'),model.binaryHash,'vertex, index, UV and normal bytes unchanged');
  assert.ok(!doc.extensionsRequired.includes('KHR_texture_basisu'));
  let count=0;
  for(const texture of doc.textures){const compressed=texture.extensions?.KHR_texture_basisu;if(!compressed)continue;count++;
   assert.ok(texture.extensions.EXT_texture_webp,'original texture is the fallback');
   assert.equal(doc.images[compressed.source].mimeType,'image/ktx2');
   assert.ok(doc.images[texture.extensions.EXT_texture_webp.source].uri.endsWith('.webp'));
  }
  assert.equal(count,model.textures);
 }
 for(const file of ['basis_transcoder.js','basis_transcoder.wasm'])assert.ok(versions['/textures/basis/'+file]);
});
test('Three.js loads KTX2 when configured and retains its WebP path without a decoder',async()=>{
 const {GLTFLoader}=await import('three/examples/jsm/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import('three/examples/jsm/libs/meshopt_decoder.module.js');
 const {Texture}=await import('three');
 const bytes=await readFile(new URL('../public/models/brakes/model.glb',import.meta.url)),data=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),requests=[];
 const previousSelf=globalThis.self;globalThis.self=globalThis;
 try{
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).setKTX2Loader({load(url,onLoad){requests.push(url);onLoad(new Texture());}}).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()}));
 const model=await loader.parseAsync(data,'');assert.ok(model.scene);assert.ok(requests.some(url=>url.endsWith('.ktx2')));
 const original=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()})).parseAsync(data,'');assert.ok(original.scene);
 }finally{if(previousSelf===undefined)delete globalThis.self;else globalThis.self=previousSelf;}
});
test('abandoned model loads do not start an unnecessary fallback download',async()=>{
 let calls=0;
 await assert.rejects(loadWithTextureFallback(async()=>{calls++;throw new DOMException('Cancelled','AbortError');},true),{name:'AbortError'});
 assert.equal(calls,1);
});
