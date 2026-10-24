import test from 'node:test';
import assert from 'node:assert/strict';
import {MeshStandardMaterial,Texture} from 'three';
import {rememberSourceSurface,setSurfaceFaded} from '../lib/material-surface.mjs';
test('context fade restores source opacity and preserves colors, emission, and textures',()=>{
 const texture=new Texture();const source=new MeshStandardMaterial({color:0x1255cc,map:texture,metalness:.7,roughness:.25,opacity:.45,transparent:true,depthWrite:false});source.emissive.set(0x112233);
 const material=rememberSourceSurface(source.clone());
 const color=material.color.clone(),emissive=material.emissive.clone();
 for(let i=0;i<3;i++){setSurfaceFaded(material,true);assert.equal(material.opacity,.45*.13);setSurfaceFaded(material,false);assert.equal(material.opacity,.45);assert.equal(material.transparent,true);assert.equal(material.depthWrite,false);assert.ok(material.color.equals(color));assert.ok(material.emissive.equals(emissive));assert.equal(material.map,texture);}
});
