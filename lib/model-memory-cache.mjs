import {createModelLoadingProgress} from './model-loading-progress.mjs';
/** Reference-counted LRU. Active viewers keep their resources until release. */
export function createModelMemoryCache({maxEntries=3,maxBytes=256*1024*1024,sizeOf=()=>0,dispose=()=>{}}={}){
 const entries=new Map();let clock=0;
 function trim(){
  let bytes=[...entries.values()].reduce((sum,entry)=>sum+entry.bytes,0);
  for(const [key,entry] of [...entries].sort((a,b)=>a[1].used-b[1].used)){
   if(entries.size<=maxEntries&&bytes<=maxBytes)break;
   if(entry.refs||!entry.loaded)continue;
   entries.delete(key);bytes-=entry.bytes;dispose(entry.value);
  }
 }
 return {
  async acquire(key,load){
   let entry=entries.get(key);const cacheStatus=entry?(entry.loaded?'hit':'pending'):'miss';
   if(!entry){
    entry={refs:0,used:++clock,loaded:false,detached:false,bytes:0,value:null,promise:null,progress:createModelLoadingProgress()};
    entries.set(key,entry);
    const pending=entry;
    pending.promise=Promise.resolve().then(()=>load(pending.progress)).then(value=>{
     pending.value=value;pending.bytes=sizeOf(value);pending.loaded=true;trim();return value;
    }).catch(error=>{if(entries.get(key)===pending)entries.delete(key);throw error;});
   }
   entry.refs++;entry.used=++clock;
   try{
    const value=await entry.promise;let released=false;
    return {value,cacheStatus,release(){if(released)return;released=true;entry.refs--;entry.used=++clock;if(entry.detached&&entry.refs===0&&entry.loaded)dispose(entry.value);else trim();}};
   }catch(error){entry.refs--;throw error;}
  },
  progress(key){const entry=entries.get(key);return entry?(entry.loaded?{percent:99,seconds:null,preparing:true}:entry.progress.snapshot()):null;},
  forgetPending(key){const entry=entries.get(key);if(!entry)return true;if(entry.loaded||entry.refs>1)return false;entries.delete(key);entry.detached=true;return true;},
  setLimits(limits){if(Number.isInteger(limits.maxEntries)&&limits.maxEntries>=0)maxEntries=limits.maxEntries;if(Number.isFinite(limits.maxBytes)&&limits.maxBytes>=0)maxBytes=limits.maxBytes;trim();},
  clear(){for(const [key,entry] of entries)if(!entry.refs&&entry.loaded){entries.delete(key);dispose(entry.value);}},
  stats(){return {maxEntries,maxBytes,entries:entries.size,bytes:[...entries.values()].reduce((sum,entry)=>sum+entry.bytes,0),active:[...entries.values()].filter(entry=>entry.refs>0).length};},
 };
}

export function modelResources(root){
 const geometries=new Set(),materials=new Set(),textures=new Set(),images=new Set(),buffers=new Set();
 root.traverse(object=>{
  if(object.geometry)geometries.add(object.geometry);
  for(const material of Array.isArray(object.material)?object.material:object.material?[object.material]:[]){
   materials.add(material);
   for(const value of Object.values(material))if(value?.isTexture){textures.add(value);if(value.isCompressedTexture){for(const mip of value.mipmaps??[])if(mip.data?.buffer)buffers.add(mip.data.buffer);}else if(value.image)images.add(value.image);}
  }
 });
 for(const geometry of geometries){
  for(const attribute of [...Object.values(geometry.attributes),...Object.values(geometry.morphAttributes).flat(),geometry.index].filter(Boolean)){
   const array=attribute.isInterleavedBufferAttribute?attribute.data.array:attribute.array;
   if(array?.buffer)buffers.add(array.buffer);
  }
 }
 // Decoded CPU buffers and image pixels, not the much smaller network GLB size.
 const bytes=[...buffers].reduce((sum,buffer)=>sum+buffer.byteLength,0)+[...images].reduce((sum,image)=>sum+(image.data?.byteLength??((image.width??0)*(image.height??0)*4)),0);
 return {geometries,materials,textures,images,bytes};
}
export function disposeModel(root){
 const resources=modelResources(root);
 resources.geometries.forEach(value=>value.dispose());resources.materials.forEach(value=>value.dispose());resources.textures.forEach(value=>value.dispose());
 resources.images.forEach(image=>{if(typeof image.close==='function')image.close();});
}
export const recentModels=createModelMemoryCache({sizeOf:root=>modelResources(root).bytes,dispose:disposeModel});
