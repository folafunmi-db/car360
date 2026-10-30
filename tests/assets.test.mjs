import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../lib/meshopt-decoder.mjs';
import {Box3,Vector3,Group,Texture} from 'three';
for(const id of await readdir(new URL('../public/models/',import.meta.url))){
 test(`${id}: compressed geometry agrees with source inventory and preserves assembled coordinates`,async()=>{
  const inventory=JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url),'utf8'));
  const bytes=await readFile(new URL(`../public/models/${id}/model.glb`,import.meta.url));
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
  assert.equal(inventory.parts.length,inventory.islandCount);assert.equal(new Set(inventory.parts.map(p=>p.id)).size,inventory.islandCount);assert.equal(inventory.displayUnits,'metres');assert.equal(inventory.revision,inventory.conversion?.revision??'524747d9b5e1f21b5b18b56041788c01d745f1a1');assert.equal(inventory.originalFaces,inventory.displayFaces,'authored source triangles retained');
  const materials=new Set();let triangles=0;
  for(const part of inventory.parts){
   assert.ok([...part.center,...part.explode,...part.bounds.flat()].every(Number.isFinite));
   const object=gltf.scene.getObjectByName(part.id);assert.ok(object,`missing stable ID ${part.id}`);
   const before=new Box3().setFromObject(object,true),center=new Vector3(...part.center);
   const pivot=new Group();object.parent.add(pivot);pivot.position.copy(center);pivot.add(object);object.position.copy(center).negate();gltf.scene.updateMatrixWorld(true);
   const after=new Box3().setFromObject(pivot,true);assert.ok(before.min.distanceTo(after.min)<1e-6);assert.ok(before.max.distanceTo(after.max)<1e-6);
   assert.ok(before.min.distanceTo(new Vector3(...part.bounds[0]))<1e-5,`${part.id} lower bounds`);assert.ok(before.max.distanceTo(new Vector3(...part.bounds[1]))<1e-5,`${part.id} upper bounds`);
   let faces=0;object.traverse(o=>{if(!o.isMesh)return;const positions=o.geometry.getAttribute('position'),normals=o.geometry.getAttribute('normal');assert.ok(positions&&normals);assert.equal(positions.count,normals.count);faces+=(o.geometry.index?.count??positions.count)/3;for(let i=0;i<positions.count;i+=Math.max(1,Math.floor(positions.count/20))){assert.ok([positions.getX(i),positions.getY(i),positions.getZ(i),normals.getX(i),normals.getY(i),normals.getZ(i)].every(Number.isFinite));const length=Math.hypot(normals.getX(i),normals.getY(i),normals.getZ(i));assert.ok(length>.99&&length<1.01,'finite unit authored normal');}for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m.name);});
   assert.equal(faces,part.displayFaces,`${part.id} face retention`);triangles+=faces;
   // Manual transforms are additive to the reversible explosion, around the part centre.
   const offset=new Vector3(.02,-.01,.03),exploded=center.clone().addScaledVector(new Vector3(...part.explode),.6).add(offset);pivot.position.copy(exploded);pivot.rotation.y=.4;pivot.scale.setScalar(1.1);pivot.position.copy(center).add(offset);assert.ok(pivot.position.clone().sub(center).distanceTo(offset)<1e-12);pivot.position.copy(center);pivot.quaternion.identity();pivot.scale.setScalar(1);gltf.scene.updateMatrixWorld(true);const reset=new Box3().setFromObject(pivot,true);assert.ok(before.min.distanceTo(reset.min)<1e-6);assert.ok(before.max.distanceTo(reset.max)<1e-6);
  }
  assert.equal(triangles,inventory.displayFaces);for(const m of inventory.materials)assert.ok(materials.has(m),`material coverage ${m}`);
  const license=await readFile(new URL(`../public/models/${id}/LICENSE.txt`,import.meta.url),'utf8');assert.match(license,/Attribution 4.0/);
 });
}
