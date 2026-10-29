// MediaPipe 0.10.32, Apache-2.0. Both delegates run off the UI thread.
let tracker,HandLandmarker,wasm,model,delegate='CPU';
async function configure(requested){
 if(!HandLandmarker){self.exports={};importScripts('/hand-tracking/runtime/vision_bundle.js');const api=self.exports;delete self.exports;HandLandmarker=api.HandLandmarker;wasm=await api.FilesetResolver.forVisionTasks('/hand-tracking/runtime/wasm');model=new Uint8Array(await (await fetch('/hand-tracking/hand_landmarker.task')).arrayBuffer());}
 tracker?.close();tracker=undefined;
 const create=backend=>HandLandmarker.createFromOptions(wasm,{...(backend==='GPU'?{canvas:new OffscreenCanvas(1,1)}:{}),baseOptions:{modelAssetBuffer:model,delegate:backend},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.65,minHandPresenceConfidence:.65,minTrackingConfidence:.65});
 try{tracker=await create(requested);delegate=requested;}catch(error){if(requested!=='GPU')throw error;tracker=await create('CPU');delegate='CPU';}
 self.postMessage({type:'ready',delegate});
}
self.onmessage=async({data})=>{
 if(data.type==='init'){
  try{await configure(data.delegate==='GPU'?'GPU':'CPU');}catch{self.postMessage({type:'error',delegate});}
 }else if(data.type==='frame'){
  try{
   const start=performance.now(),result=tracker.detectForVideo(data.frame,data.time),inferenceMs=performance.now()-start;
   self.postMessage({type:'result',delegate,inferenceMs,hands:result.landmarks.map((points,i)=>({points,id:result.handedness[i]?.[0]?.categoryName??String(i),score:result.handedness[i]?.[0]?.score??0}))});
  }catch{self.postMessage({type:'error',delegate});}finally{data.frame.close();}
 }
};
