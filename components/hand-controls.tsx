'use client';
import {useEffect,useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {Camera,CameraOff,ChevronDown,Hand,Pause,Play,X} from 'lucide-react';
import {useI18n} from './i18n';
import {handCameraConstraints} from '@/lib/hand-camera-constraints.mjs';
import {createHandGestures} from '@/lib/hand-gestures.mjs';
type Props={workspace:RefObject<HTMLDivElement|null>;ready:boolean};
type TrackedHand={id:string;score:number;points:{x:number;y:number}[]};
const labels={waiting:'Show your hands',ready:'Pinch to begin',rotate:'Rotating',zoom:'Zooming · move together to pan',paused:'Hand controls paused'};
export default function HandControls({workspace,ready}:Props){
 const {t}=useI18n();
 const [enabled,setEnabled]=useState(false),[status,setStatus]=useState(''),[failed,setFailed]=useState(false),[paused,setPaused]=useState(false);
 const [cameras,setCameras]=useState<MediaDeviceInfo[]>([]),[cameraId,setCameraId]=useState('user');
 const container=useRef<HTMLDivElement>(null),[panelHeight,setPanelHeight]=useState(450);
 useLayoutEffect(()=>{if(!enabled)return;const fit=()=>{const el=container.current;if(!el)return;const rect=el.getBoundingClientRect();setPanelHeight(Math.max(120,el.closest('.canvas-bottom')?rect.top-16:window.innerHeight-rect.bottom-24));};fit();window.addEventListener('resize',fit);window.addEventListener('scroll',fit,true);return()=>{window.removeEventListener('resize',fit);window.removeEventListener('scroll',fit,true);};},[enabled]);
 const video=useRef<HTMLVideoElement>(null),overlay=useRef<HTMLCanvasElement>(null),gestures=useRef(createHandGestures()),pauseRef=useRef(false),readyRef=useRef(ready),pointerRef=useRef(false);
 readyRef.current=ready;
 useEffect(()=>{
  if(!enabled)return;
  let disposed=false,stream:MediaStream|undefined,worker:Worker|undefined,frame=0,lastFrame=0,lastVideo=-1,busy=false,timer:ReturnType<typeof setTimeout>|undefined;
  const stop=()=>{workspace.current?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));cancelAnimationFrame(frame);clearTimeout(timer);worker?.terminate();stream?.getTracks().forEach(track=>track.stop());if(video.current)video.current.srcObject=null;};
  const fail=(message:string)=>{if(disposed)return;disposed=true;stop();setFailed(true);setStatus(message);};
  const arm=(duration:number)=>{clearTimeout(timer);timer=setTimeout(()=>fail('Hand tracking took too long. Turn it off and try again.'),duration);};
  const visibility=()=>{if(document.hidden){setEnabled(false);}};
  const pointerDown=()=>{pointerRef.current=true;gestures.current.reset();};
  const pointerUp=()=>{pointerRef.current=false;gestures.current.reset();};
  const refreshCameras=async()=>{try{const devices=await navigator.mediaDevices.enumerateDevices();if(!disposed)setCameras(devices.filter(device=>device.kind==='videoinput'));}catch{/* Camera access can still work when device listing is unavailable. */}};
  const root=workspace.current;
  navigator.mediaDevices?.addEventListener('devicechange',refreshCameras);
  root?.addEventListener('pointerdown',pointerDown);window.addEventListener('pointerup',pointerUp);window.addEventListener('pointercancel',pointerUp);document.addEventListener('visibilitychange',visibility);
  pauseRef.current=false;pointerRef.current=false;gestures.current.resume();setPaused(false);setFailed(false);setStatus('Starting camera…');
  async function tick(time:number){
   if(disposed)return;
   frame=requestAnimationFrame(tick);
   const el=video.current;
   if(pauseRef.current||busy||!el||el.readyState<2||time-lastFrame<33||lastVideo===el.currentTime)return;
   lastFrame=time;lastVideo=el.currentTime;busy=true;
   try{
    const bitmap=await createImageBitmap(el);
    if(disposed){bitmap.close();return;}
    arm(12000);worker!.postMessage({type:'frame',frame:bitmap,time},[bitmap]);
   }catch{fail('Camera frames are unavailable. Try another browser.');}
  }
  async function start(){
   if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!window.Worker||!window.createImageBitmap){fail('Hand controls need a camera-enabled browser on HTTPS or localhost.');return;}
   try{
    const camera=await navigator.mediaDevices.getUserMedia(handCameraConstraints(cameraId));
    if(disposed){camera.getTracks().forEach(track=>track.stop());return;}
    stream=camera;stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>fail('Camera disconnected. Turn hand controls off and try again.'),{once:true}));
    void refreshCameras();
    const el=video.current!;el.srcObject=stream;await el.play();
    if(disposed)return;
    setStatus('Preparing hand tracking…');worker=new Worker('/hand-tracking/worker.js');arm(60000);
    worker.onerror=()=>fail('Hand tracking could not start. Turn it off and try again.');
    worker.onmessage=({data}:{data:{type:string;hands?:TrackedHand[]}})=>{
     if(disposed)return;
     clearTimeout(timer);
     if(data.type==='error'){fail('Hand tracking is unavailable. Turn it off and try again.');return;}
     if(data.type==='ready'){setStatus(labels.waiting);frame=requestAnimationFrame(tick);return;}
     busy=false;
     const hands=data.hands??[],canvas=overlay.current,context=canvas?.getContext('2d');
     if(canvas&&context){context.clearRect(0,0,canvas.width,canvas.height);context.fillStyle='#ff7947';for(const hand of hands)for(const point of hand.points){context.beginPath();context.arc((1-point.x)*canvas.width,point.y*canvas.height,2.2,0,Math.PI*2);context.fill();}}
     if(!readyRef.current||pointerRef.current){gestures.current.reset();setStatus(readyRef.current?'Mouse or touch control active':'Waiting for the model…');return;}
     if(pauseRef.current)return;
     const result=gestures.current.update(hands,performance.now());
     setStatus(labels[result.mode as keyof typeof labels]);
     if(result.mode==='paused'){root?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));pauseRef.current=true;setPaused(true);return;}
     root?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new CustomEvent('car360-hand-motion',{detail:result.motion}));
    };
    worker.postMessage({type:'init'});
   }catch(error){
    const name=error instanceof Error?error.name:'';
    fail(name==='NotAllowedError'?'Camera access was denied. Allow it in your browser settings to use hand controls.':name==='NotFoundError'?'No camera was found. Connect a camera and try again.':name==='NotReadableError'?'Camera is busy. Close other camera apps and try again.':'Could not start the camera. Turn hand controls off and try again.');
   }
  }
  void refreshCameras();
  void start();
  return()=>{disposed=true;stop();navigator.mediaDevices?.removeEventListener('devicechange',refreshCameras);root?.removeEventListener('pointerdown',pointerDown);window.removeEventListener('pointerup',pointerUp);window.removeEventListener('pointercancel',pointerUp);document.removeEventListener('visibilitychange',visibility);};
 },[enabled,workspace,cameraId]);
 function togglePause(){const next=!pauseRef.current;if(next)workspace.current?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));pauseRef.current=next;setPaused(next);gestures.current.resume();setStatus(next?labels.paused:labels.waiting);}
 return <div className="hand-controls" ref={container}><button type="button" className="icon-btn" aria-label={t(enabled?'Turn off hand controls':'Hand controls')} title={t(enabled?'Turn off hand controls':'Hand controls')} aria-pressed={enabled} onClick={()=>setEnabled(v=>!v)}>{enabled?<CameraOff size={17}/>:<Hand size={17}/>}</button>{enabled?<aside className="hand-controls-panel" style={{maxHeight:panelHeight}} aria-label={t('Hand controls')}><div className="hand-controls-heading"><span><Camera size={14}/>{t('Hand controls')}</span><button type="button" aria-label={t('Turn off hand controls')} onClick={()=>setEnabled(false)}><X size={16}/></button></div><label className="hand-camera-select"><span>{t('Camera')}</span><div><select aria-label={t('Choose camera')} value={cameraId} onChange={event=>setCameraId(event.target.value)}><option value="user">{t('Selfie camera')}</option><option value="environment">{t('Rear camera')}</option>{cameras.map((camera,index)=><option key={camera.deviceId} value={camera.deviceId}>{camera.label||`${t('Camera')} ${index+1}`}</option>)}</select><ChevronDown size={14} aria-hidden="true"/></div></label><div className="hand-camera-preview"><video ref={video} muted playsInline aria-label={t('Camera preview')}/><canvas ref={overlay} width={320} height={240} aria-hidden="true"/></div><p className={failed?'hand-status error':'hand-status'} role="status">{t(status)}</p>{!failed?<><p className="hand-instructions">{t('One pinch: rotate. Two pinches: zoom and pan. Hold an open palm to pause.')}</p><button type="button" className="hand-pause" onClick={togglePause}>{paused?<Play size={14}/>:<Pause size={14}/>} {t(paused?'Resume hand controls':'Pause hand controls')}</button></>:null}<small>{t('Camera stays on your device. Nothing is recorded or uploaded.')}</small></aside>:null}</div>;
}
