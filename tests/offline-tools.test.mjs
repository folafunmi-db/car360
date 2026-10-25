import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import vm from 'node:vm';
import {saveDownload,readDownloads,removeDownload} from '../lib/offline-storage.ts';

class CacheStore{
 constructor(){this.stores=new Map();}
 async keys(){return [...this.stores.keys()];}
 async open(name){if(!this.stores.has(name))this.stores.set(name,new Map());const data=this.stores.get(name);return {match:async key=>data.get(typeof key==='string'?key:key.url)?.clone(),put:async(key,response)=>{data.set(typeof key==='string'?key:key.url,response.clone());},delete:async key=>data.delete(key)};}
 async delete(name){return this.stores.delete(name);}
}
const manifest={shellVersion:'test',assets:{brakes:{version:'v1',bytes:6,files:[{url:'/models/brakes/model.glb?v=one',bytes:3},{url:'/textures/brake.webp?v=two',bytes:3}]}}};
function browser(fetcher){
 const cache=new CacheStore();Object.defineProperty(globalThis,'caches',{configurable:true,value:cache});
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{serviceWorker:{register:async()=>({active:{}})},storage:{estimate:async()=>({quota:100000,usage:0})}}});
 Object.defineProperty(globalThis,'location',{configurable:true,value:new URL('https://car360.local/')});
 Object.defineProperty(globalThis,'performance',{configurable:true,value:{getEntriesByType:()=>[{name:'https://car360.local/_next/static/viewer.js'}]}});
 globalThis.fetch=fetcher;return cache;
}
test('offline downloads store textures, shell and runtime before marking complete; removal deletes model cache',async()=>{
 const cache=browser(async()=>new Response('abc',{headers:{'Content-Encoding':'br','Content-Length':'2'}}));const progress=[];
 await saveDownload('brakes',manifest,new AbortController().signal,n=>progress.push(n));
 const saved=await readDownloads();assert.equal(saved.length,1);assert.equal(saved[0].version,'v1');assert.equal(saved[0].shellVersion,'test');assert.equal(progress.at(-1),1);
 const model=await cache.open('car360-model-brakes');const texture=await model.match('/textures/brake.webp?v=two');assert.ok(texture);assert.equal(await texture.text(),'abc');assert.equal(texture.headers.get('content-encoding'),null);assert.equal(texture.headers.get('content-length'),null);
 const shell=await cache.open('car360-shell-test');for(const url of ['/','https://car360.local/_next/static/viewer.js','/offline-manifest.json'])assert.ok(await shell.match(url),url);
 await removeDownload('brakes');assert.deepEqual(await readDownloads(),[]);
});
test('failed dependencies and cancelled transfers cannot leave a completed download',async()=>{
 browser(async url=>new Response('abc',{status:String(url).startsWith('/textures')?404:200}));
 await assert.rejects(()=>saveDownload('brakes',manifest,new AbortController().signal,()=>{}));assert.deepEqual(await readDownloads(),[]);assert.ok(!(await caches.keys()).includes('car360-model-brakes'));
 const controller=new AbortController();browser(async()=>new Response('abc'));
 await assert.rejects(()=>saveDownload('brakes',manifest,controller.signal,()=>controller.abort()),{name:'AbortError'});assert.deepEqual(await readDownloads(),[]);
});
test('quota errors do not advertise unavailable downloads',async()=>{
 browser(async()=>new Response('abc'));navigator.storage.estimate=async()=>({quota:4,usage:1});
 await assert.rejects(()=>saveDownload('brakes',manifest,new AbortController().signal,()=>{}),/Not enough/);assert.deepEqual(await readDownloads(),[]);
});
test('offline worker serves exact versioned models and offline navigation while allowing uncached files to fail',async()=>{
 const stores=new CacheStore();let online=false;const listeners={};
 const shell=await stores.open('car360-shell-test');await shell.put('/',new Response('offline app'));
 const models=await stores.open('car360-model-brakes');await models.put('https://car360.local/models/brakes/model.glb?v=one',new Response('model'));
 const context={URL,caches:stores,Response,fetch:async()=>{if(!online)throw Error('offline');return new Response('network');},self:{location:new URL('https://car360.local/offline-worker.js?v=test'),addEventListener:(event,fn)=>{listeners[event]=fn;}}};
 vm.runInNewContext(await readFile(new URL('../public/offline-worker.js',import.meta.url),'utf8'),context);
 async function request(path,mode='cors'){let result;listeners.fetch({request:{method:'GET',url:'https://car360.local'+path,mode},respondWith:promise=>{result=promise;}});return await result;}
 assert.equal(await (await request('/','navigate')).text(),'offline app');
 assert.equal(await (await request('/models/brakes/model.glb?v=one')).text(),'model');
 await assert.rejects(()=>request('/models/brakes/model.glb?v=new'),/offline/);
 online=true;assert.equal(await (await request('/','navigate')).text(),'network');
 await shell.put('https://car360.local/_next/static/app.js',new Response('old app'));
 assert.equal(await (await request('/_next/static/app.js')).text(),'network');
 online=false;assert.equal(await (await request('/_next/static/app.js')).text(),'network');
});
test('generated download manifests include every external GLB dependency with the correct byte size',async()=>{
 const data=JSON.parse(await readFile(new URL('../public/offline-manifest.json',import.meta.url),'utf8'));assert.equal(Object.keys(data.assets).length,122);
 for(const [id,entry] of Object.entries(data.assets)){
  const glb=await readFile(new URL(`../public/models/${id}/model.glb`,import.meta.url));const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  assert.ok(entry.files.some(f=>f.url.startsWith(`/models/${id}/inventory.json?v=`)));
  assert.ok(entry.files.some(f=>f.url.endsWith('/LICENSE.txt')));
  for(const image of json.images??[])if(image.uri&&!image.uri.startsWith('data:')){const path=new URL(image.uri,`https://car360.local/models/${id}/model.glb`).pathname;assert.ok(entry.files.some(f=>f.url.split('?')[0]===path),`${id}: ${path}`);}
  let total=0;for(const file of entry.files)total+=(await stat(new URL('../public'+file.url.split('?')[0],import.meta.url))).size;assert.equal(entry.bytes,total);
 }
});
