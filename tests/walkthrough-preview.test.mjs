import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,Texture} from 'three';
import {PREVIEW_OPACITY,upcomingModels,setTourOpacity} from '../lib/walkthrough-preview.mjs';
import {walkthroughSteps} from '../lib/walkthrough.mjs';
test('only the immediately upcoming chapter is previewed; the final chapter has none',()=>{
 for(let i=0;i<walkthroughSteps.length-1;i++)assert.deepEqual(upcomingModels(walkthroughSteps,i),walkthroughSteps[i+1].models);
 assert.deepEqual(upcomingModels(walkthroughSteps,walkthroughSteps.length-1),[]);
});
test('an already-active instance is not overlaid with a duplicate ghost',()=>{
 const a={id:'a',at:[0,0,0],side:1},otherSide={...a,side:-1},anotherPosition={...a,at:[1,0,0]};
 assert.deepEqual(upcomingModels([{models:[a]},{models:[a,otherSide,anotherPosition]}],0),[otherSide,anotherPosition]);
});
test('preview promotes to original opacity, colour, textures and depth behavior',()=>{
 const texture=new Texture(),source=new MeshStandardMaterial({color:'#b57024',map:texture,metalness:.8,roughness:.2});
 const instance=source.clone();setTourOpacity(instance,PREVIEW_OPACITY,true);
 assert.equal(instance.opacity,PREVIEW_OPACITY);assert.equal(instance.transparent,true);assert.equal(instance.depthWrite,false);
 assert.equal(source.opacity,1);assert.equal(source.transparent,false);assert.equal(source.depthWrite,true);
 setTourOpacity(instance,.5);assert.equal(instance.opacity,.5);
 setTourOpacity(instance,1);assert.equal(instance.opacity,1);assert.equal(instance.transparent,false);assert.equal(instance.depthWrite,true);
 assert.equal(instance.color.getHex(),source.color.getHex());assert.equal(instance.map,texture);assert.equal(instance.roughness,.2);assert.equal(instance.metalness,.8);
});
test('original translucent surfaces remain translucent after preview and promotion',()=>{
 const material=new MeshStandardMaterial({transparent:true,opacity:.35,depthWrite:false});
 setTourOpacity(material,PREVIEW_OPACITY,true);assert.equal(material.opacity,.35*PREVIEW_OPACITY);
 setTourOpacity(material,1);assert.equal(material.opacity,.35);assert.equal(material.transparent,true);assert.equal(material.depthWrite,false);
});
