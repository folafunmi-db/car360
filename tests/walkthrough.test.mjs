import test from 'node:test';
import assert from 'node:assert/strict';
import {stat} from 'node:fs/promises';
import {walkthroughSteps,advanceWalkthrough,cinematicPose} from '../lib/walkthrough.mjs';
test('walkthrough covers starting, combustion and the complete RWD power path',()=>{
 const ids=walkthroughSteps.map(step=>step.id);assert.equal(new Set(ids).size,ids.length);
 assert.deepEqual(ids,['overview','battery','control','starter','fuel','spark','pistons','running','clutch','shaft','differential','motion']);
 for(const step of walkthroughSteps){assert.ok(step.body.length>80);assert.ok(step.duration>=7);assert.ok(step.energy);assert.ok(Math.hypot(...step.camera.map((v,i)=>v-step.target[i]))>.1);for(const point of [step.camera,step.target,...step.flow])assert.ok(point.length===3&&point.every(Number.isFinite));}
});
test('every chapter references existing full-detail model and inventory assets',async()=>{
 for(const id of new Set(walkthroughSteps.flatMap(step=>step.models.map(model=>model.id)))){
  for(const file of ['model.glb','inventory.json'])assert.ok((await stat(new URL(`../public/models/${id}/${file}`,import.meta.url))).size>0);
 }
 for(const step of walkthroughSteps){assert.ok(new Set(step.models.map(model=>model.id)).size<=3,'only relevant parts are loaded');for(const model of step.models){assert.ok(model.at.every(Number.isFinite));assert.ok(model.side===1||model.side===-1);}}
 assert.equal(walkthroughSteps.at(-1).models.filter(model=>model.id==='tire').length,4);
});
test('chapter clock freezes on pause, loading and hidden tabs and cannot skip chapters after a long frame',()=>{
 assert.equal(advanceWalkthrough(2,1,8,false,true),2);assert.equal(advanceWalkthrough(2,1,8,true,false),2);assert.equal(advanceWalkthrough(2,1,8,true,true,false),2);
 assert.equal(advanceWalkthrough(2,60,8,true,true),2.1);assert.equal(advanceWalkthrough(2,-1,8,true,true),2);assert.equal(advanceWalkthrough(7.99,.1,8,true,true),8);
});
test('cinematic camera stays finite and meets every chapter target from either direction',()=>{
 for(let i=1;i<walkthroughSteps.length;i++)for(const [a,b] of [[walkthroughSteps[i-1],walkthroughSteps[i]],[walkthroughSteps[i],walkthroughSteps[i-1]]]){
  const from={position:a.camera,target:a.target},to={position:b.camera,target:b.target};
  for(const t of [0,.1,.5,.9,1]){const pose=cinematicPose(from,to,t);assert.ok([...pose.position,...pose.target].every(Number.isFinite));assert.ok(Math.hypot(...pose.position.map((v,j)=>v-pose.target[j]))>.1);}
  const end=cinematicPose(from,to,1);for(let j=0;j<3;j++){assert.ok(Math.abs(end.position[j]-to.position[j])<1e-10);assert.ok(Math.abs(end.target[j]-to.target[j])<1e-10);}
 }
});
test('walkthrough analytics uses only the canonical page path',async()=>{
 const {sanitizeAnalyticsEvent}=await import('../lib/analytics-policy.mjs');
 assert.equal(sanitizeAnalyticsEvent('$pageview',{page_path:'/walkthrough'}).page_path,'/walkthrough');
 assert.equal(sanitizeAnalyticsEvent('$pageview',{page_path:'/walkthrough?private=value'}).page_path,undefined);
});
