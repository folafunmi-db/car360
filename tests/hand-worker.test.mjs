import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../public/hand-tracking/worker.js',import.meta.url),'utf8');
test('GPU initialization failures fall back to CPU and transferred frames always close',async()=>{
 const messages=[],attempts=[];let closed=0,failed=false;
 const context=vm.createContext({performance:{now:()=>5},OffscreenCanvas:class{},fetch:async()=>({arrayBuffer:async()=>new ArrayBuffer(4)}),Uint8Array,self:{postMessage:value=>messages.push(value)},importScripts:()=>{context.self.exports={FilesetResolver:{forVisionTasks:async()=>({})},HandLandmarker:{createFromOptions:async(_wasm,options)=>{attempts.push(options.baseOptions.delegate);if(options.baseOptions.delegate==='GPU')throw Error('GPU unsupported');return {close:()=>closed++,detectForVideo:()=>{if(failed)throw Error('lost');return {landmarks:[],handedness:[]};}};}}};}});
 vm.runInContext(source,context);await context.self.onmessage({data:{type:'init',delegate:'GPU'}});
 assert.deepEqual(attempts,['GPU','CPU']);assert.equal(messages.at(-1).delegate,'CPU');
 let framesClosed=0;const data={type:'frame',frame:{close:()=>framesClosed++},time:10};await context.self.onmessage({data});assert.equal(messages.at(-1).type,'result');assert.equal(framesClosed,1);
 failed=true;await context.self.onmessage({data});assert.equal(messages.at(-1).type,'error');assert.equal(framesClosed,2);
 await context.self.onmessage({data:{type:'init',delegate:'CPU'}});assert.equal(closed,1);
});
