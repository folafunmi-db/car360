import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {BoxGeometry,Mesh,MeshStandardMaterial,Texture,Raycaster,Vector3,Plane,FrontSide,DoubleSide} from 'three';
import {DEFAULT_CUTAWAY,normalizeCutaway,sectionPlane,pointSurvivesSection,applySectionMaterial} from '../lib/cutaway.mjs';
import {parseView,encodeView} from '../lib/share-view.mjs';
import {symptomsFor,symptomSources} from '../lib/symptoms.mjs';

test('section axes and flip retain the correct side for every catalog model',async()=>{
 for(const id of await readdir(new URL('../public/models/',import.meta.url))){
  const inventory=JSON.parse(await readFile(new URL(`../public/models/${id}/inventory.json`,import.meta.url)));
  for(const axis of ['x','y','z'])for(const flipped of [false,true]){
   const plane=sectionPlane(inventory.bounds,{enabled:true,axis,position:.5,flipped}),i={x:0,y:1,z:2}[axis];
   const center=inventory.bounds[0].map((n,j)=>(n+inventory.bounds[1][j])*.5),low=[...center],high=[...center];
   const span=inventory.bounds[1][i]-inventory.bounds[0][i];low[i]-=span*.2;high[i]+=span*.2;
   assert.ok(plane.normal.every(Number.isFinite));assert.ok(Number.isFinite(plane.constant));
   const threePlane=new Plane(new Vector3(...plane.normal),plane.constant);
   assert.equal(pointSurvivesSection(low,plane),threePlane.distanceToPoint(new Vector3(...low))>=-1e-7);
   if(span>1e-6){assert.equal(pointSurvivesSection(high,plane),!flipped);assert.equal(pointSurvivesSection(low,plane),flipped);}
  }
 }
});
test('a cut-away front face cannot intercept selection of a surviving rear face',()=>{
 const mesh=new Mesh(new BoxGeometry(2,2,2),new MeshStandardMaterial({side:DoubleSide}));mesh.updateMatrixWorld();
 const hits=new Raycaster(new Vector3(0,0,5),new Vector3(0,0,-1)).intersectObject(mesh);
 const plane=sectionPlane([[-1,-1,-1],[1,1,1]],{axis:'z',position:.5,flipped:true});
 assert.ok(hits.length>=2);assert.ok(hits[0].point.z>0);
 const retained=hits.find(hit=>pointSurvivesSection(hit.point.toArray(),plane));assert.ok(retained);assert.ok(retained.point.z<0);
 mesh.geometry.dispose();mesh.material.dispose();
});
test('repeated section changes restore source sides, clipping and all authored finishes',()=>{
 const map=new Texture(),material=new MeshStandardMaterial({color:0x3255aa,map,metalness:.7,roughness:.2,opacity:.8,side:FrontSide});
 material.emissive.set(0x112233);const source={color:material.color.clone(),emissive:material.emissive.clone(),planes:material.clippingPlanes};
 for(let i=0;i<4;i++){
  const plane=new Plane(new Vector3(1,0,0),i/10);applySectionMaterial(material,plane);
  assert.equal(material.side,DoubleSide);assert.equal(material.clippingPlanes[0],plane);
  applySectionMaterial(material,null);assert.equal(material.side,FrontSide);assert.equal(material.clippingPlanes,source.planes);
  assert.ok(material.color.equals(source.color));assert.ok(material.emissive.equals(source.emissive));assert.equal(material.map,map);assert.equal(material.metalness,.7);assert.equal(material.roughness,.2);assert.equal(material.opacity,.8);
 }
 material.dispose();map.dispose();
});
test('slice validation and shared links preserve controls without breaking older links',()=>{
 assert.deepEqual(normalizeCutaway(null),DEFAULT_CUTAWAY);
 assert.equal(normalizeCutaway({axis:'bad',position:Infinity}).position,.5);
 assert.equal(normalizeCutaway({position:-100}).position,0);assert.equal(normalizeCutaway({position:100}).position,1);
 const view={asset:'brakes',cutaway:{enabled:true,axis:'z',position:.7,flipped:true,guide:false}};
 assert.deepEqual(parseView(encodeView(view),['brakes']).cutaway,view.cutaway);
 assert.equal(parseView(encodeView({asset:'brakes'}),['brakes']).cutaway,undefined);
});
test('symptom profiles cover the catalog with valid links and documented source scopes',async()=>{
 const additional=JSON.parse(await readFile(new URL('../lib/additional-assets.json',import.meta.url)));
 const core=[['brakes','Braking'],['engine','Powertrain'],['v8','Powertrain'],['v12','Powertrain'],['suspension','Suspension'],['alternator','Electrical']].map(([id,category])=>({id,category}));
 const catalog=[...core,...additional],ids=new Set(catalog.map(a=>a.id));
 for(const asset of catalog){
  const profile=symptomsFor(asset);assert.ok(profile.scope);assert.ok(profile.items.length>0,asset.id);
  for(const item of profile.items){assert.ok(item.title);assert.ok(item.observation);assert.ok(item.causes.length>0);if(!['visual','mirrors'].includes(profile.key))assert.ok(item.sources.length>0,asset.id);
   for(const cause of item.causes)if(cause.part)assert.ok(ids.has(cause.part),cause.part);
   for(const id of item.sources){assert.ok(symptomSources[id],id);assert.equal(new URL(symptomSources[id].url).protocol,'https:');}
  }
 }
 assert.equal(symptomsFor({id:'brakes',category:'Braking'}).key,'braking');
 assert.equal(symptomsFor({id:'alternator',category:'Electrical'}).key,'charging');
 assert.equal(symptomsFor({id:'fuel-injector',category:'Fuel & intake'}).key,'injector');
 assert.equal(symptomsFor({id:'side-mirror',category:'Body & structure'}).key,'mirrors');
});
