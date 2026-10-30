/** Adapt pinned codepawl GLBs into selectable islands without changing their surfaces.
 * node scripts/import-codepawl.mjs /private/tmp/car360-codepawl [asset-id]
 */
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {Box3,Vector3,Texture} from 'three';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
const root=fileURLToPath(new URL('../',import.meta.url)),[folder,only]=process.argv.slice(2);
if(!folder)throw Error('Provide the downloaded source folder');
const revision='e52172290393dde80e8d383861db94b8d0e92ec3',digest=b=>createHash('sha256').update(b).digest('hex');
const core={engine:'engineAssembly_v6_engine_a01',v8:'engineAssembly_v8_engine_a01',v12:'engineAssembly_v12_engine_a01',brakes:'brakeSystem_brakes_assembly_a01',suspension:'suspension_strut_assembly_a01',alternator:'electricalSystem_alternator_a01'};
const assets=[...Object.entries(core).map(([id,packageName])=>({id,package:packageName})),...JSON.parse(await readFile(path.join(root,'lib/additional-assets.json'),'utf8'))].filter(a=>!only||a.id===only);
const reportPath=path.join(root,'docs/benchmarks/codepawl-models.json');let report={revision,models:{}};try{report=JSON.parse(await readFile(reportPath,'utf8'));}catch{}
globalThis.self=globalThis;await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
for(const asset of assets){
 const id=asset.id,target=path.join(root,'public/models',id),source=await readFile(path.join(folder,id+'.glb'));
 const jsonLength=source.readUInt32LE(12),original=JSON.parse(source.subarray(20,20+jsonLength)),binary=source.subarray(28+jsonLength);
 
 const backup=path.join(folder,'previous',id);await mkdir(backup,{recursive:true});
 try{await readFile(path.join(backup,'inventory.json'));}catch{for(const file of ['model.glb','inventory.json'])await copyFile(path.join(target,file),path.join(backup,file));}
 const baseline=JSON.parse(await readFile(path.join(backup,'inventory.json'),'utf8'));
 const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).register(()=>({name:'EXT_texture_webp',loadTexture:async()=>new Texture()})).parseAsync(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),'');gltf.scene.updateMatrixWorld(true);
 const groups=new Map();gltf.scene.traverse(object=>{
  if(!object.isMesh)return;
  const association=gltf.parser.associations.get(object);let owner=object;
  while(owner&&!Number.isInteger(gltf.parser.associations.get(owner)?.nodes))owner=owner.parent;
  if(!owner||!association||!Number.isInteger(association.meshes))throw Error('Missing source association');
  const node=gltf.parser.associations.get(owner).nodes,key=node;
  if(!groups.has(key))groups.set(key,{name:original.nodes[node].name,objects:[]});
  groups.get(key).objects.push({object,primitive:original.meshes[association.meshes].primitives[association.primitives??0]});
 });
 const doc={asset:{version:'2.0',generator:'Car360 selectable adapter / codepawl simready-glb',extras:{sourceDataset:'codepawl/simready-glb',sourceRevision:revision,sourceSha256:digest(source)}},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],materials:original.materials,textures:original.textures??[],samplers:original.samplers??[],images:[],accessors:[],bufferViews:[],extensionsUsed:(original.extensionsUsed??[]).filter(e=>e!=='KHR_physics_rigid_bodies'),extensionsRequired:(original.extensionsRequired??[]).filter(e=>e!=='KHR_physics_rigid_bodies')};
 const chunks=[],streams=[];let offset=0,fallback=0;
 function append(bytes){const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}const start=offset;chunks.push(Buffer.from(bytes));offset+=bytes.length;return start;}
 const imageHashes=[];
 for(const image of original.images??[]){
  if(image.uri||image.bufferView===undefined)throw Error('Expected self-contained source textures');
  const view=original.bufferViews[image.bufferView],bytes=binary.subarray(view.byteOffset??0,(view.byteOffset??0)+view.byteLength);
  const index=doc.bufferViews.length;doc.bufferViews.push({buffer:0,byteOffset:append(bytes),byteLength:bytes.length});doc.images.push({...image,bufferView:index});imageHashes.push(digest(bytes));
 }
 function accessor(attribute,indices,definition){
  const width=attribute.itemSize,Type=attribute.array?.constructor??attribute.data.array.constructor,elementBytes=Type.BYTES_PER_ELEMENT,stride=Math.ceil(width*elementBytes/4)*4,raw=Buffer.alloc(indices.length*stride),minimum=Array(width).fill(Infinity),maximum=Array(width).fill(-Infinity);
  const input=attribute.isInterleavedBufferAttribute?attribute.data.array:attribute.array,inputStride=attribute.isInterleavedBufferAttribute?attribute.data.stride:width,inputOffset=attribute.isInterleavedBufferAttribute?attribute.offset:0;
  for(let i=0;i<indices.length;i++)for(let c=0;c<width;c++){const value=input[indices[i]*inputStride+inputOffset+c],one=new Type([value]);Buffer.from(one.buffer).copy(raw,i*stride+c*elementBytes);minimum[c]=Math.min(minimum[c],value);maximum[c]=Math.max(maximum[c],value);}
  const compressed=MeshoptEncoder.encodeVertexBufferLevel(raw,indices.length,stride,2,1),view=doc.bufferViews.length;
  doc.bufferViews.push({buffer:1,byteOffset:fallback,byteLength:raw.length,byteStride:stride,target:34962,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:append(compressed),byteLength:compressed.length,byteStride:stride,count:indices.length,mode:'ATTRIBUTES'}}});fallback+=raw.length;
  const decoded=new Uint8Array(raw.length);MeshoptDecoder.decodeGltfBuffer(decoded,indices.length,stride,compressed,'ATTRIBUTES');if(!raw.equals(Buffer.from(decoded)))throw Error('Attribute compression changed source bytes');streams.push({view,sha256:digest(raw)});
  const index=doc.accessors.length;doc.accessors.push({bufferView:view,componentType:definition.componentType,count:indices.length,type:definition.type,...(definition.normalized?{normalized:true}:{}),...(definition.type==='VEC3'&&definition.componentType!==5120?{min:minimum,max:maximum}:{})});return index;
 }
 function indexAccessor(indices){
  const array=new Uint32Array(indices),raw=Buffer.from(array.buffer),compressed=MeshoptEncoder.encodeIndexSequence(raw,indices.length,4),view=doc.bufferViews.length;
  doc.bufferViews.push({buffer:1,byteOffset:fallback,byteLength:raw.length,target:34963,extensions:{EXT_meshopt_compression:{buffer:0,byteOffset:append(compressed),byteLength:compressed.length,byteStride:4,count:indices.length,mode:'INDICES'}}});fallback+=raw.length;
  const decoded=new Uint8Array(raw.length);MeshoptDecoder.decodeGltfBuffer(decoded,indices.length,4,compressed,'INDICES');if(!raw.equals(Buffer.from(decoded)))throw Error('Index compression changed source bytes');streams.push({view,sha256:digest(raw)});
  const result=doc.accessors.length;doc.accessors.push({bufferView:view,componentType:5125,count:indices.length,type:'SCALAR'});return result;
 }
 let sourceTriangles=0;gltf.scene.traverse(o=>{if(o.isMesh)sourceTriangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});
 const parts=[],usedOld=new Set(),allBounds=new Box3(),span=new Vector3(...baseline.bounds[1]).sub(new Vector3(...baseline.bounds[0])).length(),tolerance=Math.max(.0002,span*.001);
 let total=0,matched=0;
 for(const [node,group] of groups){
  const parent=[],keys=new Map(),vertices=[],triangles=[];
  const find=x=>{while(parent[x]!==x){parent[x]=parent[parent[x]];x=parent[x];}return x;};
  const union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a;};
  for(const [oi,{object,primitive}] of group.objects.entries()){
   if((primitive.mode??4)!==4)throw Error('Only triangle source meshes supported');
   const positions=object.geometry.getAttribute('position'),ids=[];
   for(let i=0;i<positions.count;i++){
    const p=new Vector3().fromBufferAttribute(positions,i).applyMatrix4(object.matrixWorld),key=p.toArray().map(v=>Math.round(v*1e7)).join(',');let index=keys.get(key);
    if(index===undefined){index=parent.length;keys.set(key,index);parent.push(index);vertices.push(p);}ids.push(index);
   }
   const index=object.geometry.index,count=index?.count??positions.count;
   for(let i=0;i<count;i+=3){const idsLocal=[0,1,2].map(k=>index?index.getX(i+k):i+k),global=idsLocal.map(i=>ids[i]);union(global[0],global[1]);union(global[0],global[2]);triangles.push({oi,indices:idsLocal,global});}
  }
  const islands=new Map();for(const triangle of triangles){const key=find(triangle.global[0]);if(!islands.has(key))islands.set(key,[]);islands.get(key).push(triangle);}
  let islandNumber=0;
  for(const faces of islands.values()){
   islandNumber++;const bounds=new Box3(),byPrimitive=new Map();
   for(const face of faces){for(const index of face.global)bounds.expandByPoint(vertices[index]);if(!byPrimitive.has(face.oi))byPrimitive.set(face.oi,[]);byPrimitive.get(face.oi).push(...face.indices);}
   const materials=[...new Set([...byPrimitive.keys()].map(i=>original.materials[group.objects[i].primitive.material]?.name??'unassigned'))],center=bounds.getCenter(new Vector3()),boundsArray=[bounds.min.toArray(),bounds.max.toArray()];allBounds.union(bounds);
   const candidates=baseline.parts.filter(p=>!usedOld.has(p.id)&&p.sourcePrim.split('/').at(-1)===group.name&&p.materials.some(m=>materials.some(candidate=>candidate===m||candidate.replace(/_1\d{3}$/,'')===m))).map(p=>({p,error:Math.max(...p.bounds.flat().map((v,i)=>Math.abs(v-boundsArray.flat()[i])))})).sort((a,b)=>a.error-b.error);
   let match=candidates[0]?.error<tolerance?candidates[0].p:null;
   // Visually checked V8 covers now include their touching steel fasteners.
   // Keep the reviewed cover identity, without assigning bolt identities to it.
   if(!match&&id==='v8'&&materials.includes('m_opaque__metal__paintedRough_orange_a01'))match=candidates.find(({p,error})=>p.label.startsWith('Valve cover · bank')&&error<.015)?.p??null;
   if(match){usedOld.add(match.id);matched++;}
   const partId=match?.id??`cp-${node}-${islandNumber}`,sourcePrim=match?.sourcePrim??`/RootNode/Geometry/${group.name.replace('_mesh_','_obj_')}/${group.name}`;
   const primitives=[];
   for(const [oi,oldIndices] of byPrimitive){
    const {object,primitive}=group.objects[oi],unique=[...new Set(oldIndices)],mapping=new Map(unique.map((v,i)=>[v,i])),attributes={};
    for(const [semantic,accessorIndex] of Object.entries(primitive.attributes)){
     const names={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color',TANGENT:'tangent'},attribute=object.geometry.getAttribute(names[semantic]);if(!attribute)throw Error('Unsupported attribute '+semantic);
     attributes[semantic]=accessor(attribute,unique,original.accessors[accessorIndex]);
    }
    primitives.push({...primitive,attributes,indices:indexAccessor(oldIndices.map(i=>mapping.get(i)))});
   }
   // Keep original mesh transform on the child, with an identity selectable parent.
   const mesh=doc.meshes.length;doc.meshes.push({primitives});const outer=doc.nodes.length;doc.nodes.push({name:partId,children:[outer+1]},{mesh,matrix:group.objects[0].object.matrixWorld.toArray()});doc.scenes[0].nodes.push(outer);
   parts.push({...match,id:partId,label:match?.label??`Model piece ${parts.length+1}`,sourcePrim,sourceIsland:match?.sourceIsland??islandNumber,confidence:match?.confidence??'geometric',description:match?.description??'Select this piece to see its position within the assembly.',materials,center:center.toArray(),bounds:boundsArray,originalFaces:faces.length,displayFaces:faces.length});total+=faces.length;
  }
 }
 const middle=allBounds.getCenter(new Vector3());for(const part of parts){const direction=new Vector3(...part.center).sub(middle);if(direction.length()<span*.01)direction.set(0,1,0);part.explode=direction.normalize().multiplyScalar(span*.35).toArray();}
 // GLTFLoader must calculate bounds from the compact per-island attributes.
 doc.buffers=[{byteLength:offset},{byteLength:fallback,extensions:{EXT_meshopt_compression:{fallback:true}}}];
 const padding=(4-offset%4)%4;if(padding){chunks.push(Buffer.alloc(padding));offset+=padding;}doc.buffers[0].byteLength=offset;
 let json=Buffer.from(JSON.stringify(doc));json=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,32)]);const bin=Buffer.concat(chunks),output=Buffer.alloc(28+json.length+bin.length);output.writeUInt32LE(0x46546c67,0);output.writeUInt32LE(2,4);output.writeUInt32LE(output.length,8);output.writeUInt32LE(json.length,12);output.writeUInt32LE(0x4e4f534a,16);json.copy(output,20);output.writeUInt32LE(bin.length,20+json.length);output.writeUInt32LE(0x004e4942,24+json.length);bin.copy(output,28+json.length);
 if(total!==sourceTriangles)throw Error('Source triangle count changed');
 const inventory={...baseline,originalSourceUrl:baseline.originalSourceUrl??baseline.sourceUrl,sourceUrl:`https://huggingface.co/datasets/codepawl/simready-glb/blob/${revision}/glb/${asset.package}.glb`,revision,sourceMeshes:groups.size,originalFaces:total,displayFaces:total,islandCount:parts.length,bounds:[allBounds.min.toArray(),allBounds.max.toArray()],materials:doc.materials.map(m=>m.name),parts,conversion:{dataset:'codepawl/simready-glb',revision,package:asset.package,sourceSha256:digest(source)},changes:'Codepawl GLB surfaces retained, including embedded WebP textures, normal maps and texture transforms. Meshes split into selectable connected pieces; source transforms retained. Source mesh attributes are already quantized by the dataset. No further simplification, resizing or quantization applied. Unused physics helper metadata omitted.'};
 await writeFile(path.join(target,'model.glb'),output);await writeFile(path.join(target,'inventory.json'),JSON.stringify(inventory));
 report.models[id]={package:asset.package,sourceSha256:digest(source),sourceBytes:source.length,adaptedSha256:digest(output),adaptedBytes:output.length,triangles:total,parts:parts.length,matchedParts:matched,materialSha256:digest(JSON.stringify(doc.materials)),imageHashes,streams};
 await writeFile(reportPath,JSON.stringify(report,null,2)+'\n');console.log(id,source.length,'->',output.length,parts.length,'pieces;',matched,'previous IDs retained',total,'triangles');
}
