import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,MeshBasicMaterial,TorusGeometry,Vector3} from 'three';
import {componentSurfaceAnchor,walkthroughConnection} from '../lib/walkthrough-flow.mjs';
function box(x,y=0,z=0){const mesh=new Mesh(new BoxGeometry(1,1,1),new MeshBasicMaterial());mesh.position.set(x,y,z);return mesh;}
test('connector endpoints meet the visible surfaces of current and next components',()=>{
 const active=new Group(),next=new Group();active.add(box(0));next.add(box(3));
 const points=walkthroughConnection(active,next);
 assert.equal(points.length,4);assert.ok(points[0].distanceTo(new Vector3(.5,0,0))<1e-9);assert.ok(points.at(-1).distanceTo(new Vector3(2.5,0,0))<1e-9);
 assert.ok(points[1].y>0);assert.ok(points[2].y>0);
});
test('installed rotation, scaling and parent positioning are reflected in anchors',()=>{
 const parent=new Group(),mesh=box(0);mesh.scale.set(2,1,1);mesh.rotation.z=Math.PI/2;parent.position.set(4,2,0);parent.add(mesh);
 const point=componentSurfaceAnchor(parent,new Vector3(4,10,0));assert.ok(point.distanceTo(new Vector3(4,3,0))<1e-7);
});
test('a wheel-centre hole falls back to the actual ring surface',()=>{
 const ring=new Mesh(new TorusGeometry(1,.1,8,32),new MeshBasicMaterial());
 const point=componentSurfaceAnchor(ring,new Vector3(0,0,4));assert.ok(point);assert.ok(Math.hypot(point.x,point.y)>.85);
});
test('no connector floats in space while the next model loads or on the final chapter',()=>{
 const active=new Group(),next=new Group();assert.deepEqual(walkthroughConnection(active,next),[]);
 active.add(box(0));assert.deepEqual(walkthroughConnection(active,next),[]);
 const empty=new Group();next.add(box(3));assert.deepEqual(walkthroughConnection(empty,next),[]);
});
test('handoff starts at the nearest active component and ends at the first upcoming one',()=>{
 const active=new Group(),next=new Group();active.add(box(-5),box(1));next.add(box(3),box(6));
 const points=walkthroughConnection(active,next);assert.equal(points[0].x,1.5);assert.equal(points.at(-1).x,2.5);
});
test('camera-facing routes bow visibly sideways while keeping both ends on surfaces',()=>{
 const active=new Group(),next=new Group();active.add(box(0));next.add(box(0,-2));
 const points=walkthroughConnection(active,next,new Vector3(0,1,5));
 for(const [point,center] of [[points[0],new Vector3()],[points.at(-1),new Vector3(0,-2,0)]]){
  const local=point.clone().sub(center);assert.ok(Math.abs(Math.max(Math.abs(local.x),Math.abs(local.y),Math.abs(local.z))-.5)<1e-7);
 }
 assert.ok(Math.abs(points[1].x)>Math.abs(points[0].x));
});
