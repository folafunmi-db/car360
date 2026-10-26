import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { Vector3, Box3, Mesh, Line } from 'three';
import { createCarSchematic } from '../lib/car-schematic.mjs';
import {installedRotation} from '../lib/car-placement.mjs';
import { carLocations } from '../lib/car-locations.mjs';

for (const assetId of await readdir(new URL('../public/models/',import.meta.url))) {
 test(`${assetId}: generic car anchor aligns with assembly centre in source metres`, async()=>{
  const inventory=JSON.parse(await readFile(new URL(`../public/models/${assetId}/inventory.json`,import.meta.url),'utf8'));
  const center=new Vector3(...inventory.bounds[0]).add(new Vector3(...inventory.bounds[1])).multiplyScalar(.5);
  const car=createCarSchematic(assetId,center), location=carLocations[assetId];
  assert.ok(car.group.localToWorld(new Vector3(...location.point)).distanceTo(center)<1e-10,'source assembly is not moved to create the schematic');
  assert.ok(car.bounds.containsPoint(center));
  const size=car.bounds.getSize(new Vector3());assert.ok(Math.max(...size.toArray())>4.4&&Math.max(...size.toArray())<5.1,'car proportions use real metres');
  let vertices=0;
  car.group.traverse(o=>{
   if(o instanceof Mesh || o instanceof Line){assert.ok(!o.userData.partId,'schematic is not source-selectable geometry');const positions=o.geometry.getAttribute('position');vertices+=positions.count;for(let i=0;i<positions.count;i++)assert.ok([positions.getX(i),positions.getY(i),positions.getZ(i)].every(Number.isFinite));for(const m of Array.isArray(o.material)?o.material:[o.material]){assert.ok(m.transparent);assert.equal(m.depthWrite,false);assert.ok(m.opacity>0&&m.opacity<.6);}}
  });
  assert.ok(vertices<2500,'schematic remains lightweight');
  const before=new Box3().setFromObject(car.group);car.setTheme(true);car.setTheme(false);const after=new Box3().setFromObject(car.group);assert.ok(before.min.distanceTo(after.min)<1e-12);assert.ok(before.max.distanceTo(after.max)<1e-12,'theme changes never move the locator');
  if(assetId==='brakes'){const discNormal=new Vector3(1,0,0).applyQuaternion(installedRotation(assetId));assert.ok(discNormal.dot(new Vector3(0,0,1))>.999,'disc face points toward the outer wheel');}
  car.group.traverse(o=>{if(o instanceof Mesh||o instanceof Line)o.geometry.dispose();});
 });
}
test('unknown assets fail explicitly rather than assigning a misleading location',()=>{
 assert.throws(()=>createCarSchematic('unknown',new Vector3()),/No schematic location/);
});
