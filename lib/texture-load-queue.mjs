/** Limit texture work across viewers; newly selected models go first. */
export function createTextureLoadQueue(initialLimit=Infinity){
 let limit=initialLimit,active=0,order=0;const pending=[];
 function pump(){
  pending.sort((a,b)=>b.priority-a.priority||a.order-b.order);
  while(active<limit&&pending.length){
   const item=pending.shift();item.started=true;active++;
   Promise.resolve().then(item.task).then(value=>{active--;item.cleanup();item.resolve(value);pump();},error=>{active--;item.cleanup();item.reject(error);pump();});
  }
 }
 return {
  run(task,priority=0,signal){return new Promise((resolve,reject)=>{
   if(signal?.aborted){reject(signal.reason);return;}
   const item={task,priority,order:order++,resolve,reject,started:false,cleanup:()=>signal?.removeEventListener('abort',abort)};
   const abort=()=>{if(item.started)return;const index=pending.indexOf(item);if(index>=0)pending.splice(index,1);item.cleanup();reject(signal.reason);};
   signal?.addEventListener('abort',abort,{once:true});pending.push(item);pump();
  });},
  setLimit(value){if(value===Infinity||Number.isInteger(value)&&value>0){limit=value;pump();}},
  stats(){return {active,pending:pending.length,limit};},
 };
}
export const textureLoads=createTextureLoadQueue();
let selection=0;
export function nextTexturePriority(){return ++selection;}
/** Preserve the loader chosen by Three.js, including its browser compatibility handling. */
export function queuedTextureLoader(loader,queue,priority,onFailure=(url,error)=>{},signal){
 const queued=Object.create(loader);
 queued.load=(url,onLoad,onProgress,onError)=>{
  queue.run(()=>new Promise((resolve,reject)=>loader.load(url,value=>{
   if(signal?.aborted){if(typeof value?.close==='function')value.close();else if(value?.isTexture)value.dispose();reject(signal.reason);}else resolve(value);
  },onProgress,reject)),priority,signal).then(value=>onLoad?.(value),error=>{onFailure(url,error);onError?.(error);});
 };
 return queued;
}
