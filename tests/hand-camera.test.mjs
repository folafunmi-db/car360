import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera} from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {attachHandCamera} from '../lib/hand-camera.mjs';
test('hand camera smoothly rotates, zooms within limits, pans and detaches',()=>{
 const originalRaf=globalThis.requestAnimationFrame,originalCancel=globalThis.cancelAnimationFrame;
 let id=0,time=0;const frames=new Map();
 globalThis.requestAnimationFrame=callback=>{frames.set(++id,callback);return id;};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 const tick=()=>{time+=16.67;const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(time));};
 const flush=()=>{for(let n=0;frames.size&&n<200;n++)tick();assert.equal(frames.size,0);};
 try{
 const element=new EventTarget(),camera=new PerspectiveCamera(40,1,.01,100);
 camera.position.set(0,1,4);const controls=new OrbitControls(camera);controls.minDistance=1;controls.maxDistance=8;controls.update();
 let interactions=0;const detach=attachHandCamera(element,camera,controls,()=>interactions++);
 const send=motion=>element.dispatchEvent(new CustomEvent('car360-hand-motion',{detail:{rotateX:0,rotateY:0,zoom:1,panX:0,panY:0,...motion}}));
 const original=camera.position.clone();send({rotateX:.03});assert.ok(camera.position.equals(original),'samples wait for a display frame');tick();assert.ok(!camera.position.equals(original));const intermediate=camera.position.clone();flush();assert.ok(camera.position.distanceTo(intermediate)>0,'motion continues between tracking samples');
 send({zoom:.01});flush();assert.ok(Math.abs(camera.position.distanceTo(controls.target)-1)<1e-8);
 send({zoom:100});flush();assert.ok(Math.abs(camera.position.distanceTo(controls.target)-8)<1e-8);
 const target=controls.target.clone();send({panX:.02,panY:.01});flush();assert.ok(!controls.target.equals(target));
 assert.equal(interactions,4);send({rotateX:NaN});assert.equal(interactions,4);
 send({rotateX:.02});assert.ok(frames.size);element.dispatchEvent(new Event('car360-hand-stop'));assert.equal(frames.size,0);const stopped=camera.position.clone();tick();assert.ok(camera.position.equals(stopped));
 send({rotateX:.02});element.dispatchEvent(new Event('pointerdown'));assert.equal(frames.size,0,'manual control cancels queued motion');
 send({rotateX:.02});detach();assert.equal(frames.size,0);send({rotateX:.04});assert.equal(interactions,7);
 }finally{globalThis.requestAnimationFrame=originalRaf;globalThis.cancelAnimationFrame=originalCancel;}
});
test('benchmark rendering invalidates the viewer without moving the camera and stops cleanly',()=>{
 const originalRaf=globalThis.requestAnimationFrame,originalCancel=globalThis.cancelAnimationFrame;
 let id=0;const frames=new Map();globalThis.requestAnimationFrame=fn=>{frames.set(++id,fn);return id;};globalThis.cancelAnimationFrame=id=>frames.delete(id);
 try{
 const element=new EventTarget(),camera=new PerspectiveCamera(40,1,.01,100),controls=new OrbitControls(camera),before=camera.position.clone();let renders=0;controls.addEventListener('change',()=>renders++);
 const detach=attachHandCamera(element,camera,controls,()=>{});
 element.dispatchEvent(new CustomEvent('car360-hand-benchmark',{detail:true}));const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn(16));assert.equal(renders,1);assert.ok(camera.position.equals(before));
 element.dispatchEvent(new CustomEvent('car360-hand-benchmark',{detail:false}));assert.equal(frames.size,0);
 element.dispatchEvent(new CustomEvent('car360-hand-benchmark',{detail:true}));detach();assert.equal(frames.size,0);
 }finally{globalThis.requestAnimationFrame=originalRaf;globalThis.cancelAnimationFrame=originalCancel;}
});
