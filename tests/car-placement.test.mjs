import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {Vector3,Group,Quaternion} from 'three';
import {installedRotation,createCarPlacement} from '../lib/car-placement.mjs';
import {createCarSchematic} from '../lib/car-schematic.mjs';
import {carLocations} from '../lib/car-locations.mjs';
const direction=(id,from,to)=>assert.ok(new Vector3(...from).applyQuaternion(installedRotation(id)).distanceTo(new Vector3(...to))<1e-10,id);
test('outward wheel faces, hub studs and axle point across the car',()=>{
 for(const id of ['brakes','wheel-rim','axle-shaft'])direction(id,[1,0,0],[0,0,1]);
 for(const id of ['brake-rotor','ball-bearing'])direction(id,[0,1,0],[0,0,1]);
 direction('wheel-hub',[0,-1,0],[0,0,1]);direction('inner-tie-rod',[0,1,0],[0,0,1]);
});
test('belt ends face forward, spark plug tip downward and lamps outward',()=>{
 for(const id of ['engine','v12'])direction(id,[-1,0,0],[1,0,0]);
 direction('v8',[1,0,0],[1,0,0]);direction('alternator',[0,1,0],[1,0,0]);
 direction('spark-plug',[1,0,0],[0,-1,0]);direction('headlight',[1,0,0],[1,0,0]);direction('headlight',[0,1,0],[0,1,0]);
 direction('tail-light',[1,0,0],[-1,0,0]);direction('side-mirror',[1,0,0],[-1,0,0]);
});
test('body exteriors face out and upright source struts stay upright',()=>{
 for(const id of ['front-door','rear-door']){direction(id,[1,0,0],[0,0,1]);direction(id,[0,1,0],[0,1,0]);}
 for(const id of ['front-fender','rear-fender'])direction(id,[0,1,0],[0,0,1]);
 for(const id of ['suspension','front-coilover','rear-coilover'])direction(id,[0,1,0],[0,1,0]);
 direction('shock-absorber',[1,0,0],[0,1,0]);
});
test('windscreen faces front/up and steering wheel faces the driver',()=>{
 const glass=new Vector3(0,1,0).applyQuaternion(installedRotation('windscreen'));
 assert.ok(glass.x>.4&&glass.y>.8);
 const wheel=new Vector3(0,1,0).applyQuaternion(installedRotation('steering-wheel'));
 assert.ok(wheel.x<-.9&&wheel.y>.3);
});
for(const id of await readdir(new URL('../public/models/',import.meta.url))){
 test(`${id}: in-car transform preserves anchor, source edits and detail view`,async()=>{
  const inventory=JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url),'utf8'));
  const center=new Vector3(...inventory.bounds[0]).add(new Vector3(...inventory.bounds[1])).multiplyScalar(.5);
  const pose=createCarPlacement(id,center),part=new Group();part.position.fromArray(inventory.parts[0].center);part.position.x+=.025;part.rotation.z=.17;part.scale.setScalar(1.2);pose.group.add(part);
  const position=part.position.clone(),quaternion=part.quaternion.clone();
  const car=createCarSchematic(id,center);assert.ok(car.group.quaternion.equals(new Quaternion()),'car stays upright');
  for(let i=0;i<3;i++){
   pose.setEnabled(true);assert.ok(pose.group.localToWorld(center.clone()).distanceTo(center)<1e-10);
   const anchor=car.group.localToWorld(new Vector3(...carLocations[id].point));assert.ok(anchor.distanceTo(center)<1e-10);
   assert.ok(Math.abs(pose.group.quaternion.length()-1)<1e-10);assert.equal(pose.group.scale.x,1);
   assert.ok(part.position.equals(position));assert.ok(part.quaternion.equals(quaternion));
   pose.setEnabled(false);assert.ok(part.getWorldPosition(new Vector3()).distanceTo(position)<1e-10);assert.ok(pose.group.quaternion.equals(new Quaternion()));
  }
 });
}

test('oil pan sump faces downward, with its long axis along the engine',()=>{
 direction('oil-pan',[0,1,0],[0,-1,0]);direction('oil-pan',[0,0,1],[1,0,0]);
 assert.ok(carLocations['oil-pan'].point[1]<carLocations.engine.point[1]);
 assert.equal(carLocations['oil-pan'].point[2],0);
});
