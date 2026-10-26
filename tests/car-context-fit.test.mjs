import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {Vector3,Mesh,Line} from 'three';
import {carContextFit,installedDimensions} from '../lib/car-context-fit.mjs';
import {carLocations} from '../lib/car-locations.mjs';
import {createCarSchematic} from '../lib/car-schematic.mjs';
const load=async id=>JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url),'utf8'));
test('rim and tyre fit use their installed diameter, not their axle thickness',async()=>{
 for(const [id,reference] of [['wheel-rim',.504],['tire',.7]]){
  const {bounds}=await load(id),d=installedDimensions(id,bounds),fit=carContextFit(id,bounds);
  assert.ok(Math.abs(fit.wheel-Math.max(d.x,d.y)/reference)<1e-10);
  assert.ok(Math.abs((id==='tire'?fit.wheelRadius:fit.rimRadius)*2-Math.max(d.x,d.y))<1e-10);
 }
});
test('door height and roof length respond to the source envelope',async()=>{
 const door=carContextFit('front-door',(await load('front-door')).bounds);
 assert.ok(door.height>1.15);
 const roof=carContextFit('roof-panel',(await load('roof-panel')).bounds);
 assert.ok(roof.cabin>1.8);
 const roofLength=roof.point([.35,1.46,0])[0]-roof.point([-.88,1.46,0])[0];
 assert.ok(Math.abs(roofLength-installedDimensions('roof-panel',(await load('roof-panel')).bounds).x)<1e-8);
});
test('small parts keep car proportions rather than inflating their appearance',async()=>{
 for(const id of ['spark-plug','oil-seal','cartridge-fuse','rocker-arm']){
  const fit=carContextFit(id,(await load(id)).bounds);
  assert.deepEqual([fit.length,fit.width,fit.height,fit.wheel,fit.cabin],[1,1,1,1,1]);
 }
});
test('height and length fitting never stretch circular wheels into ellipses',async()=>{
 const inv=await load('front-door'),car=createCarSchematic('front-door',new Vector3(),inv.bounds);
 const wheels=car.group.children.filter(o=>o instanceof Line&&o.geometry.attributes.position.count===49);
 assert.equal(wheels.length,12);
 for(const wheel of wheels){
  const p=wheel.geometry.attributes.position;
  const diameterX=Math.abs(p.getX(0)-p.getX(24)),diameterY=Math.abs(p.getY(12)-p.getY(36));
  assert.ok(Math.abs(diameterX-diameterY)<1e-6);
 }
});
for(const id of await readdir(new URL('../public/models/',import.meta.url)))test(`${id}: adaptive schematic retains anchor and finite, bounded proportions`,async()=>{
 const inv=await load(id),before=JSON.stringify(inv.bounds);
 const center=new Vector3(...inv.bounds[0]).add(new Vector3(...inv.bounds[1])).multiplyScalar(.5);
 const car=createCarSchematic(id,center,inv.bounds),fit=car.fit;
 assert.ok(car.group.localToWorld(new Vector3(...fit.point(carLocations[id].point))).distanceTo(center)<1e-9);
 for(const value of [fit.length,fit.width,fit.height,fit.wheel,fit.cabin])assert.ok(Number.isFinite(value)&&value>=.6&&value<=2);
 assert.deepEqual(car.group.scale.toArray(),[1,1,1]);
 car.group.traverse(o=>{if(o instanceof Mesh||o instanceof Line){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)assert.ok([p.getX(i),p.getY(i),p.getZ(i)].every(Number.isFinite));o.geometry.dispose();}});
 assert.equal(JSON.stringify(inv.bounds),before);
});
