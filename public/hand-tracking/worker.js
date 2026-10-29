// MediaPipe 0.10.32, Apache-2.0. CPU inference stays off the UI thread.
let tracker;
self.onmessage=async({data})=>{
 if(data.type==='init'){
  try{
   self.exports={};importScripts('/hand-tracking/runtime/vision_bundle.js');
   const {FilesetResolver,HandLandmarker}=self.exports;delete self.exports;
   const wasm=await FilesetResolver.forVisionTasks('/hand-tracking/runtime/wasm');
   tracker=await HandLandmarker.createFromOptions(wasm,{baseOptions:{modelAssetPath:'/hand-tracking/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.65,minHandPresenceConfidence:.65,minTrackingConfidence:.65});
   self.postMessage({type:'ready'});
  }catch{self.postMessage({type:'error'});}
 }else if(data.type==='frame'){
  try{
   const result=tracker.detectForVideo(data.frame,data.time);
   self.postMessage({type:'result',hands:result.landmarks.map((points,i)=>({points,id:result.handedness[i]?.[0]?.categoryName??String(i),score:result.handedness[i]?.[0]?.score??0}))});
  }catch{self.postMessage({type:'error'});}finally{data.frame.close();}
 }
};
