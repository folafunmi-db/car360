import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deviceLoadingPolicy} from '../lib/device-loading.mjs';
import {createTextureLoadQueue,queuedTextureLoader} from '../lib/texture-load-queue.mjs';
import {createModelMemoryCache} from '../lib/model-memory-cache.mjs';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('mobile and low memory budgets preserve quality while retaining fewer models',()=>{
 const desktop=deviceLoadingPolicy({deviceMemory:8,hardwareConcurrency:8});assert.equal(desktop.maxEntries,3);assert.equal(desktop.maxBytes,256*1024*1024);assert.equal(desktop.textureConcurrency,Infinity);
 const phone=deviceLoadingPolicy({coarsePointer:true});assert.equal(phone.maxEntries,2);assert.equal(phone.maxBytes,128*1024*1024);assert.equal(phone.textureConcurrency,4);assert.equal(phone.decoderWorkers,1);
 const small=deviceLoadingPolicy({deviceMemory:2});assert.equal(small.maxEntries,1);assert.equal(small.maxBytes,64*1024*1024);assert.equal(small.textureConcurrency,2);
 for(const policy of [desktop,phone,small]){assert.equal(policy.speculativeLoading,false);assert.ok(!('textureResolution' in policy));assert.ok(!('modelDetail' in policy));}
});
test('Data Saver, slow networks and small CPU counts reduce work without treating missing hints as slow',()=>{
 for(const hint of [{saveData:true},{effectiveType:'3g'},{effectiveType:'2g'},{effectiveType:'slow-2g'},{downlink:1}]){const policy=deviceLoadingPolicy(hint);assert.equal(policy.textureConcurrency,2);assert.equal(policy.decoderWorkers,1);}
 assert.equal(deviceLoadingPolicy({hardwareConcurrency:2}).decoderWorkers,1);
 assert.equal(deviceLoadingPolicy({deviceMemory:NaN,hardwareConcurrency:NaN,downlink:0}).textureConcurrency,Infinity);
 assert.deepEqual(deviceLoadingPolicy(),deviceLoadingPolicy({effectiveType:'unknown'}));
});
test('changing cache limits evicts idle models while protecting the active full-detail model',async()=>{
 const removed=[],cache=createModelMemoryCache({sizeOf:model=>model.bytes,dispose:model=>removed.push(model.id)});
 (await cache.acquire('old',()=>({id:'old',bytes:10}))).release();const active=await cache.acquire('current',()=>({id:'current',bytes:100}));
 cache.setLimits({maxEntries:1,maxBytes:50});assert.deepEqual(removed,['old']);assert.equal(cache.stats().active,1);
 active.release();assert.deepEqual(removed,['old','current']);assert.equal(cache.stats().bytes,0);
});
test('texture queue caps active work and prioritises the newest selected model',async()=>{
 const queue=createTextureLoadQueue(1),started=[];let finish;
 const old=queue.run(()=>new Promise(resolve=>{started.push('active');finish=resolve;}),1);await tick();
 const olderQueued=queue.run(()=>{started.push('old queued');},1),selected=queue.run(()=>{started.push('selected');},2);
 assert.equal(queue.stats().active,1);assert.equal(queue.stats().pending,2);finish();await Promise.all([old,olderQueued,selected]);
 assert.deepEqual(started,['active','selected','old queued']);assert.equal(queue.stats().active,0);
});
test('queue slots recover from failures and a reduced limit takes effect as active work finishes',async()=>{
 const queue=createTextureLoadQueue(2);let finishA,finishB;
 const a=queue.run(()=>new Promise(resolve=>{finishA=resolve;})),b=queue.run(()=>new Promise(resolve=>{finishB=resolve;}));await tick();queue.setLimit(1);
 let started=false;const c=queue.run(()=>{started=true;});finishA();await a;await tick();assert.equal(started,false);
 finishB();await Promise.all([b,c]);assert.equal(started,true);
 await assert.rejects(queue.run(()=>{throw Error('network');}),/network/);assert.equal(queue.stats().active,0);
 assert.equal(await queue.run(()=>42),42);
});
test('queued loaders preserve bitmap handling, callbacks, original data and decode error reporting',async()=>{
 const queue=createTextureLoadQueue(1),image={original:true},loader={isImageBitmapLoader:true,load(url,resolve){resolve(image);}},wrapped=queuedTextureLoader(loader,queue,1);
 assert.equal(wrapped.isImageBitmapLoader,true);const result=await new Promise((resolve,reject)=>wrapped.load('/full-resolution.webp',resolve,undefined,reject));assert.equal(result,image);
 const failed=[],broken=queuedTextureLoader({load(url,resolve,progress,reject){reject(Error('decoder'));}},queue,1,(url)=>failed.push(url));
 await assert.rejects(new Promise((resolve,reject)=>broken.load('/texture.ktx2',resolve,undefined,reject)),/decoder/);assert.deepEqual(failed,['/texture.ktx2']);
});
test('leaving a model cancels its queued textures without starting their downloads',async()=>{
 const queue=createTextureLoadQueue(1),controller=new AbortController();let finish,requested=false;
 const active=queue.run(()=>new Promise(resolve=>{finish=resolve;}));await tick();
 const loader=queuedTextureLoader({load(){requested=true;}},queue,1,()=>{},controller.signal);
 const queued=new Promise((resolve,reject)=>loader.load('/abandoned.webp',resolve,undefined,reject));
 controller.abort();await assert.rejects(queued,{name:'AbortError'});assert.equal(requested,false);assert.equal(queue.stats().pending,0);finish();await active;
});
test('an image already loading is closed if its model is abandoned',async()=>{
 const queue=createTextureLoadQueue(1),controller=new AbortController();let complete,closed=0;
 const loader=queuedTextureLoader({load(url,resolve){complete=resolve;}},queue,1,()=>{},controller.signal);
 const pending=new Promise((resolve,reject)=>loader.load('/loading.webp',resolve,undefined,reject));await tick();controller.abort();complete({close(){closed++;}});
 await assert.rejects(pending,{name:'AbortError'});assert.equal(closed,1);assert.equal(queue.stats().active,0);
});
