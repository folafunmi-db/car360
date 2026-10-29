'use client';
import {useEffect,useLayoutEffect,useRef,useState,type RefObject} from 'react';
import {Camera,CameraOff,ChevronDown,Hand,Pause,Play,X} from 'lucide-react';
import GestureExample,{type GestureExampleId} from './gesture-example';
import {useI18n} from './i18n';
import {handCameraConstraints,isPhoneCameraDevice} from '@/lib/hand-camera-constraints.mjs';
import {chooseHandBackend,percentile} from '@/lib/hand-backend-policy.mjs';
import {createHandGestures,createAutomaticHandGestures} from '@/lib/hand-gestures.mjs';
type Props={workspace:RefObject<HTMLDivElement|null>;ready:boolean;assemblyActions?:boolean;benchmarkKey?:string;expanded:boolean;onOpen:()=>unknown;onClose:()=>unknown};
type Backend='CPU'|'GPU';
type Trial={inference:number[];roundTrip:number[];frames:number[];hands:number[]};
type TrackedHand={id:string;score:number;points:{x:number;y:number}[]};
const labels={waiting:'Show your hands',ready:'Pinch to begin',rotate:'Rotating',zoom:'Zooming · move together to pan',paused:'Hold a closed fist to resume',resumed:'Hand controls resumed',explode:'Move your index fingers apart or together',select:'Point steadily to select',detecting:'Recognizing gesture…'};
export default function HandControls({workspace,ready,assemblyActions=false,benchmarkKey='viewer',expanded,onOpen,onClose}:Props){
 const {t}=useI18n();
 const [enabled,setEnabled]=useState(false),[status,setStatus]=useState(''),[failed,setFailed]=useState(false),[paused,setPaused]=useState(false);
 const [example,setExample]=useState<GestureExampleId|null>(null),exampleRef=useRef<GestureExampleId|null>(null);exampleRef.current=example;
 const instructions: {id:GestureExampleId;text:string}[]=[{id:'rotate',text:'Index pinch: rotate.'},{id:'zoom',text:'Two index pinches: zoom and pan.'},...(assemblyActions?[{id:'explode' as const,text:'Two pointing index fingers: move apart to explode; together to assemble.'},{id:'select' as const,text:'Point steadily to select.'}]:[]),{id:'pause',text:'One open palm: pause.'},{id:'resume',text:'Hold a closed fist to resume.'}];
 function showExample(id:GestureExampleId|null){setExample(id);gestures.current.reset();workspace.current?.querySelector('.hand-selection-cursor')?.remove();workspace.current?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));}
 const close=()=>{setExample(null);setEnabled(false);onClose();};
 useEffect(()=>{if(!expanded)setEnabled(false);},[expanded]);
 const [cameras,setCameras]=useState<MediaDeviceInfo[]>([]),[cameraId,setCameraId]=useState(''),[phone,setPhone]=useState(false);
 useEffect(()=>{const mobile=isPhoneCameraDevice(navigator.userAgent);setPhone(mobile);if(mobile)setCameraId('user');},[]);
 const [examplePosition,setExamplePosition]=useState({left:0,top:0,width:240,height:230});
 const container=useRef<HTMLDivElement>(null),[panelHeight,setPanelHeight]=useState(450);
 useLayoutEffect(()=>{if(!enabled)return;const fit=()=>{const el=container.current;if(!el)return;const rect=el.getBoundingClientRect();setPanelHeight(Math.max(120,el.closest('.canvas-bottom')?rect.top-16:window.innerHeight-rect.bottom-24));};fit();window.addEventListener('resize',fit);window.addEventListener('scroll',fit,true);return()=>{window.removeEventListener('resize',fit);window.removeEventListener('scroll',fit,true);};},[enabled]);
 useLayoutEffect(()=>{
  if(!example||!enabled)return;
  const fit=()=>{const panel=container.current?.querySelector('.hand-controls-panel'),preview=container.current?.querySelector('.hand-camera-preview');if(!panel||!preview)return;const bounds=panel.getBoundingClientRect(),anchor=preview.getBoundingClientRect(),leftRoom=bounds.left-8,rightRoom=window.innerWidth-bounds.right-8,placeLeft=leftRoom>=rightRoom,room=Math.max(leftRoom,rightRoom),width=Math.min(240,Math.max(96,room-12)),height=Math.min(230,window.innerHeight-16);const left=placeLeft?bounds.left-width-12:bounds.right+12;setExamplePosition({left:Math.max(8,Math.min(window.innerWidth-width-8,left)),top:Math.max(8,Math.min(window.innerHeight-height-8,anchor.top)),width,height});};
  fit();const observer=new ResizeObserver(fit);const panel=container.current?.querySelector('.hand-controls-panel');if(panel)observer.observe(panel);window.addEventListener('resize',fit);window.addEventListener('scroll',fit,true);return()=>{observer.disconnect();window.removeEventListener('resize',fit);window.removeEventListener('scroll',fit,true);};
 },[example,enabled]);
 const video=useRef<HTMLVideoElement>(null),overlay=useRef<HTMLCanvasElement>(null),gestures=useRef(assemblyActions?createAutomaticHandGestures():createHandGestures()),gestureMode=useRef(''),pauseRef=useRef(false),readyRef=useRef(ready),pointerRef=useRef(false);
 readyRef.current=ready;
 useEffect(()=>{
  if(!enabled)return;
  let disposed=false,stream:MediaStream|undefined,worker:Worker|undefined,frame=0,lastFrame=0,lastVideo=-1,busy=false,timer:ReturnType<typeof setTimeout>|undefined;
  const trial=():Trial=>({inference:[],roundTrip:[],frames:[],hands:[]});
  let phase:Backend|'done'='CPU',backend:Backend='CPU',requested:Backend='CPU',samples=0,sentAt=0,previousTick=0,replay:ImageBitmap|undefined,cpu=trial(),gpu=trial(),gpuUnavailable=false,benchmarkRendering=false;
  const host=()=>workspace.current?.querySelector<HTMLElement>('.three-host, .tour-three-host');
  const renderBenchmark=(active:boolean)=>{const element=host();if(active&&!readyRef.current)return;element?.dispatchEvent(new CustomEvent('car360-hand-benchmark',{detail:active}));benchmarkRendering=active&&!!element;};
  const cacheKey=`car360-hand-backend-v2:${benchmarkKey}:${cameraId||'default'}`;let cachedReport:Record<string,unknown>|undefined;
  try{const cached=JSON.parse(sessionStorage.getItem(cacheKey)??'null');if(cached&&(cached.selected==='CPU'||cached.selected==='GPU')){phase='done';requested=cached.selected;cachedReport=cached;}}catch{}
  function configure(value:Backend){requested=value;busy=true;samples=0;previousTick=0;renderBenchmark(false);arm(60000);worker!.postMessage({type:'init',delegate:value});}
  function finish(){
   phase='done';renderBenchmark(false);replay?.close();replay=undefined;gestures.current.resume();pauseRef.current=false;setPaused(false);setStatus(labels.waiting);
   const summarize=(value:Trial)=>({samples:value.inference.length,inferenceMedianMs:percentile(value.inference,.5),roundTripMedianMs:percentile(value.roundTrip,.5),displayP95Ms:percentile(value.frames)});
   const report={...(cachedReport??{}),selected:backend,gpuUnavailable,cached:!!cachedReport,...(!cachedReport?{cpu:summarize(cpu),gpu:summarize(gpu)}:{}),note:'Same camera frame, full-detail viewer rendering; no recording or upload.'};
   try{sessionStorage.setItem(cacheKey,JSON.stringify(report));}catch{}
   host()?.setAttribute('data-hand-benchmark',JSON.stringify(report));
  }
  function recover(){if(requested==='GPU'){gpuUnavailable=true;phase='done';renderBenchmark(false);replay?.close();replay=undefined;configure('CPU');return;}fail('Hand tracking is unavailable. Turn it off and try again.');}
  const stop=()=>{renderBenchmark(false);replay?.close();replay=undefined;workspace.current?.querySelector('.hand-selection-cursor')?.remove();workspace.current?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));cancelAnimationFrame(frame);clearTimeout(timer);worker?.terminate();stream?.getTracks().forEach(track=>track.stop());if(video.current)video.current.srcObject=null;};
  const fail=(message:string)=>{if(disposed)return;disposed=true;stop();setFailed(true);setStatus(message);};
  const arm=(duration:number)=>{clearTimeout(timer);timer=setTimeout(()=>{if(requested==='GPU')recover();else fail('Hand tracking took too long. Turn it off and try again.');},duration);};
  const visibility=()=>{if(document.hidden){setEnabled(false);onClose();}};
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
   if(phase!=='done'&&samples>3&&previousTick){const target=phase==='CPU'?cpu:gpu;target.frames.push(time-previousTick);}previousTick=time;
   const el=video.current;
   if(busy||!el||el.readyState<2||time-lastFrame<(pauseRef.current?125:33)||lastVideo===el.currentTime)return;
   if(phase!=='done'&&!readyRef.current)return;
   if(phase!=='done'&&!benchmarkRendering)renderBenchmark(true);
   lastFrame=time;lastVideo=el.currentTime;busy=true;sentAt=performance.now();
   try{
    if(phase!=='done'&&!replay)replay=await createImageBitmap(el);
    const bitmap=await createImageBitmap(replay??el);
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
    worker.onerror=()=>recover();
    worker.onmessage=({data}:{data:{type:string;hands?:TrackedHand[];delegate?:Backend;inferenceMs?:number}})=>{
     if(disposed)return;
     clearTimeout(timer);
     if(data.type==='error'){recover();return;}
     if(data.type==='ready'){
      backend=data.delegate??'CPU';busy=false;
      if(phase==='GPU'&&backend!=='GPU'){gpuUnavailable=true;finish();}
      else if(phase==='done')finish();
      else{setStatus('Optimizing hand tracking…');renderBenchmark(true);}
      if(!frame)frame=requestAnimationFrame(tick);return;
     }
     busy=false;
     if(phase!=='done'){
      samples++;const target=phase==='CPU'?cpu:gpu;
      if(samples>3){target.inference.push(data.inferenceMs??Infinity);target.roundTrip.push(performance.now()-sentAt);target.hands.push(data.hands?.length??0);}
      if(target.inference.length>=30){
       if(phase==='CPU'){phase='GPU';configure('GPU');}
       else{const selected=chooseHandBackend(cpu,gpu) as Backend;phase='done';if(selected!==backend)configure(selected);else finish();}
      }
      return;
     }
     const hands=data.hands??[],canvas=overlay.current,context=canvas?.getContext('2d');
     if(canvas&&context){context.clearRect(0,0,canvas.width,canvas.height);context.fillStyle='#ff7947';for(const hand of hands)for(const point of hand.points){context.beginPath();context.arc((1-point.x)*canvas.width,point.y*canvas.height,2.2,0,Math.PI*2);context.fill();}}
     if(exampleRef.current){gestures.current.reset();return;}
     if(!readyRef.current||pointerRef.current){gestures.current.reset();setStatus(readyRef.current?'Mouse or touch control active':'Waiting for the model…');return;}
     const result=gestures.current.update(hands,performance.now());
     setStatus(labels[result.mode as keyof typeof labels]);
     const host=root?.querySelector<HTMLElement>('.three-host, .tour-three-host');
     if(gestureMode.current!==result.mode){host?.dispatchEvent(new Event('car360-hand-stop'));gestureMode.current=result.mode;}
     if(result.cursor&&host){let cursor=host.querySelector<HTMLElement>('.hand-selection-cursor');if(!cursor){cursor=document.createElement('div');cursor.className='hand-selection-cursor';cursor.setAttribute('aria-hidden','true');host.append(cursor);}cursor.style.setProperty('--hand-dwell',String('progress' in result?result.progress:0));cursor.style.left=`${result.cursor.x*100}%`;cursor.style.top=`${result.cursor.y*100}%`;if(result.select)host.dispatchEvent(new CustomEvent('car360-hand-select',{detail:result.cursor}));}else host?.querySelector('.hand-selection-cursor')?.remove();
     if('explosion' in result&&result.explosion)host?.dispatchEvent(new CustomEvent('car360-hand-explode',{detail:result.explosion}));
     if(result.mode==='resumed'){pauseRef.current=false;setPaused(false);return;}
     if(result.mode==='paused'){root?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));pauseRef.current=true;setPaused(true);return;}
     root?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new CustomEvent('car360-hand-motion',{detail:result.motion}));
    };
    configure(requested);
   }catch(error){
    const name=error instanceof Error?error.name:'';
    fail(name==='NotAllowedError'?'Camera access was denied. Allow it in your browser settings to use hand controls.':name==='NotFoundError'?'No camera was found. Connect a camera and try again.':name==='NotReadableError'?'Camera is busy. Close other camera apps and try again.':'Could not start the camera. Turn hand controls off and try again.');
   }
  }
  void refreshCameras();
  void start();
  return()=>{disposed=true;stop();navigator.mediaDevices?.removeEventListener('devicechange',refreshCameras);root?.removeEventListener('pointerdown',pointerDown);window.removeEventListener('pointerup',pointerUp);window.removeEventListener('pointercancel',pointerUp);document.removeEventListener('visibilitychange',visibility);};
 },[enabled,workspace,cameraId,onClose,benchmarkKey]);
 function togglePause(){const next=!pauseRef.current;if(next)workspace.current?.querySelector('.three-host, .tour-three-host')?.dispatchEvent(new Event('car360-hand-stop'));pauseRef.current=next;setPaused(next);if(next)gestures.current.pause();else gestures.current.resume();setStatus(next?labels.paused:labels.waiting);}
 return <div className="hand-controls" ref={container}><button type="button" className="icon-btn" aria-label={t(enabled?'Turn off hand controls':'Hand controls')} title={t(enabled?'Turn off hand controls':'Hand controls')} aria-pressed={enabled} onClick={()=>{if(enabled)close();else{onOpen();setEnabled(true);}}}>{enabled?<CameraOff size={17}/>:<Hand size={17}/>}</button>{enabled?<aside className="hand-controls-panel" style={{maxHeight:panelHeight}} aria-label={t('Hand controls')}><div className="hand-controls-heading"><span><Camera size={14}/>{t('Hand controls')}</span><button type="button" aria-label={t('Turn off hand controls')} onClick={close}><X size={16}/></button></div><label className="hand-camera-select"><span>{t('Camera')}</span><div><select aria-label={t('Choose camera')} value={cameraId} onChange={event=>setCameraId(event.target.value)}>{phone?<><option value="user">{t('Selfie camera')}</option><option value="environment">{t('Rear camera')}</option></>:<option value="">{t('Default camera')}</option>}{cameras.map((camera,index)=><option key={camera.deviceId} value={camera.deviceId}>{camera.label||`${t('Camera')} ${index+1}`}</option>)}</select><ChevronDown size={14} aria-hidden="true"/></div></label><div className="hand-camera-preview"><video ref={video} muted playsInline aria-label={t('Camera preview')}/><canvas ref={overlay} width={320} height={240} aria-hidden="true"/><p className={failed?'hand-status error':'hand-status'} role="status">{t(status)}</p></div>{!failed?<><ul className="hand-instructions">{instructions.map(({id,text})=><li key={id}><button type="button" aria-expanded={example===id} onClick={()=>showExample(example===id?null:id)}><Play size={11} aria-hidden="true"/><span>{t(text)}</span></button></li>)}</ul><button type="button" className="hand-pause" onClick={togglePause}>{paused?<Play size={14}/>:<Pause size={14}/>} {t(paused?'Resume hand controls':'Pause hand controls')}</button></>:null}<small>{t('Camera stays on your device. Nothing is recorded or uploaded.')}</small></aside>:null}{enabled&&example?<div className="gesture-example-float" style={examplePosition}><GestureExample gesture={example} title={instructions.find(item=>item.id===example)!.text} onClose={()=>showExample(null)}/></div>:null}</div>;
}
