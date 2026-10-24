import {test} from 'node:test';
import assert from 'node:assert/strict';
import {componentTeaching,orderedComponents} from '../lib/component-teaching.mjs';
import {breakdownSteps} from '../lib/learning-map.mjs';
import {glossary,glossarySegments,searchGlossary} from '../lib/mechanical-glossary.mjs';
test('relationship highlights resolve only to identified components in this assembly',()=>{
 const groups=[{id:'caliper',label:'Caliper body'},{id:'rotor',label:'Rotor & hat'}];
 const teaching=componentTeaching('Caliper body',groups,'caliper');
 assert.equal(teaching.relationships.find(r=>r.target==='Brake pads').group,null);
 assert.equal(teaching.relationships.find(r=>r.target==='Rotor & hat').group,'rotor');
 assert.ok(teaching.relationships.every(r=>r.group!=='caliper'));
 assert.deepEqual(componentTeaching('Island 123',groups).relationships,[]);
});
test('piston guides follow force transfer while retaining every supported component',()=>{
 const groups=['Connecting rod','Piston pin region','Compression rings','Piston body'].map((label,i)=>({id:String(i),label,description:label,ids:[`mesh-${i}`]}));
 const before=JSON.stringify(groups),steps=breakdownSteps({},groups);
 assert.deepEqual(steps.map(step=>step.title),['Piston body','Compression rings','Piston pin region','Connecting rod']);
 assert.equal(JSON.stringify(groups),before);
 assert.equal(new Set(steps.map(step=>step.group)).size,groups.length);
 assert.ok(steps.every(step=>step.insight&&step.explosion<=.3));
 assert.deepEqual(orderedComponents([{label:'Anonymous A'},{label:'Anonymous B'}]).map(g=>g.label),['Anonymous A','Anonymous B']);
});
test('a source mesh name alone does not establish visible component shape',()=>{
 const steps=breakdownSteps({},[{id:'cam-fragments',label:'Camshaft geometry',description:'Source-named regions.',confidence:'Source-named geometry',ids:['end-ring']}]);
 assert.equal(steps[0].insight,null);
});
test('glossary lookup keeps text intact and respects word boundaries',()=>{
 const text='Hydraulic pressure moves a caliper piston; bearings differ from a bearing.';
 const segments=glossarySegments(text);
 assert.equal(segments.map(s=>s.text).join(''),text);
 assert.equal(segments[0].entry.term,'Hydraulic pressure');
 assert.ok(segments.some(s=>s.entry?.term==='Caliper'));
 assert.ok(!glossarySegments('rotorcraft').some(s=>s.entry));
 assert.ok(glossarySegments('Bearings support shafts.').some(s=>s.entry?.term==='Bearing'));
 assert.equal(new Set(glossary.map(entry=>entry.term.toLowerCase())).size,glossary.length);
});
test('glossary searches titles only without interpreting query syntax',()=>{
 assert.deepEqual(searchGlossary('shaft surface'),[]);
 assert.deepEqual(searchGlossary('TORQUE').map(entry=>entry.term),['Torque']);
 assert.deepEqual(searchGlossary('hydraulic').map(entry=>entry.term),['Hydraulic pressure']);
 assert.deepEqual(searchGlossary('  connecting rod ').map(entry=>entry.term),['Connecting rod']);
 assert.deepEqual(searchGlossary('[.+'),[]);
 assert.equal(searchGlossary(' ').length,glossary.length);
});
