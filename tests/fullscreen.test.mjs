import test from 'node:test';
import assert from 'node:assert/strict';
import {createFullscreenController} from '../lib/fullscreen-controller.mjs';
function fixture({enabled=true,embedded=false,request,exit}={}){
 const values=[];let requests=0,exits=0,controller;
 const doc={fullscreenEnabled:enabled,fullscreenElement:null,async exitFullscreen(){exits++;if(exit)return exit(doc,controller);doc.fullscreenElement=null;controller.sync();}};
 const element={async requestFullscreen(){requests++;if(request)return request(doc,element,controller);doc.fullscreenElement=element;controller.sync();}};
 controller=createFullscreenController({document:doc,getElement:()=>element,onChange:v=>values.push(v),embedded});
 return {controller,doc,element,values,get requests(){return requests},get exits(){return exits}};
}
test('the same button toggles viewport fullscreen when the native API is unavailable',async()=>{
 const f=fixture({enabled:false});await f.controller.toggle();await f.controller.toggle();assert.deepEqual(f.values,[true,false]);assert.equal(f.requests,0);
});
test('embedded browsers use a reversible viewport toggle without a native permission request',async()=>{
 const f=fixture({embedded:true});await f.controller.toggle();await f.controller.toggle();assert.deepEqual(f.values,[true,false]);assert.equal(f.requests,0);
});
test('a rejected native request keeps a functional viewport toggle',async()=>{
 const f=fixture({request:async()=>{throw new Error('NotAllowedError')}});await f.controller.toggle();await f.controller.toggle();assert.deepEqual(f.values,[true,false]);
});
test('native fullscreen enters and exits using the same button',async()=>{
 const f=fixture();await f.controller.toggle();assert.equal(f.doc.fullscreenElement,f.element);await f.controller.toggle();assert.equal(f.doc.fullscreenElement,null);assert.deepEqual(f.values,[true,false]);assert.equal(f.exits,1);
});
test('native Escape synchronizes the button back to inline mode',async()=>{
 const f=fixture();await f.controller.toggle();f.doc.fullscreenElement=null;f.controller.sync();assert.deepEqual(f.values,[true,false]);
});
test('a second click cancels a native entry that is still pending',async()=>{
 let resolve;const pending=new Promise(r=>{resolve=r});
 const f=fixture({request:async(doc,element,c)=>{await pending;doc.fullscreenElement=element;c.sync();}});
 const entering=f.controller.toggle();await f.controller.toggle();resolve();await entering;
 assert.equal(f.doc.fullscreenElement,null);assert.deepEqual(f.values,[true,false]);
});
test('a delayed native exit cannot undo a newer click to expand',async()=>{
 let resolve;const pending=new Promise(r=>{resolve=r});
 const f=fixture({exit:async(doc,c)=>{await pending;doc.fullscreenElement=null;c.sync();}});
 await f.controller.toggle();const leaving=f.controller.toggle();await f.controller.toggle();resolve();await leaving;
 assert.deepEqual(f.values,[true,false,true]);
 await f.controller.toggle();assert.deepEqual(f.values,[true,false,true,false]);
});
test('Escape closes the viewport fallback and permits another full toggle',async()=>{
 const f=fixture({enabled:false});await f.controller.toggle();f.controller.escape();await f.controller.toggle();assert.deepEqual(f.values,[true,false,true]);
});
test('the button state toggles even if the browser omits fullscreenchange events',async()=>{
 const f=fixture({request:async(doc,element)=>{doc.fullscreenElement=element;},exit:async doc=>{doc.fullscreenElement=null;}});
 await f.controller.toggle();await f.controller.toggle();assert.equal(f.doc.fullscreenElement,null);assert.deepEqual(f.values,[true,false]);
});
