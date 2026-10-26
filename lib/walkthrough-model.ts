import {LoadingManager} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {recentModels,disposeModel} from './model-memory-cache.mjs';
import {fetchModelBuffer} from './model-transfer.mjs';
import {createModelLoadingProgress} from './model-loading-progress.mjs';
import {versionAssetRequest} from './asset-cache.mjs';
import {modelAssetUrl} from './model-assets';
import {queuedTextureLoader,textureLoads,nextTexturePriority} from './texture-load-queue.mjs';
import sizes from './model-loading-sizes.json';
import type {Inventory} from './types';
const inventories=new Map<string,Promise<Inventory>>();
function inventory(id:string){
 const url=modelAssetUrl(id,'inventory.json');let result=inventories.get(url);
 if(!result){result=fetch(url).then(response=>{if(!response.ok)throw Error('This part could not load. Please retry.');return response.json();}).catch(error=>{inventories.delete(url);throw error;});inventories.set(url,result!);}return result!;
}
export function walkthroughModelProgress(id:string){return recentModels.progress(modelAssetUrl(id,'model.glb')+'|webp');}
export async function loadWalkthroughModel(id:string){
 const modelUrl=modelAssetUrl(id,'model.glb'),priority=nextTexturePriority();
 const leasePromise=recentModels.acquire(modelUrl+'|webp',async(progress:ReturnType<typeof createModelLoadingProgress>)=>{
  const manager=new LoadingManager(),failed:string[]=[];manager.setURLModifier(url=>versionAssetRequest(url,window.location.href));manager.onError=url=>failed.push(url);manager.onProgress=url=>progress.resource(new URL(url,window.location.href).pathname);
  const modelPath=`/models/${id}/model.glb`,size=(sizes.models as Record<string,{model:number;webp:number}>)[id];progress.begin({...sizes.resources,[modelPath]:size.model},modelPath,size.webp);
  const loader=new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder).register(parser=>{parser.textureLoader=queuedTextureLoader(parser.textureLoader,textureLoads,priority,(url:string)=>failed.push(url));return {name:'CAR360_texture_budget'};});
  const bytes=await fetchModelBuffer(modelUrl,{onProgress:({loaded}:{loaded:number})=>progress.model(loaded)});
  const gltf=await loader.parseAsync(bytes,new URL('.',new URL(modelUrl,window.location.href)).href);
  if(failed.length){disposeModel(gltf.scene);throw Error('A texture could not load. Please retry.');}gltf.scene.userData.car360TextureMode='webp';return gltf.scene;
 });
 const [lease,info]=await Promise.allSettled([leasePromise,inventory(id)]);
 if(lease.status==='rejected')throw lease.reason;
 if(info.status==='rejected'){lease.value.release();throw info.reason;}
 return {lease:lease.value,inventory:info.value};
}
