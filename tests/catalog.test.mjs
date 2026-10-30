import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {carLocations} from '../lib/car-locations.mjs';
const additions=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url),'utf8'));
test('all requested catalog additions have distinct real assets, lessons, provenance, and vehicle anchors',async()=>{
 assert.equal(additions.length,116);
 assert.equal(new Set(additions.map(a=>a.id)).size,116);
 assert.equal(new Set(additions.map(a=>a.package)).size,116);
 for(const asset of additions){
  const base=new URL(`../public/models/${asset.id}/`,import.meta.url);
  const inventory=JSON.parse(await readFile(new URL('inventory.json',base),'utf8'));
  assert.equal(inventory.title,asset.title);
  assert.ok(inventory.sourceUrl.endsWith('/'+asset.package+(inventory.conversion?'.glb':'')));
  if(inventory.conversion)assert.ok(inventory.originalSourceUrl.endsWith('/'+asset.package));
  assert.equal(inventory.author,'NVIDIA');assert.equal(inventory.license,'CC BY 4.0');
  assert.ok(asset.function.length>30&&asset.principle.length>30&&asset.connection.length>30);
  assert.ok(asset.lessons.length>=3&&asset.lessons.every(lesson=>lesson.title&&lesson.body.length>30));
  assert.ok(carLocations[asset.id],`missing location for ${asset.id}`);
  assert.ok((await stat(new URL('thumbnail.png',base))).size>100);
  assert.ok((await stat(new URL('model.glb',base))).size>100);
 }
});
