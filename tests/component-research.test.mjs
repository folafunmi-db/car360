import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {applyComponentResearch,componentReferences,technicalSources,matchesFor} from '../lib/component-research.mjs';
import {componentGroups,breakdownSteps} from '../lib/learning-map.mjs';
import {inventoryForDisplay} from '../lib/explanation-text.mjs';
const root=new URL('../public/models/',import.meta.url);
const load=async id=>JSON.parse(await readFile(new URL(`${id}/inventory.json`,root)));
test('all catalog models have reference anatomy and technical sources',async()=>{
 const ids=(await readdir(root)).sort();assert.deepEqual(Object.keys(componentReferences).sort(),ids);
 for(const id of ids)for(const component of componentReferences[id]){
  assert.ok(component.label&&component.description);
  const source=technicalSources[component.source];assert.ok(source?.title);assert.equal(new URL(source.url).protocol,'https:');
 }
});
test('research preserves geometry, finishes, source metadata and stable IDs across all models',async()=>{
 for(const id of await readdir(root)){
  const source=await load(id),snapshot=JSON.stringify(source),display=inventoryForDisplay(source,id);
  assert.equal(JSON.stringify(source),snapshot,'must not mutate the fetched inventory');
  assert.equal(display.parts.length,source.parts.length);
  for(const key of ['bounds','originalFaces','displayFaces','islandCount','materials','sourceUrl','license','revision'])assert.deepEqual(display[key],source[key]);
  source.parts.forEach((part,i)=>{
   for(const key of ['id','sourcePrim','sourceIsland','center','bounds','explode','materials','originalFaces','displayFaces'])assert.deepEqual(display.parts[i][key],part[key],`${id}/${part.id}/${key}`);
   assert.doesNotMatch(display.parts[i].description,/nvidia|sim\s*ready/i);
  });
 }
});
test('all new geometry matches resolve without overlapping IDs and guides target existing groups',async()=>{
 for(const id of await readdir(root)){
  const raw=await load(id),matches=matchesFor(id,raw),data=applyComponentResearch(raw,id),groups=componentGroups(data),steps=breakdownSteps({},groups);
  const selected=matches.flatMap(m=>m.ids);assert.equal(new Set(selected).size,selected.length);
  for(const match of matches){assert.ok(match.ids.length);for(const partId of match.ids)assert.ok(raw.parts.some(p=>p.id===partId));}
  assert.equal(steps.length,groups.length);
  const groupIds=groups.flatMap(group=>group.ids);assert.equal(new Set(groupIds).size,groupIds.length);
  for(const step of steps){assert.ok(groups.some(g=>g.id===step.group));assert.ok(step.technicalReferences.length);assert.notEqual(step.kind,'How it works');}
 }
});
test('typical hidden anatomy never creates invented internal highlights',async()=>{
 const data=applyComponentResearch(await load('electric-motor'),'electric-motor');
 assert.ok(componentReferences['electric-motor'].some(p=>p.label==='Rotor'));
 assert.deepEqual(componentGroups(data),[]);
 const battery=componentGroups(applyComponentResearch(await load('battery'),'battery'));
 assert.ok(battery.some(g=>g.label==='Battery terminals'));assert.ok(!battery.some(g=>/plate|separator/i.test(g.label)));
});
test('piston and coilover guides group visually matched regions into components',async()=>{
 const piston=componentGroups(applyComponentResearch(await load('piston'),'piston'));
 assert.equal(piston.find(g=>g.label==='Oil control ring assembly').ids.length,3);
 assert.equal(piston.find(g=>g.label==='Compression rings').ids.length,2);
 for(const id of ['front-coilover','rear-coilover']){
  const groups=componentGroups(applyComponentResearch(await load(id),id));assert.equal(groups.find(g=>g.label==='Coil springs').ids.length,2);for(const label of ['Coil springs','Upper spring seat','Upper mounting plate'])assert.ok(groups.some(g=>g.label===label));
  // The replacement joins some damper/bracket pieces; absent old IDs must not be relabelled.
  assert.ok(groups.every(g=>g.ids.every(id=>!id.startsWith('cp-'))));
 }
});
