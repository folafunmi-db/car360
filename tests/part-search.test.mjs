import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPartSearch,partAliases} from '../lib/part-search.mjs';
const additional=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url)));
const assets=[{id:'brakes',title:'Disc brake assembly',category:'Braking'},...['engine','v8','v12'].map((id,i)=>({id,title:`V${[6,8,12][i]} engine`,category:'Powertrain'})),{id:'suspension',title:'Suspension strut',category:'Suspension'},{id:'alternator',title:'Alternator',category:'Electrical'},...additional];
const search=createPartSearch(assets),ids=query=>search(query).map(asset=>asset.id);
test('common mechanic names find their catalog counterparts',()=>{
 for(const [query,id] of [['bonnet','bonnet'],['hood','bonnet'],['pollen filter','cabin-filter'],['cam belt','timing-belt'],['fan belt','serpentine-belt'],['headlamp','headlight'],['washer bottle','washer-reservoir'],['headliner','headlining'],['quarter panel','rear-fender']])assert.ok(ids(query).includes(id),query);
 for(const [query,id] of [['sump','oil-pan'],['track rod end','outer-tie-rod'],['prop shaft','drive-shaft'],['silencer','muffler'],['ECU','engine-control-module'],['tyre','tire'],['rack gaiter','steering-rack-boot'],['brake servo','brake-booster'],['coolant pump','water-pump'],['clutch disk','clutch-plate'],['stabiliser link','stabilizer-link']])assert.ok(ids(query).includes(id),query);
 assert.deepEqual(new Set(ids('wishbone')),new Set(['upper-control-arm','lower-control-arm']));
 assert.ok(ids('tyr').includes('tire'));assert.ok(ids('stabilis').includes('stabilizer-link'));
});
test('spelling, plural forms, spaces and small typos are accepted',()=>{
 for(const [query,id] of [['DISK BRAKES','brakes'],['  break pads  ','brake-pad'],['crank shaft','crankshaft'],['V-8','v8'],['oil pumps','oil-pump'],['alternater','alternator'],['wishboen','upper-control-arm'],['carburettor','carburetor']])assert.ok(ids(query).includes(id),query);
});
test('exact titles rank before similar matches and context distinctions survive',()=>{
 assert.equal(ids('brake pad')[0],'brake-pad');assert.equal(ids('fuel pump')[0],'fuel-pump');
 assert.ok(!ids('oil pump').includes('fuel-pump'));assert.ok(!ids('outer tie rod').includes('inner-tie-rod'));
 assert.deepEqual(ids('oxygen sensor'),[]);assert.deepEqual(ids('[.+'),[]);
});
test('category filtering, catalog order and inventory coverage are preserved',()=>{
 assert.deepEqual(search('').map(a=>a.id),assets.map(a=>a.id));
 assert.ok(search('wishbone','Suspension').length);assert.deepEqual(search('wishbone','Electrical'),[]);
 assert.deepEqual(search('','Electrical').map(a=>a.id),assets.filter(a=>a.category==='Electrical').map(a=>a.id));
 for(const id of Object.keys(partAliases))assert.ok(assets.some(a=>a.id===id),id);
 for(const asset of assets)assert.equal(search(asset.title)[0]?.id,asset.id,asset.title);
});

test('regional workshop names work globally without changing canonical titles',()=>{
 for(const [query,id] of [['brain box','engine-control-module'],['brain-box','engine-control-module'],['brainbox','engine-control-module'],['kick starter','starter'],['kickstarter','starter'],['top gasket','head-gasket'],['top cylinder gasket','head-gasket'],['stabiliser linkage','stabilizer-link'],['shocker','shock-absorber'],['shocker mount','strut-top-mount'],['H7 globe','h7-bulb']])assert.equal(ids(query)[0],id,query);
 assert.equal(search('brain box')[0].title,assets.find(a=>a.id==='engine-control-module').title);
 assert.deepEqual(search('brain box','Braking'),[]);
 assert.ok(!ids('top gasket').includes('intake-manifold-gasket'));
 assert.ok(!ids('shocker mount').includes('shock-absorber'));
 assert.ok(!ids('globe').includes('headlight'));
 assert.deepEqual(new Set(ids('globes')),new Set(['h1-bulb','h7-bulb','h11-bulb','p21w-bulb','py21w-bulb','w5w-bulb','c5w-bulb']));
 assert.ok(ids('linkage').includes('stabilizer-link'));
});

test('regional aliases have country provenance and only reference existing models',async()=>{
 const {regionalPartNames}=await import('../lib/regional-part-names.mjs');
 for(const entry of regionalPartNames){
  assert.ok(entry.countries.length&&entry.names.length&&entry.assetIds.length);
  assert.equal(new URL(entry.source).protocol,'https:');
  for(const country of entry.countries)assert.match(country,/^[A-Z]{2}$/);
  for(const id of entry.assetIds){
   assert.ok(assets.some(asset=>asset.id===id),id);
   for(const name of entry.names)assert.ok(ids(name).includes(id),`${name}: ${id}`);
  }
 }
});

test('Nigerian workshop names find the intended parts or containing assemblies',()=>{
 for(const [query,id] of [['Boris','wheel-hub'],['wheel boris','wheel-hub'],['engine seat','engine-mount'],['engine seating','engine-mount'],['engine sitting','engine-mount'],['shaft head','axle-shaft'],['shaft cup','axle-shaft'],['inner shaft cup','axle-shaft'],['auxiliary gear','transfer-case'],['injector nozzle','fuel-injector'],['Indomie','catalytic-converter'],['master brake','master-cylinder']])assert.equal(ids(query)[0],id,query);
 assert.deepEqual(new Set(ids('camber').slice(0,2)),new Set(['upper-control-arm','lower-control-arm']));
 for(const [query,expected] of [['packing',['head-gasket','intake-manifold-gasket']],['salancer',['muffler','exhaust-assembly']],['shaft',['axle-shaft','drive-shaft']]]){
  const matches=ids(query);
  for(const id of expected)assert.ok(matches.includes(id),`${query}: ${id}`);
 }
 assert.equal(search('Boris')[0].title,'Wheel hub / ABS assembly');
 assert.deepEqual(search('Boris','Electrical'),[]);
 assert.ok(!ids('shaft head').includes('cylinder-head'));
 assert.ok(!ids('shaft cup').includes('clutch-plate'));
});

test('Spanish, French, German and Portuguese workshop names work across the catalog',()=>{
 for(const [query,id] of [['balatas','brake-pad'],['cáliper','brake-caliper'],['mordaza','brake-caliper'],['banda de tiempo','timing-belt'],['cofre','bonnet'],['capot','bonnet'],['rines','wheel-rim'],['cardan','axle-shaft'],['tete de cardan','axle-shaft'],['silencieux','muffler'],['LIMA','alternator'],['Li Ma','alternator'],['Anlasser','starter'],['Kerze','spark-plug'],['Auspufftopf','muffler'],['embreagem','clutch-plate'],['embraiagem','clutch-plate'],['travoes','brakes'],['freios','brakes'],['coxim de motor','engine-mount'],['homocinetica','axle-shaft'],['deposito de combustivel','fuel-tank']])assert.equal(ids(query)[0],id,query);
 for(const [query,expected] of [['llanta',['tire','wheel-rim']],['balero',['ball-bearing','wheel-hub']],['ruleman',['ball-bearing','wheel-hub']],['horquilla',['upper-control-arm','lower-control-arm']],['bandeja',['upper-control-arm','lower-control-arm']]]){
  assert.deepEqual(new Set(ids(query)),new Set(expected),query);
 }
 assert.deepEqual(search('llanta','Suspension').map(a=>a.id),['tire','wheel-rim'].filter(id=>assets.find(a=>a.id===id).category==='Suspension'));
 assert.equal(search('cofre')[0].title,assets.find(a=>a.id==='bonnet').title);
 assert.ok(!ids('cardan').includes('steering-gearbox'));
});
