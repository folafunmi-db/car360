import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createModelMemoryCache} from '../lib/model-memory-cache.mjs';
import {fetchModelBuffer} from '../lib/model-transfer.mjs';
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('switching A → B → A shares the live transfer and resumes its current progress',async()=>{
 const cache=createModelMemoryCache();let stream,fetches=0,finishTextures;
 const textures=new Promise(resolve=>{finishTextures=resolve;});
 const load=async progress=>{
  progress.begin({'/a.glb':8,'/a.webp':4},'/a.glb');
  const buffer=await fetchModelBuffer('/a.glb',{onProgress:({loaded})=>progress.model(loaded),fetcher:async()=>{
   fetches++;return new Response(new ReadableStream({start(controller){stream=controller;}}),{headers:{'Content-Length':'8'}});
  }});
  await textures;progress.resource('/a.webp');return {buffer};
 };
 let firstViewGone=false;
 const a=cache.acquire('A',load);await tick();stream.enqueue(new Uint8Array([1,2,3,4]));await tick();
 const first=cache.progress('A');assert.equal(first.percent,31);
 // Mirrors the old viewer's late release after its shared job finishes.
 firstViewGone=true;const leaving=a.then(lease=>{if(firstViewGone)lease.release();});
 const b=await cache.acquire('B',async()=>({name:'another model'}));b.release();
 stream.enqueue(new Uint8Array([5,6]));await tick();
 assert.ok(cache.progress('A').percent>first.percent,'A keeps downloading while B is selected');
 const resumedPercent=cache.progress('A').percent;
 const returned=cache.acquire('A',()=>{throw Error('must not restart');});await tick();
 assert.equal(cache.progress('A').percent,resumedPercent);
 stream.enqueue(new Uint8Array([7,8]));stream.close();await tick();
 assert.equal(cache.progress('A').percent,63,'textures are still part of the same job');
 finishTextures();const resumed=await returned;await leaving;
 assert.equal(resumed.cacheStatus,'pending');assert.equal(fetches,1);
 assert.deepEqual([...new Uint8Array(resumed.value.buffer)],[1,2,3,4,5,6,7,8]);
 assert.deepEqual(cache.progress('A'),{percent:99,seconds:null,preparing:true});resumed.release();
 assert.equal(cache.stats().active,0);
});
test('a download that finishes away from its viewer is reused without another fetch',async()=>{
 const cache=createModelMemoryCache();let complete,loads=0;
 const promise=cache.acquire('A',async progress=>{loads++;progress.begin({'/a':10},'/a');await new Promise(resolve=>{complete=resolve;});progress.model(10);return {name:'ready in background'};});
 await tick();const leaving=promise.then(lease=>lease.release());
 (await cache.acquire('B',async()=>({name:'B'}))).release();
 complete();await leaving;
 const returned=await cache.acquire('A',()=>{throw Error('already downloaded');});
 assert.equal(returned.cacheStatus,'hit');assert.equal(returned.value.name,'ready in background');assert.equal(loads,1);returned.release();
});
test('failed background jobs discard stale progress and can be retried',async()=>{
 const cache=createModelMemoryCache();let fail;
 const promise=cache.acquire('A',async progress=>{progress.begin({'/a':100},'/a');progress.model(50);await new Promise((_,reject)=>{fail=reject;});});
 const rejection=assert.rejects(promise,/offline/);await tick();assert.equal(cache.progress('A').percent,47);fail(Error('offline'));await rejection;
 assert.equal(cache.progress('A'),null);
 const retried=await cache.acquire('A',async progress=>{assert.equal(progress.snapshot().percent,0);return 'retried';});retried.release();
});
test('shared background sources still obey the decoded memory budget once released',async()=>{
 const removed=[],cache=createModelMemoryCache({maxBytes:1,sizeOf:()=>2,dispose:value=>removed.push(value)});
 const active=await cache.acquire('A',async()=>({name:'oversized'}));assert.equal(cache.stats().entries,1);
 active.release();assert.equal(cache.stats().entries,0);assert.equal(removed.length,1);
});
test('viewer cleanup detaches from an existing job instead of aborting or forgetting it',async()=>{
 const source=await readFile(new URL('../components/assembly-viewer.tsx',import.meta.url),'utf8');
 assert.ok(!source.includes('recentModels.forgetPending('));
 assert.ok(source.includes('if(!modelCacheKey)loadingAbort.abort();'));
 assert.ok(source.includes('cachedLoadingProgress(props.assetId,modelCacheKey)'));
 assert.ok(!source.includes('if(!disposed)progressTracker.model('));
});
