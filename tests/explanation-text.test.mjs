import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {explanationText,inventoryForDisplay} from '../lib/explanation-text.mjs';
test('teaching copy omits provider branding without losing the mechanical explanation',()=>{
 assert.equal(explanationText('The NVIDIA source names this mesh “gear”. Meshing teeth transfer torque.'),'Meshing teeth transfer torque.');
 assert.equal(explanationText('A region of the NVIDIA SimReady brake asset.'),'A region of the brake asset.');
});
test('details retain function and uncertainty while removing mesh naming boilerplate',()=>{
 assert.equal(explanationText('The source names this mesh radiator. It exchanges heat. This is source-named geometry, not a verified separately removable part.'),'It exchanges heat.');
 assert.equal(explanationText('This source-named pump circulates oil.'),'This pump circulates oil.');
 assert.equal(explanationText('The source calls this mesh turbine. The wheel identity is not verified.'),'The wheel identity is not verified.');
 assert.equal(explanationText('Disconnected geometry extracted from the source mesh. Mechanical identity has not been verified.'),'This piece’s name is not yet confirmed.');
});
test('all displayed part explanations are brand-free and retain source attribution metadata',async()=>{
 for(const id of await readdir(new URL('../public/models/',import.meta.url))){
  const source=JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url)));
  const display=inventoryForDisplay(source,id);
  assert.equal(display.author,source.author);assert.equal(display.license,source.license);assert.equal(display.sourceUrl,source.sourceUrl);
  assert.equal(display.parts.length,source.parts.length);
  display.parts.forEach((part,index)=>{assert.equal(part.id,source.parts[index].id);assert.ok(part.description.length>0);assert.doesNotMatch(part.description,/nvidia|sim\s*ready|source (names|calls) this mesh|source-named/i);assert.doesNotMatch(part.label,/nvidia|sim\s*ready|geometr/i);assert.doesNotMatch(part.description,/geometr/i);});
  assert.notEqual(display.parts,source.parts);
 }
});
