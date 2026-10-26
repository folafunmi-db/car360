import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fetchModelBuffer} from '../lib/model-transfer.mjs';
test('streamed models retain every byte and report download progress',async()=>{
 const chunks=[new Uint8Array([0,255,1]),new Uint8Array([10,20,30])],progress=[],controller=new AbortController();let received;
 const buffer=await fetchModelBuffer('/model.glb?v=hash',{signal:controller.signal,onProgress:value=>progress.push(value),fetcher:async(url,options)=>{received={url,signal:options.signal};return new Response(new ReadableStream({start(stream){chunks.forEach(chunk=>stream.enqueue(chunk));stream.close();}}),{headers:{'Content-Length':'6'}});}});
 assert.deepEqual([...new Uint8Array(buffer)],[0,255,1,10,20,30]);assert.equal(received.url,'/model.glb?v=hash');assert.equal(received.signal,controller.signal);assert.deepEqual(progress.at(-1),{loaded:6,total:6});
});
test('cancelled selections cannot start or finish unnecessary model transfers',async()=>{
 const before=new AbortController();before.abort();let fetched=false;
 await assert.rejects(fetchModelBuffer('/old.glb',{signal:before.signal,fetcher:async()=>{fetched=true;}}),{name:'AbortError'});assert.equal(fetched,false);
 const during=new AbortController();let cancelled=false;
 await assert.rejects(fetchModelBuffer('/old.glb',{signal:during.signal,onProgress:()=>during.abort(),fetcher:async()=>new Response(new ReadableStream({start(stream){stream.enqueue(new Uint8Array([1]));},cancel(){cancelled=true;}}))}),{name:'AbortError'});assert.equal(cancelled,true);
});
test('download failures show an error instead of passing an invalid model to the viewer',async()=>{
 await assert.rejects(fetchModelBuffer('/missing.glb',{fetcher:async()=>new Response('missing',{status:404})}),/could not be downloaded/);
});
