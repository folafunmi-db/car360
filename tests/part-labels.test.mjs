import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {validateLabels,unassignedIds,SOURCES} from '../lib/part-labels/validate.mjs';
import {partLabelLoaders} from '../lib/part-labels/index.mjs';
import {loadAllPartLabels,partLabelsFor} from '../lib/part-labels/registry.mjs';
import {technicalSources} from '../lib/component-research.mjs';
import {inventoryForDisplay} from '../lib/explanation-text.mjs';
import {componentGroups,breakdownSteps} from '../lib/learning-map.mjs';

const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),'utf8'));
const files=(await readdir(new URL('../lib/part-labels/',import.meta.url))).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).sort();
const models=(await readdir(new URL('../public/models/',import.meta.url))).sort();
await loadAllPartLabels();

test('every catalog model has a labels file, and the lazy loader lists each one',()=>{
 assert.deepEqual(files,models);
 assert.deepEqual(Object.keys(partLabelLoaders).sort(),files);
 assert.deepEqual([...SOURCES].sort(),Object.keys(technicalSources).sort(),'validator sources must match technicalSources');
});

for(const id of files){
 test(`${id}: every piece belongs to exactly one readable, named component`,async()=>{
  const labels=partLabelsFor(id),inventory=await read(`../public/models/${id}/inventory.json`);
  assert.ok(labels,'labels registered');
  assert.deepEqual(validateLabels(labels,inventory,id),[]);
  assert.equal(labels.inventoryRevision,inventory.revision,'labels were made for a different import; re-check them');
  assert.deepEqual(unassignedIds(labels,inventory),[]);
  const ids=labels.components.flatMap(c=>c.ids);assert.equal(new Set(ids).size,inventory.parts.length);
  for(const c of labels.components){
   assert.doesNotMatch(c.label,/^(island|model piece|piece|part|region)\b|island \d|region \d+$|^\d+$/i,c.label);
   // Learners never see raw model axes ("+X end", "-Z side").
   assert.doesNotMatch(`${c.label} ${c.description}`,/(^|[\s(])[+\-−][XYZ]\b/,c.label);
  }
  const unidentified=labels.components.filter(c=>c.category==='unidentified').reduce((n,c)=>n+c.ids.length,0);
  assert.ok(unidentified/inventory.parts.length<0.05,`${unidentified} unidentified pieces`);
 });
 test(`${id}: the app shows a named component wherever the model is clicked`,async()=>{
  const labels=partLabelsFor(id),inventory=await read(`../public/models/${id}/inventory.json`);
  const display=inventoryForDisplay(inventory,id);
  assert.equal(display.parts.filter(p=>p.confidence==='geometric').length,0);
  const byId=new Map(display.parts.map(p=>[p.id,p]));
  for(const c of labels.components)for(const partId of c.ids)assert.equal(byId.get(partId).label,c.label);
  const groups=componentGroups(display),steps=breakdownSteps({},groups);
  assert.equal(new Set(groups.flatMap(g=>g.ids)).size,inventory.parts.length);
  for(const step of steps)assert.ok(step.technicalReferences.length,`${step.title} has background reading`);
 });
}

test('human-verified entries get their own wording',async()=>{
 const inventory=await read('../public/models/engine/inventory.json'),labels=partLabelsFor('engine'),[first]=labels.components;
 const parts=inventory.parts.map(p=>first.ids.includes(p.id)?{...p,label:first.label,description:first.description,confidence:'human verified',componentId:'x'}:p);
 assert.equal(componentGroups({...inventory,parts}).find(g=>g.ids.includes(first.ids[0])).confidence,'Checked by a person');
 const reviewed={...labels,components:labels.components.map(c=>c===first?{...c,evidence:'human verified',reviewed:true}:c)};
 assert.deepEqual(validateLabels(reviewed,inventory,'engine'),[]);
});

test('labels never name hidden internals the model does not show',()=>{
 // The electric motor and battery are closed housings: their windings, magnets, cells and plates are not modelled.
 for(const c of partLabelsFor('electric-motor')?.components??[])assert.doesNotMatch(c.label,/\b(rotor|stator|winding|magnet)s?\b/i,c.label);
 for(const c of partLabelsFor('battery')?.components??[])assert.doesNotMatch(c.label,/\b(cell|separator|electrolyte)s?\b|\bplates?\b(?! ·)/i,c.label);
});
