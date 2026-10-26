const MiB=1024*1024;
/** Resource budgets only: never change model detail, texture resolution or rendering. */
export function deviceLoadingPolicy({deviceMemory,hardwareConcurrency,coarsePointer=false,saveData=false,effectiveType,downlink}={}){
 const memory=Number.isFinite(deviceMemory)&&deviceMemory>0?deviceMemory:null;
 const cores=Number.isFinite(hardwareConcurrency)&&hardwareConcurrency>0?hardwareConcurrency:null;
 const lowMemory=memory!==null&&memory<=2;
 const modestMemory=memory!==null&&memory<=4;
 const slowConnection=saveData===true||['slow-2g','2g','3g'].includes(effectiveType)||(Number.isFinite(downlink)&&downlink>0&&downlink<=1.5);
 const constrained=coarsePointer||modestMemory;
 return {maxEntries:lowMemory?1:constrained?2:3,maxBytes:(lowMemory?64:constrained?128:256)*MiB,textureConcurrency:slowConnection||lowMemory?2:constrained?4:Infinity,decoderWorkers:slowConnection||constrained||(cores!==null&&cores<=4)?1:2,speculativeLoading:false};
}
export function readDeviceLoadingPolicy(){
 if(typeof window==='undefined')return deviceLoadingPolicy();
 const nav=window.navigator,connection=nav.connection;
 return deviceLoadingPolicy({deviceMemory:nav.deviceMemory,hardwareConcurrency:nav.hardwareConcurrency,coarsePointer:window.matchMedia('(pointer: coarse)').matches,saveData:connection?.saveData,effectiveType:connection?.effectiveType,downlink:connection?.downlink});
}
/** Optional browser hints can change when switching between Wi-Fi and mobile data. */
export function watchDeviceLoadingPolicy(onChange){
 const refresh=()=>onChange(readDeviceLoadingPolicy());refresh();
 if(typeof window==='undefined')return ()=>{};
 const connection=window.navigator.connection,pointer=window.matchMedia('(pointer: coarse)');
 connection?.addEventListener?.('change',refresh);pointer.addEventListener?.('change',refresh);
 return ()=>{connection?.removeEventListener?.('change',refresh);pointer.removeEventListener?.('change',refresh);};
}
