import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {componentGroups,breakdownSteps,relatedIds,systems,systemFor} from '../lib/learning-map.mjs';
import {parseView,encodeView} from '../lib/share-view.mjs';
const inventory=async id=>JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url)));
test('named groups never promote unknown islands to mechanical components',async()=>{
 for(const id of ['engine','brakes','manual-transmission','piston','suspension']){
  const data=await inventory(id),groups=componentGroups(data);
  for(const group of groups)for(const id of group.ids){const part=data.parts.find(p=>p.id===id);assert.ok(part);assert.notEqual(part.confidence,'geometric');}
  assert.equal(new Set(groups.flatMap(g=>g.ids)).size,groups.flatMap(g=>g.ids).length);
 }
});
test('source-named transmission groups retain all authored regions',async()=>{
 const data=await inventory('manual-transmission'),groups=componentGroups(data);
 const output=groups.find(g=>g.label==='Output shaft');assert.ok(output);assert.ok(output.ids.length>1);assert.equal(output.confidence,'Source-named geometry');
});
test('guided breakdown targets only identified components and adds no generic chapters',async()=>{
 const groups=componentGroups(await inventory('brakes')),asset={function:'Clamps the rotor.',connection:'Joins the hub.',lessons:[{title:'How it works',body:'System lesson.'}]};
 const steps=breakdownSteps(asset,groups);
 assert.equal(steps.length,groups.length);
 for(const step of steps){assert.ok(step.explosion>=0&&step.explosion<=1);assert.ok(groups.some(g=>g.id===step.group));assert.notEqual(step.body,asset.function);assert.notEqual(step.body,asset.connection);assert.notEqual(step.kind,'How it works');}
 assert.deepEqual(breakdownSteps(asset,[]),[]);
});
test('system links and related navigation only link catalog assets',async()=>{
 const additional=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url)));
 const core=[{id:'engine',category:'Powertrain'},{id:'brakes',category:'Braking'},{id:'v8',category:'Powertrain'},{id:'v12',category:'Powertrain'},{id:'suspension',category:'Suspension'},{id:'alternator',category:'Electrical'}];
 const assets=[...core,...additional],ids=new Set(assets.map(a=>a.id));
 for(const system of systems)for(const node of system.nodes)assert.ok(ids.has(node.id),node.id);
 for(const asset of assets){assert.ok(systemFor(asset.category).categories.includes(asset.category));const related=relatedIds(asset,assets);assert.ok(related.length>0);assert.ok(!related.includes(asset.id));assert.equal(new Set(related).size,related.length);for(const id of related)assert.ok(ids.has(id));}
 assert.ok(relatedIds(additional.find(a=>a.id==='piston'),assets).includes('crankshaft'));
 assert.ok(relatedIds(additional.find(a=>a.id==='oil-filter'),assets).includes('oil-pump'));
 assert.ok(relatedIds(additional.find(a=>a.id==='head-gasket'),assets).includes('cylinder-head'));
});
test('shared view round trips camera, selection and inspection controls',()=>{
 const view={v:1,asset:'brakes',selected:'mesh01-island0001',group:null,explosion:.4,car:false,isolate:true,context:true,camera:{position:[2,3,4],target:[0,0,0]}};
 assert.deepEqual(parseView(encodeView(view),['brakes']),view);
});
test('invalid shared states cannot choose unknown assets or invalid cameras',()=>{
 assert.equal(parseView('#view=garbage',['brakes']),null);
 assert.equal(parseView(encodeView({asset:'missing'}),['brakes']),null);
 const view=parseView(encodeView({asset:'brakes',explosion:10,camera:{position:[0,0,0],target:[0,0,0]}}),['brakes']);
 assert.equal(view.explosion,1);assert.equal(view.camera,undefined);
 assert.equal(parseView('#view='+'x'.repeat(6001),['brakes']),null);
});

test('component guides include every identified group without the former six-step limit',()=>{
 const groups=Array.from({length:10},(_,i)=>({id:`group-${i}`,label:`Identified group ${i}`,description:`Reviewed description ${i}`,ids:[`part-${i}`]}));
 const asset={id:'brakes',category:'Braking',title:'Disc brake assembly',function:'An assembly overview.',connection:'The assembly connection.',lessons:[{title:'Repeated overview',body:'An assembly overview.'},{title:'Apply pressure',body:'A separate mechanism explanation.'},{title:'Repeated context',body:'The assembly connection.'}]};
 const steps=breakdownSteps(asset,groups);
 assert.deepEqual(steps.map(s=>s.group),groups.map(g=>g.id));
 assert.equal(steps.filter(s=>s.kind==='How it works').length,0);
 assert.equal(steps.filter(s=>s.body===asset.function).length,0);
 assert.equal(steps.filter(s=>s.body===asset.connection).length,0);
 assert.ok(steps.every(step=>!step.car));
});

test('guided breakdowns stay within the selected assembly',async()=>{
 const assets=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url)));
 for(const asset of assets){
  const groups=componentGroups(await inventory(asset.id)),steps=breakdownSteps(asset,groups);
  assert.equal(steps.length,groups.length);
  assert.ok(steps.every(step=>step.kind!=='Related model'&&!('references' in step)));
  for(const group of groups)assert.ok(steps.some(step=>step.group===group.id));
  for(const step of steps)if(step.group)assert.ok(groups.some(group=>group.id===step.group));
 }
});
