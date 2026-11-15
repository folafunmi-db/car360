// Decode a model's GLB and write per-island geometry facts for labelling review.
// Output (git-ignored): artifacts/part-labels/<assetId>/islands.json and geometry.bin
// (world-space Float32 positions + Uint32 indices per island, for render.py).
// Usage: node scripts/part-labels/extract.mjs <assetId>
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../lib/meshopt-decoder.mjs';
import {Texture,Vector3} from 'three';

const id=process.argv[2]??'engine';
const root=new URL('../../',import.meta.url),out=new URL(`artifacts/part-labels/${id}/`,root);
await mkdir(out,{recursive:true});
const inventory=JSON.parse(await readFile(new URL(`public/models/${id}/inventory.json`,root),'utf8'));
const bytes=await readFile(new URL(`public/models/${id}/model.glb`,root));
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()})).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
gltf.scene.updateMatrixWorld(true);

const chunks=[],islands=[];let offset=0;const v=new Vector3();
for(const part of inventory.parts){
 const object=gltf.scene.getObjectByName(part.id);if(!object)throw new Error(`missing ${part.id}`);
 const pos=[],idx=[];
 object.traverse(o=>{
  if(!o.isMesh)return;const p=o.geometry.getAttribute('position'),base=pos.length/3;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pos.push(v.x,v.y,v.z);}
  const index=o.geometry.index;
  if(index)for(let i=0;i<index.count;i++)idx.push(base+index.getX(i));else for(let i=0;i<p.count;i++)idx.push(base+i);
 });
 const P=new Float32Array(pos),I=new Uint32Array(idx);
 chunks.push(Buffer.from(P.buffer),Buffer.from(I.buffer));
 islands.push({id:part.id,label:part.label,sourcePrim:part.sourcePrim.split('/').at(-1),materials:part.materials,faces:part.displayFaces,center:part.center,bounds:part.bounds,
  vertexOffset:offset,vertexCount:P.length/3,indexOffset:offset+P.byteLength,indexCount:I.length});
 offset+=P.byteLength+I.byteLength;
}
await writeFile(new URL('geometry.bin',out),Buffer.concat(chunks));

// Neighbours: islands with vertices within `gap` metres, via a uniform hash grid.
const gap=Number(process.env.GAP??0.0015),cell=gap,grid=new Map(),all=Buffer.concat(chunks);
const key=(x,y,z)=>`${x},${y},${z}`;
islands.forEach((is,n)=>{
 const P=new Float32Array(all.buffer,all.byteOffset+is.vertexOffset,is.vertexCount*3);
 const seen=new Set();
 for(let i=0;i<P.length;i+=3){const k=key(Math.floor(P[i]/cell),Math.floor(P[i+1]/cell),Math.floor(P[i+2]/cell));if(seen.has(k))continue;seen.add(k);let s=grid.get(k);if(!s)grid.set(k,s=new Set());s.add(n);}
});
const near=islands.map(()=>new Map());
for(const [k,s] of grid){
 const [x,y,z]=k.split(',').map(Number),members=new Set(s);
 for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){const o=grid.get(key(x+dx,y+dy,z+dz));if(o)for(const m of o)members.add(m);}
 for(const a of s)for(const b of members)if(a!==b)near[a].set(b,(near[a].get(b)??0)+1);
}
for(const [n,is] of islands.entries()){
 const size=is.bounds[1].map((h,i)=>h-is.bounds[0][i]),sorted=[...size].sort((a,b)=>b-a);
 is.size=size.map(s=>+s.toFixed(4));is.elongation=+(sorted[0]/Math.max(sorted[2],1e-6)).toFixed(1);
 is.neighbours=[...near[n]].sort((a,b)=>b[1]-a[1]).map(([m,c])=>({id:islands[m].id,contact:c}));
}
await writeFile(new URL('islands.json',out),JSON.stringify({assetId:id,revision:inventory.revision,bounds:inventory.bounds,gap,islands},null,1)+'\n');
const touching=islands.filter(i=>i.neighbours.length).length;
console.log(id,islands.length,'islands;',touching,'touch another island at gap',gap,'m;',(all.length/1e6).toFixed(1),'MB geometry');
