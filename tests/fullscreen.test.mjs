import test from 'node:test';
import assert from 'node:assert/strict';
import {createFullscreenController,preferViewportFullscreen} from '../lib/fullscreen-controller.mjs';
test('WebKit viewers keep interactive controls in the live page, while Chromium retains native fullscreen',()=>{
 assert.equal(preferViewportFullscreen('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15'),true);
 assert.equal(preferViewportFullscreen('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'),true);
 assert.equal(preferViewportFullscreen('Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148'),true);
 assert.equal(preferViewportFullscreen('Mozilla/5.0 AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36'),false);
 assert.equal(preferViewportFullscreen('Mozilla/5.0 Gecko/20100101 Firefox/140.0'),false);
 assert.equal(preferViewportFullscreen(''),false);
});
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
test('explicit exit closes the mobile fallback without toggling it back on',async()=>{
 const f=fixture({enabled:false});await f.controller.toggle();assert.equal(await f.controller.exit(),true);assert.equal(await f.controller.exit(),true);
 assert.equal(f.values.at(-1),false);assert.equal(f.requests,0);assert.equal(f.exits,0);
});
test('navigation can await a real native exit before opening the next component',async()=>{
 let resolve;const pending=new Promise(r=>{resolve=r});const order=[];
 const f=fixture({exit:async(doc,c)=>{order.push('exiting');await pending;doc.fullscreenElement=null;c.sync();order.push('exited');}});
 await f.controller.toggle();const navigation=f.controller.exit().then(closed=>{assert.equal(closed,true);order.push('navigate');});
 await Promise.resolve();assert.deepEqual(order,['exiting']);assert.equal(f.doc.fullscreenElement,f.element);
 resolve();await navigation;assert.deepEqual(order,['exiting','exited','navigate']);assert.equal(f.doc.fullscreenElement,null);
});
test('a link waits for an exit already in progress rather than navigating early',async()=>{
 let resolve;const pending=new Promise(r=>{resolve=r});let opened=false;
 const f=fixture({exit:async(doc,c)=>{await pending;doc.fullscreenElement=null;c.sync();}});
 await f.controller.toggle();const leaving=f.controller.toggle();const link=f.controller.exit().then(()=>{opened=true;});
 await Promise.resolve();assert.equal(opened,false);assert.equal(f.exits,1);
 resolve();await Promise.all([leaving,link]);assert.equal(opened,true);assert.equal(f.doc.fullscreenElement,null);
});
test('failed native exit is reported so a full document navigation can close it',async()=>{
 const f=fixture({exit:async()=>{throw new Error('Exit denied');}});await f.controller.toggle();assert.equal(await f.controller.exit(),false);assert.equal(f.doc.fullscreenElement,f.element);assert.equal(f.values.at(-1),true);
});
