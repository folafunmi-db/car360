import test from 'node:test';
import assert from 'node:assert/strict';
import {BoxGeometry,Group,Mesh,MeshStandardMaterial,Raycaster,Vector3,Line,BufferGeometry,LineBasicMaterial} from 'three';
import {walkthroughSelectionObjects,pickWalkthroughPart,isWalkthroughClick} from '../lib/walkthrough-selection.mjs';
function part(id,z=0){const group=new Group();group.userData.walkthroughPartId=id;const mesh=new Mesh(new BoxGeometry(1,1,1),new MeshStandardMaterial({color:'#2b4868',metalness:.7}));group.add(mesh);group.position.z=z;return group;}
test('panel selection maps to every displayed instance, including faded upcoming parts',()=>{
 const current=new Group(),preview=new Group(),a=part('tire'),b=part('tire'),rim=part('wheel-rim');current.add(a);preview.add(b,rim);
 assert.deepEqual(walkthroughSelectionObjects([current,preview],'tire'),[a,b]);
 assert.deepEqual(walkthroughSelectionObjects([current,preview],'wheel-rim'),[rim]);
 assert.deepEqual(walkthroughSelectionObjects([current,preview],null),[]);
 assert.deepEqual(walkthroughSelectionObjects([current,preview],'not-displayed'),[]);
 const material=a.children[0].material;assert.equal(material.color.getHex(),0x2b4868);assert.equal(material.metalness,.7);assert.equal(material.opacity,1);
});
test('a model click resolves a nested mesh back to its panel catalog name',()=>{
 const current=new Group(),preview=new Group(),starter=part('starter'),flywheel=part('flywheel',-3);current.add(starter);preview.add(flywheel);
 current.updateMatrixWorld(true);preview.updateMatrixWorld(true);
 const ray=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1));
 assert.equal(pickWalkthroughPart(ray,[current,preview]),'starter');
 starter.visible=false;assert.equal(pickWalkthroughPart(ray,[current,preview]),'flywheel');
 preview.visible=false;assert.equal(pickWalkthroughPart(ray,[current,preview]),null);
});
test('schematic and teaching line hits do not select a part',()=>{
 const group=new Group(),line=new Line(new BufferGeometry().setFromPoints([new Vector3(-1,0,0),new Vector3(1,0,0)]),new LineBasicMaterial());group.add(line);group.updateMatrixWorld(true);
 const ray=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1));assert.equal(pickWalkthroughPart(ray,[group]),null);
});
test('orbit gestures, pinches and secondary-button clicks do not change selection',()=>{
 const start={pointerId:1,clientX:10,clientY:20},end={...start,button:0,isPrimary:true};
 assert.equal(isWalkthroughClick(start,end),true);assert.equal(isWalkthroughClick(start,{...end,clientX:15}),true);
 for(const value of [{...end,clientX:16},{...end,clientY:26},{...end,pointerId:2},{...end,isPrimary:false},{...end,button:2}])assert.equal(isWalkthroughClick(start,value),false);
 assert.equal(isWalkthroughClick(null,end),false);
});
