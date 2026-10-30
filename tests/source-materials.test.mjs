import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import conversions from '../docs/benchmarks/codepawl-models.json' with {type:'json'};
const hash=b=>createHash('sha256').update(b).digest('hex');
for(const id of await readdir(new URL('../public/models/',import.meta.url))){
 test(`${id}: source colors, texture images, and UV coordinates are retained`,async()=>{
  const root=new URL(`../public/models/${id}/`,import.meta.url);
  const inventory=JSON.parse(await readFile(new URL('inventory.json',root),'utf8'));
  assert.equal(inventory.materialSourceMode,'authored USD Preview Surface');
  const bytes=await readFile(new URL('model.glb',root));const length=bytes.readUInt32LE(12);const doc=JSON.parse(bytes.subarray(20,20+length).toString());
  if(inventory.conversion){
   const expected=conversions.models[id];assert.ok(expected);assert.equal(hash(JSON.stringify(doc.materials)),expected.materialSha256,'replacement source material definitions retained');
   const binary=bytes.subarray(28+length);
   assert.deepEqual(doc.images.map(image=>{const view=doc.bufferViews[image.bufferView];return hash(binary.subarray(view.byteOffset,view.byteOffset+view.byteLength));}),expected.imageHashes,'every embedded source texture retained byte-for-byte');
  }else for(const material of doc.materials){
   const source=inventory.sourceMaterials[material.name];assert.ok(source,material.name);
   const pbr=material.pbrMetallicRoughness??{},factor=pbr.baseColorFactor??[1,1,1,1];
   if(source.textures.baseColor){
    assert.ok(pbr.baseColorTexture,`missing source color texture for ${material.name}`);
    const texture=doc.textures[pbr.baseColorTexture.index];const image=doc.images[texture.extensions.EXT_texture_webp.source];
    assert.ok(image.uri.endsWith(source.textures.baseColor.image));
   }else source.baseColor.forEach((value,i)=>assert.ok(Math.abs(factor[i]-value)<1e-6,'authored constant color'));
   assert.ok(Math.abs(factor[3]-source.opacity)<1e-7,'authored opacity survives GLB JSON float serialization');
   assert.ok(Math.abs((pbr.metallicFactor??1)-(source.textures.metallic?1:source.metallic))<1e-6,'authored metallic input');
   assert.ok(Math.abs((pbr.roughnessFactor??1)-(source.textures.roughness?1:source.roughness))<1e-6,'authored roughness input');
   assert.equal(material.occlusionTexture,undefined,'do not add unauthored occlusion modulation');
  }
  for(const image of doc.images??[]){
   let data;if(image.bufferView!==undefined){const view=doc.bufferViews[image.bufferView];data=bytes.subarray(28+length+view.byteOffset,28+length+view.byteOffset+view.byteLength);}else{const file=new URL(image.uri,root);assert.equal(file.protocol,'file:');assert.ok((await stat(file)).size>0);data=await readFile(file);}if(image.mimeType==='image/ktx2'){assert.equal(data.subarray(0,12).toString('hex'),'ab4b5458203230bb0d0a1a0a');}else{assert.equal(data.toString('ascii',0,4),'RIFF');assert.equal(data.toString('ascii',8,12),'WEBP');}
  }
  for(const mesh of doc.meshes)for(const primitive of mesh.primitives){
   const material=doc.materials[primitive.material],pbr=material.pbrMetallicRoughness??{};
   if(pbr.baseColorTexture||pbr.metallicRoughnessTexture){
    assert.ok(primitive.attributes.TEXCOORD_0!==undefined,'textured source needs UV coordinates');
    const uv=doc.accessors[primitive.attributes.TEXCOORD_0];assert.equal(uv.type,'VEC2');assert.equal(uv.count,doc.accessors[primitive.attributes.POSITION].count);
   }
  }
 });
}
