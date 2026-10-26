import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createModelMemoryCache,modelResources,disposeModel} from '../lib/model-memory-cache.mjs';
import {rememberSourceSurface,setSurfaceFaded} from '../lib/material-surface.mjs';
test('repeat visits reuse a decoded model and concurrent requests share one load',async()=>{
 let loads=0;const cache=createModelMemoryCache(),load=async()=>{loads++;return {name:'full detail'};};
 const [first,second]=await Promise.all([cache.acquire('model?v=1',load),cache.acquire('model?v=1',load)]);
 assert.equal(loads,1);assert.equal(first.value,second.value);
 first.release();second.release();const again=await cache.acquire('model?v=1',load);assert.equal(loads,1);again.release();
 const changed=await cache.acquire('model?v=2',load);assert.equal(loads,2);changed.release();
});
test('LRU evicts older idle models, retaining a model that was revisited',async()=>{
 const removed=[],cache=createModelMemoryCache({maxEntries:2,dispose:value=>removed.push(value)});
 const load=id=>cache.acquire(id,()=>id);
 (await load('a')).release();(await load('b')).release();(await load('a')).release();(await load('c')).release();
 assert.deepEqual(removed,['b']);assert.equal(cache.stats().entries,2);
});
test('memory limits protect active models and release oversized entries when idle',async()=>{
 const removed=[],cache=createModelMemoryCache({maxEntries:3,maxBytes:10,sizeOf:value=>value.bytes,dispose:value=>removed.push(value.id)});
 const large=await cache.acquire('large',()=>({id:'large',bytes:20}));
 cache.clear();assert.deepEqual(removed,[]);assert.equal(cache.stats().active,1);
 large.release();assert.deepEqual(removed,['large']);large.release();assert.deepEqual(removed,['large']);
 assert.equal(cache.stats().entries,0);
});
test('failed loads are retried and abandoned pending viewers release safely',async()=>{
 const removed=[],cache=createModelMemoryCache({maxEntries:0,dispose:value=>removed.push(value)});
 await assert.rejects(cache.acquire('a',()=>{throw Error('offline');}),/offline/);assert.equal(cache.stats().entries,0);
 let finish;const pending=cache.acquire('a',()=>new Promise(resolve=>{finish=resolve;}));await Promise.resolve();
 finish('model');const lease=await pending;assert.deepEqual(removed,[]);lease.release();assert.deepEqual(removed,['model']);
});
test('cached sources keep every vertex, texture and material while view instances have independent edits',()=>{
 const source=new THREE.Group(),geometry=new THREE.BoxGeometry(),image={width:32,height:32},texture=new THREE.Texture(image),material=new THREE.MeshStandardMaterial({color:'#d84527',map:texture,roughness:.24,metalness:.6});
 const original=new THREE.Mesh(geometry,material);original.name='part';source.add(original);
 const view=source.clone(true),part=view.getObjectByName('part');part.material=rememberSourceSurface(part.material.clone());
 part.position.x=3;setSurfaceFaded(part.material,true);part.material.clippingPlanes=[new THREE.Plane()];
 assert.equal(original.position.x,0);assert.equal(original.material.opacity,1);assert.equal(original.material.clippingPlanes,null);
 assert.equal(part.geometry,geometry);assert.equal(part.material.map,texture);assert.equal(part.material.color.getHex(),material.color.getHex());assert.equal(part.material.roughness,material.roughness);
 const fresh=source.clone(true);assert.equal(fresh.getObjectByName('part').position.x,0);assert.equal(fresh.getObjectByName('part').geometry.attributes.position.count,geometry.attributes.position.count);
 const resources=modelResources(source);assert.equal(resources.geometries.size,1);assert.equal(resources.textures.size,1);assert.ok(resources.bytes>=32*32*4);
});
test('eviction releases shared resources once, including decoded images',()=>{
 const source=new THREE.Group(),geometry=new THREE.BoxGeometry(),image={width:2,height:2,close(){calls.image++;}},texture=new THREE.Texture(image),material=new THREE.MeshStandardMaterial({map:texture}),calls={geometry:0,material:0,texture:0,image:0};
 geometry.addEventListener('dispose',()=>calls.geometry++);material.addEventListener('dispose',()=>calls.material++);texture.addEventListener('dispose',()=>calls.texture++);
 source.add(new THREE.Mesh(geometry,material),new THREE.Mesh(geometry,material));disposeModel(source);
 assert.deepEqual(calls,{geometry:1,material:1,texture:1,image:1});
});
test('compressed textures count their retained mip buffers rather than expanded pixels',()=>{
 const data=new Uint8Array(16),texture=new THREE.CompressedTexture([{data,width:4,height:4}],4,4),root=new THREE.Group();
 const material=new THREE.MeshStandardMaterial({map:texture});root.add(new THREE.Mesh(new THREE.BufferGeometry(),material));
 assert.equal(modelResources(root).bytes,16);
});
test('abandoned pending loads cannot poison a newer cache entry, while shared loads stay protected',async()=>{
 const removed=[],cache=createModelMemoryCache({dispose:value=>removed.push(value.name)});let finish;
 const abandoned=cache.acquire('a',()=>new Promise(resolve=>{finish=resolve;}));await Promise.resolve();assert.equal(cache.forgetPending('a'),true);
 const current=await cache.acquire('a',()=>({name:'current'}));finish({name:'abandoned'});const old=await abandoned;old.release();current.release();assert.deepEqual(removed,['abandoned']);
 const again=await cache.acquire('a',()=>{throw Error('should stay cached');});assert.equal(again.value.name,'current');again.release();
 let complete;const first=cache.acquire('shared',()=>new Promise(resolve=>{complete=resolve;})),second=cache.acquire('shared',()=>null);await Promise.resolve();
 assert.equal(cache.forgetPending('shared'),false);complete({name:'shared'});const leases=await Promise.all([first,second]);leases.forEach(lease=>lease.release());
});
