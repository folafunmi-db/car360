'use client';

import {Text,useI18n} from '@/components/i18n';

import {capture,analyticsId} from '@/lib/analytics';
import {createModelLoadingProgress,loadingTimeLabel} from '@/lib/model-loading-progress.mjs';
import loadingSizes from '@/lib/model-loading-sizes.json';
import {fetchModelBuffer} from '@/lib/model-transfer.mjs';
import {readDeviceLoadingPolicy,watchDeviceLoadingPolicy} from '@/lib/device-loading.mjs';
import {textureLoads,nextTexturePriority,queuedTextureLoader} from '@/lib/texture-load-queue.mjs';
import ktx2Assets from '@/lib/ktx2-textures.json';
import {supportsQualityKtx2,loadWithTextureFallback} from '@/lib/ktx2-policy.mjs';
import {recentModels,modelResources,disposeModel} from '@/lib/model-memory-cache.mjs';
import {prefersReducedMotion} from '@/lib/accessibility.mjs';
import { modelAssetUrl } from '@/lib/model-assets';
import { versionAssetRequest } from '@/lib/asset-cache.mjs';
import { rememberSourceSurface, setSurfaceFaded } from '@/lib/material-surface.mjs';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import {attachHandCamera} from '@/lib/hand-camera.mjs';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import type { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '@/lib/meshopt-decoder.mjs';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {DEFAULT_CUTAWAY,sectionPlane,applySectionMaterial,pointSurvivesSection} from '@/lib/cutaway.mjs';
import {createCarPlacement} from '@/lib/car-placement.mjs';
import { createCarSchematic } from '@/lib/car-schematic.mjs';
import type { CameraView, CutawaySettings, Inventory, Part, ViewerHandle, ViewerMode } from '@/lib/types';

type Props = { requestedAt?:number; assetId: string; inventory: Inventory; selected: string | null; selectedIds: string[]; onSelect: (id: string | null) => void; explosion: number; onExplosion: (amount: number) => void; mode: ViewerMode; isolate: boolean; context: boolean; snap: boolean; dark: boolean; showCar: boolean; cutaway: CutawaySettings; onCutawayChange: (value:CutawaySettings) => void; onReady: (ready: boolean) => void; };
type SceneAPI = { update: (p: Props) => void; focus: () => void; resetPart: () => void; resetAll: () => void; frame: () => void; getView: () => CameraView | null; setView: (view: CameraView) => void; };
function cachedLoadingProgress(assetId:string,key?:string){
 const url=modelAssetUrl(assetId,'model.glb');
 return (key?recentModels.progress(key):recentModels.progress(url+'|ktx2')??recentModels.progress(url+'|webp'))??{percent:0,seconds:null,preparing:false};
}
const AssemblyViewer = forwardRef<ViewerHandle, Props>(function AssemblyViewer(props, ref) {
 const {t}=useI18n();
 const host = useRef<HTMLDivElement>(null), api = useRef<SceneAPI | null>(null), current = useRef(props);
 current.current = props;
 const [progress,setProgress]=useState<{percent:number;seconds:number|null;preparing:boolean}>(()=>cachedLoadingProgress(props.assetId));
 const [status, setStatus] = useState('Loading 3D model…'), [error, setError] = useState(false), [retry, setRetry] = useState(0);
 useImperativeHandle(ref, () => ({focus: () => api.current?.focus(), resetPart: () => api.current?.resetPart(), resetAll: () => api.current?.resetAll(), frame: () => api.current?.frame(), getView: () => api.current?.getView()??null, setView: view => api.current?.setView(view)}), []);
 useEffect(() => { api.current?.update(props); }, [props]);
 useEffect(() => {
  const el = host.current!; let disposed = false, renderer: THREE.WebGLRenderer | undefined, root: THREE.Group | undefined;
  let observer: ResizeObserver | undefined, intersection: IntersectionObserver | undefined, environment: THREE.WebGLRenderTarget | undefined;
  let detachHands:(()=>void)|undefined;
  let controls: OrbitControls | undefined, transform: TransformControls | undefined, raf = 0, visible = true;
  const loadId=analyticsId(),loadStarted=performance.now();let firstFrameTracked=false,loadFailed=false,cacheStatus='miss',textureMode='webp';
  let modelCacheKey:string|undefined;
  const progressTimer=window.setInterval(()=>{if(!disposed&&!firstFrameTracked&&!loadFailed&&!document.hidden)setProgress(cachedLoadingProgress(props.assetId,modelCacheKey));},300);
  capture('model_load_started',{model_id:props.assetId,load_id:loadId,attempt:retry+1});
  const parts = props.inventory.parts, records = new Map(parts.map(p => [p.id,p])), objects = new Map<string,THREE.Group>(), offsets = new Map<string,THREE.Vector3>(), hitMeshes: THREE.Mesh[] = [];
  let scene: THREE.Scene, camera: THREE.PerspectiveCamera, grid: THREE.GridHelper, last = props;
  let selectionComposer: EffectComposer | undefined, selectionOutline: OutlinePass | undefined;
  const section=new THREE.Plane(),sectionEdges=new Map<THREE.Mesh,THREE.LineSegments>();
  let sectionFrame:THREE.LineLoop|undefined;
  let releaseModel:(()=>void)|undefined;
  const texturePriority=nextTexturePriority(),loadingAbort=new AbortController();
  let loadingPolicy=readDeviceLoadingPolicy();
  const stopWatchingPolicy=watchDeviceLoadingPolicy((policy:ReturnType<typeof readDeviceLoadingPolicy>)=>{loadingPolicy=policy;recentModels.setLimits(policy);textureLoads.setLimit(policy.textureConcurrency);});
  const sharedGeometries=new Set<THREE.BufferGeometry>();
  let car: ReturnType<typeof createCarSchematic> | undefined;
  let placement: ReturnType<typeof createCarPlacement> | undefined;
  let cameraMove:{start:number;from:THREE.Vector3;to:THREE.Vector3;targetFrom:THREE.Vector3;targetTo:THREE.Vector3}|null=null;
  let down: [number, number] | null = null, handleGesture = false, ready = false, frameCount = 0;
  setError(false);setProgress(cachedLoadingProgress(props.assetId)); setStatus('Loading 3D model…'); props.onReady(false);
  const lo = new THREE.Vector3(...props.inventory.bounds[0]), hi = new THREE.Vector3(...props.inventory.bounds[1]);
  const center = lo.clone().add(hi).multiplyScalar(.5), span = Math.max(...hi.clone().sub(lo).toArray());
  function render() { raf = 0; if (disposed || !visible || document.hidden || !renderer || !scene || !camera) return;
   if(cameraMove&&controls){const progress=prefersReducedMotion()?1:Math.min(1,(performance.now()-cameraMove.start)/480),eased=1-Math.pow(1-progress,3);camera.position.lerpVectors(cameraMove.from,cameraMove.to,eased);controls.target.lerpVectors(cameraMove.targetFrom,cameraMove.targetTo,eased);if(progress===1)cameraMove=null;controls.update();if(cameraMove)invalidate();}
   if(!last.cutaway.enabled && selectionComposer && selectionOutline?.selectedObjects.length)selectionComposer.render();else renderer.render(scene,camera); if(ready&&!firstFrameTracked){firstFrameTracked=true;window.clearInterval(progressTimer);setStatus('');current.current.onReady(true);const now=performance.now();capture('model_loaded',{model_id:props.assetId,load_id:loadId,duration_ms:Math.round(now-loadStarted),selection_to_frame_ms:Math.round(now-(props.requestedAt??loadStarted)),cache_status:cacheStatus,texture_mode:textureMode});}frameCount++; if(process.env.NODE_ENV==='development')renderer.domElement.dataset.renders=String(frameCount); }
  function invalidate() { if (!disposed && !raf) raf = requestAnimationFrame(render); }
  function position(p: Part) { objects.get(p.id)?.position.set(...p.center).addScaledVector(new THREE.Vector3(...p.explode),last.explosion).add(offsets.get(p.id)!); }
  function materialEach(obj: THREE.Object3D, fn: (m: THREE.MeshStandardMaterial) => void) { obj.traverse(o => {if(o instanceof THREE.Mesh) (Array.isArray(o.material)?o.material:[o.material]).forEach(fn);}); }
  function appearance() {
   for (const p of parts) {
    const o=objects.get(p.id); if(!o)continue; const selected=p.id===last.selected || last.selectedIds.includes(p.id);
    o.visible=!last.isolate || (!last.selected && !last.selectedIds.length) || selected;
    materialEach(o,m=>{ const faded=last.context && (!!last.selected || !!last.selectedIds.length) && !selected; setSurfaceFaded(m,faded); });
   }
   updateSectionEdges();
   const selectedObjects=[...new Set([...(last.selected?[last.selected]:[]),...last.selectedIds])].map(id=>objects.get(id)).filter((o):o is THREE.Group=>!!o);
   if(selectedObjects.length && !selectionComposer && renderer){
    // Allocate inspection buffers only after selection; idle views still render on demand.
    const size=renderer.getSize(new THREE.Vector2());
    selectionComposer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(size.x,size.y,{type:THREE.HalfFloatType,samples:4}));
    selectionComposer.addPass(new RenderPass(scene,camera));
    selectionOutline=new OutlinePass(size,scene,camera);
    selectionOutline.visibleEdgeColor.set('#ff651f');selectionOutline.hiddenEdgeColor.set('#ff942e');
    selectionOutline.edgeStrength=5;selectionOutline.edgeThickness=2.5;selectionOutline.edgeGlow=.25;
    // Alpha-composite the edge: additive outlines disappear against the light theme.
    selectionOutline.overlayMaterial.blending=THREE.NormalBlending;
    selectionOutline.overlayMaterial.fragmentShader=selectionOutline.overlayMaterial.fragmentShader.replace('gl_FragColor = finalColor;','gl_FragColor = vec4(edgeValue.rgb / max(edgeValue.a, 0.00001), clamp(finalColor.a, 0.0, 1.0));');
    selectionComposer.addPass(selectionOutline);selectionComposer.addPass(new OutputPass());
    selectionComposer.setSize(size.x,size.y);
   }
   if(selectionOutline)selectionOutline.selectedObjects=selectedObjects;
   if(transform){transform.detach(); if(last.selected && last.mode!=='inspect' && objects.has(last.selected))transform.attach(objects.get(last.selected)!);}
   invalidate();
  }
  function updateSectionEdges(){
   for(const edge of sectionEdges.values())edge.visible=false;
   if(!last.cutaway.enabled)return;
   const ids=new Set([...(last.selected?[last.selected]:[]),...last.selectedIds]);
   // The outline post-pass cannot inherit per-material clipping. Use clipped orange
   // creases during a section view so removed geometry never leaves a ghost outline.
   for(const mesh of hitMeshes)if(ids.has(mesh.userData.partId)){
    let edge=sectionEdges.get(mesh);
    if(!edge){edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry,15),new THREE.LineBasicMaterial({color:'#ff651f',transparent:true,opacity:.9,depthTest:false,toneMapped:false,clippingPlanes:[section]}));edge.renderOrder=20;edge.raycast=()=>{};mesh.add(edge);sectionEdges.set(mesh,edge);}
    edge.visible=true;
   }
  }
  function updateSection(){
   if(!root)return;
   root.updateWorldMatrix(true,true);
   const box=new THREE.Box3().setFromObject(root),bounds=[box.min.toArray(),box.max.toArray()];
   const plane=sectionPlane(bounds,last.cutaway);section.normal.fromArray(plane.normal);section.constant=plane.constant;
   for(const mesh of hitMeshes)for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material])applySectionMaterial(material,last.cutaway.enabled?section:null);
   if(sectionFrame){
    sectionFrame.visible=last.cutaway.enabled&&last.cutaway.guide;
    sectionFrame.position.copy(section.projectPoint(box.getCenter(new THREE.Vector3()),new THREE.Vector3()));
    sectionFrame.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),section.normal);
    // A square frame is an inspection guide, not an artificial solid cap.
    const size=box.getSize(new THREE.Vector3()).length()*1.05;sectionFrame.scale.set(size,size,1);
   }
   updateSectionEdges();
  }
  function fit(box: THREE.Box3) {
   if(box.isEmpty() || !controls)return; const c=box.getCenter(new THREE.Vector3()), size=box.getSize(new THREE.Vector3());
   const radius=Math.max(size.length()*.5,span*.08), fit=radius/Math.sin(THREE.MathUtils.degToRad(camera.fov*.5))/Math.min(camera.aspect,1);
   const direction=new THREE.Vector3(1.4,.95,1.65).normalize(),destination=c.clone().addScaledVector(direction,fit*1.13);
   if(ready&&!prefersReducedMotion()){cameraMove={start:performance.now(),from:camera.position.clone(),to:destination,targetFrom:controls.target.clone(),targetTo:c};invalidate();}
   else{cameraMove=null;camera.position.copy(destination);controls.target.copy(c);controls.update();invalidate();}
  }
  function frame(){ if(!root)return;root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root);if(car?.group.visible)box.union(car.bounds);fit(box); }
  function focus(){const ids=last.selected?[last.selected]:last.selectedIds;if(ids.length){const box=new THREE.Box3();for(const id of ids){const o=objects.get(id);if(o){o.updateWorldMatrix(true,true);box.union(new THREE.Box3().setFromObject(o));}}fit(box);}else if(root){root.updateWorldMatrix(true,true);fit(new THREE.Box3().setFromObject(root));}}
  function getView():CameraView|null{return camera&&controls?{position:camera.position.toArray() as [number,number,number],target:controls.target.toArray() as [number,number,number]}:null;}
  function setView(view:CameraView){if(!controls||!camera)return;cameraMove=null;camera.position.set(...view.position);controls.target.set(...view.target);controls.update();invalidate();}
  function resetPart(){if(!last.selected)return;const o=objects.get(last.selected);if(!o)return;offsets.get(last.selected)!.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);position(records.get(last.selected)!);updateSection();invalidate();}
  function resetAll(){for(const p of parts){const o=objects.get(p.id)!; offsets.get(p.id)!.set(0,0,0);o.quaternion.identity();o.scale.setScalar(1);}last={...last,explosion:0,isolate:false,context:false,selected:null,selectedIds:[],cutaway:{...DEFAULT_CUTAWAY} as CutawaySettings};parts.forEach(position);updateSection();appearance();current.current.onCutawayChange({...DEFAULT_CUTAWAY} as CutawaySettings);current.current.onExplosion(0);current.current.onSelect(null);frame();}
  function updateGridTheme(dark:boolean){
   const material=grid.material as THREE.LineBasicMaterial;
   material.color.set(dark?0x555a64:0xdcdde5);
   material.vertexColors=false;
   material.transparent=true;
   material.opacity=dark?.55:.35;
   material.depthWrite=false;
   material.toneMapped=false;
   material.needsUpdate=true;
  }
  function update(next: Props){const changedCar=last.showCar!==next.showCar;const changedSelect=last.selected!==next.selected || last.selectedIds!==next.selectedIds || last.isolate!==next.isolate || last.context!==next.context || last.mode!==next.mode;const changedTheme=last.dark!==next.dark;last=next;if(!ready)return;placement?.setEnabled(next.showCar);parts.forEach(position);updateSection();if(transform){transform.setMode(next.mode==='inspect'?'translate':next.mode);transform.setTranslationSnap(next.snap?.01:null);transform.setRotationSnap(next.snap?Math.PI/12:null);transform.setScaleSnap(next.snap?.1:null);}if(changedSelect)appearance();if(car){car.group.visible=next.showCar&&!next.isolate;car.setTheme(next.dark);const ground=car.group.visible?car.ground:new THREE.Vector3(center.x,lo.y-.025*span,center.z);grid.position.copy(ground);grid.position.y-=car.group.visible?.025:0;grid.scale.setScalar(car.group.visible?Math.max(1,6/(span*4)):1);}if(changedCar)frame();if(changedTheme)updateGridTheme(next.dark);invalidate();}
  function pointerDown(e: PointerEvent){cameraMove=null;down=[e.clientX,e.clientY];handleGesture=!!transform?.axis || !!transform?.dragging;}
  function selectAt(x:number,y:number){if(!renderer||!ready||!Number.isFinite(x)||!Number.isFinite(y))return;const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x*2-1,-y*2+1),camera);const hit=ray.intersectObjects(hitMeshes,false).find(h=>{let o:THREE.Object3D|null=h.object;while(o){if(!o.visible)return false;o=o.parent;}return !last.cutaway.enabled || pointSurvivesSection(h.point.toArray(),{normal:section.normal.toArray(),constant:section.constant},span*1e-7);});current.current.onSelect(hit?hit.object.userData.partId:null);}
  function pointerUp(e: PointerEvent){if(handleGesture){handleGesture=false;down=null;return;}if(!down || Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;down=null;if(!renderer)return;const rect=renderer.domElement.getBoundingClientRect();selectAt((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height);}
  function handSelect(event:Event){const point=(event as CustomEvent<{x:number;y:number}>).detail;if(point&&point.x>=0&&point.x<=1&&point.y>=0&&point.y<=1)selectAt(point.x,point.y);}
  let handExplosionFrame=0,handExplosionPending=0,handExplosionTime=0;
  function stopHandExplosion(){cancelAnimationFrame(handExplosionFrame);handExplosionFrame=0;handExplosionPending=0;handExplosionTime=0;}
  function animateHandExplosion(time:number){handExplosionFrame=0;const dt=handExplosionTime?Math.min(32,Math.max(1,time-handExplosionTime)):16.67;handExplosionTime=time;const delta=handExplosionPending*(1-Math.exp(-dt/55));handExplosionPending-=delta;const amount=THREE.MathUtils.clamp(last.explosion+delta,0,1);last={...last,explosion:amount};parts.forEach(position);updateSection();invalidate();current.current.onExplosion(amount);if(Math.abs(handExplosionPending)>.0001)handExplosionFrame=requestAnimationFrame(animateHandExplosion);else stopHandExplosion();}
  function handExplode(event:Event){const delta=(event as CustomEvent<number>).detail;if(!ready||parts.length<2||!Number.isFinite(delta))return;handExplosionPending+=THREE.MathUtils.clamp(delta,-.08,.08);if(!handExplosionFrame)handExplosionFrame=requestAnimationFrame(animateHandExplosion);}

  function visibility(){invalidate();}
  function key(e: KeyboardEvent){if(!el.contains(document.activeElement) || (document.activeElement as HTMLElement)?.tagName==='INPUT')return;if(e.key==='Escape')current.current.onSelect(null);if(e.key.toLowerCase()==='f')focus();if(e.key==='Home'){e.preventDefault();resetAll();}}
  async function init(){
   try {
    if(!document.createElement('canvas').getContext('webgl2'))throw new Error('3D needs WebGL 2. Enable hardware acceleration or use a compatible browser. You can still explore the lessons and component list.');
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.75));renderer.localClippingEnabled=true;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1;renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.domElement.setAttribute('aria-label','Interactive 3D assembly. Drag to orbit, scroll to zoom, click a piece to select.');renderer.domElement.setAttribute('tabindex','0');renderer.domElement.dataset.testid='assembly-canvas';el.appendChild(renderer.domElement);
    scene=new THREE.Scene();sectionFrame=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.5,-.5,0),new THREE.Vector3(.5,-.5,0),new THREE.Vector3(.5,.5,0),new THREE.Vector3(-.5,.5,0)]),new THREE.LineBasicMaterial({color:'#f46632',transparent:true,opacity:.4,depthWrite:false,toneMapped:false}));sectionFrame.visible=false;scene.add(sectionFrame);// The viewport CSS owns the background so OutputPass cannot tone-map it on selection.
    scene.background=null;renderer.setClearColor(0x000000,0);camera=new THREE.PerspectiveCamera(34,1,.001,span*100);
    controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=span*.05;controls.maxDistance=span*12;controls.addEventListener('change',invalidate);controls.addEventListener('start',()=>{cameraMove=null;});
    transform=new TransformControls(camera,renderer.domElement);transform.setSize(.85);transform.setSpace('world');scene.add(transform.getHelper());transform.addEventListener('change',invalidate);
    transform.addEventListener('dragging-changed',e=>{if(controls)controls.enabled=!e.value;if(e.value)handleGesture=true;});
    transform.addEventListener('objectChange',()=>{const id=last.selected;if(!id)return;const p=records.get(id)!,o=objects.get(id)!;offsets.get(id)!.copy(o.position).sub(new THREE.Vector3(...p.center)).addScaledVector(new THREE.Vector3(...p.explode),-last.explosion);updateSection();invalidate();});
    const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment(); environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
    scene.add(new THREE.HemisphereLight(0xffffff,0x888888,1));const keyLight=new THREE.DirectionalLight(0xffffff,2);keyLight.position.set(span*3,span*5,span*4);scene.add(keyLight);const rim=new THREE.DirectionalLight(0xffffff,1);rim.position.set(-span*4,span*2,-span*2);scene.add(rim);
    grid=new THREE.GridHelper(span*4,28);grid.position.set(center.x,lo.y-.025*span,center.z);updateGridTheme(last.dark);scene.add(grid);
    const loadingManager=new THREE.LoadingManager();loadingManager.setURLModifier(url=>versionAssetRequest(url,window.location.href));
    const useKtx2=Object.hasOwn(ktx2Assets.models,props.assetId)&&supportsQualityKtx2(renderer.extensions);
    let ktx2:KTX2Loader|undefined;
    if(useKtx2){try{const {KTX2Loader}=await import('three/examples/jsm/loaders/KTX2Loader.js');if(disposed)return;ktx2=new KTX2Loader(loadingManager).setTranscoderPath('/textures/basis/').setWorkerLimit(loadingPolicy.decoderWorkers).detectSupport(renderer);}catch{/* Original textures work if the optional decoder cannot load. */}}
    if(disposed)return;
    let lease;
    try{
     modelCacheKey=modelAssetUrl(props.assetId,'model.glb')+(ktx2?'|ktx2':'|webp');
     lease=await recentModels.acquire(modelCacheKey,(progressTracker:ReturnType<typeof createModelLoadingProgress>)=>loadWithTextureFallback(async(compressed:boolean)=>{
      loadingAbort.signal.throwIfAborted();
      const modelPath=`/models/${props.assetId}/model.glb`;
      const sizes=(loadingSizes.models as Record<string,{model:number;webp:number;ktx2:number}>)[props.assetId];
      progressTracker.begin({...loadingSizes.resources,[modelPath]:sizes?.model??0},modelPath,sizes?.[compressed?'ktx2':'webp']??0);
      loadingManager.onProgress=url=>progressTracker.resource(new URL(url,window.location.href).pathname);
      const failedTextures:string[]=[];loadingManager.onError=url=>{failedTextures.push(url);};
      const loader=new GLTFLoader(loadingManager).setMeshoptDecoder(MeshoptDecoder).register(parser=>{
       parser.textureLoader=queuedTextureLoader(parser.textureLoader,textureLoads,texturePriority,(url:string)=>failedTextures.push(url),loadingAbort.signal);
       return {name:'CAR360_texture_budget'};
      });
      if(compressed&&ktx2)loader.setKTX2Loader(queuedTextureLoader(ktx2,textureLoads,texturePriority,(url:string)=>failedTextures.push(url),loadingAbort.signal));
      const modelUrl=modelAssetUrl(props.assetId,'model.glb');
      const bytes=await fetchModelBuffer(modelUrl,{signal:loadingAbort.signal,onProgress:(e:{loaded:number;total:number})=>{progressTracker.model(e.loaded);}});
      loadingAbort.signal.throwIfAborted();
      if(!disposed)setStatus('Loading textures…');
      const gltf=await loader.parseAsync(bytes,new URL('.',new URL(modelUrl,window.location.href)).href);
      // Three.js may resolve a scene even when a texture failed. Never publish a
      // partially textured model: retry with originals or show the loading error.
      if(loadingAbort.signal.aborted){disposeModel(gltf.scene);loadingAbort.signal.throwIfAborted();}
      if(failedTextures.length){disposeModel(gltf.scene);throw Error('A texture could not load. Please retry.');}
      gltf.scene.userData.car360TextureMode=compressed?'ktx2':'webp';
      return gltf.scene;
     },!!ktx2,()=>capture('texture_fallback',{model_id:props.assetId,load_id:loadId,reason:'compressed_texture_failed'})));
    }finally{ktx2?.dispose();}
    if(disposed){lease.release();return;}
    releaseModel=lease.release;cacheStatus=lease.cacheStatus;
    window.clearInterval(progressTimer);setStatus('Preparing model…');setProgress({percent:99,seconds:null,preparing:true});
    // The cached scene stays untouched. Instances share immutable buffers and
    // textures, while transforms and inspection materials belong to this viewer.
    const source=lease.value as THREE.Group;textureMode=source.userData.car360TextureMode??'webp';
    modelResources(source).geometries.forEach((geometry:THREE.BufferGeometry)=>sharedGeometries.add(geometry));
    root=source.clone(true);
    root.traverse(object=>{if(object instanceof THREE.Mesh)object.material=Array.isArray(object.material)?object.material.map(material=>rememberSourceSurface(material.clone())):rememberSourceSurface(object.material.clone());else if(object instanceof THREE.Line)object.material=Array.isArray(object.material)?object.material.map(material=>material.clone()):object.material.clone();});
    placement=createCarPlacement(props.assetId,center);placement.group.add(root);scene.add(placement.group);
    for(const p of parts){const obj=root.getObjectByName(p.id);if(!obj)throw new Error(`Model and inventory do not agree for ${p.id}.`);const pivot=new THREE.Group();pivot.name=p.id+'-pivot';pivot.position.set(...p.center);obj.parent!.add(pivot);pivot.add(obj);obj.position.set(...p.center).negate();objects.set(p.id,pivot);offsets.set(p.id,new THREE.Vector3());obj.traverse(o=>{if(o instanceof THREE.Mesh){o.userData.partId=p.id;hitMeshes.push(o);}});}
    car=createCarSchematic(props.assetId,center,props.inventory.bounds);scene.add(car.group);controls.maxDistance=Math.max(span*12,car.bounds.getSize(new THREE.Vector3()).length()*4);camera.far=Math.max(span*100,60);camera.updateProjectionMatrix();
    ready=true;update(current.current);appearance();
    const resize=()=>{if(!renderer || disposed)return;const b=el.getBoundingClientRect();renderer.setSize(b.width,b.height);selectionComposer?.setSize(b.width,b.height);camera.aspect=b.width/Math.max(b.height,1);camera.updateProjectionMatrix();if(!frameCount)frame();invalidate();};
    observer=new ResizeObserver(resize);observer.observe(el);resize();frame();
    intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)invalidate();});intersection.observe(el);
    renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',key);
    el.addEventListener('car360-hand-select',handSelect);el.addEventListener('car360-hand-explode',handExplode);el.addEventListener('car360-hand-stop',stopHandExplosion);el.addEventListener('pointerdown',stopHandExplosion,true);
    detachHands=attachHandCamera(el,camera,controls,()=>{cameraMove=null;invalidate();});
    api.current={update,focus,resetPart,resetAll,frame,getView,setView};
    if(process.env.NODE_ENV==='development')(window as unknown as {car360: unknown}).car360={objects,offsets,scene,camera,controls,transform,frame,focus,resetAll,get renders(){return frameCount;},get selected(){return last.selected;}};
   }catch(err){if(!disposed){loadFailed=true;window.clearInterval(progressTimer);const message=err instanceof Error?err.message.toLowerCase():'';capture('model_load_failed',{model_id:props.assetId,load_id:loadId,duration_ms:Math.round(performance.now()-loadStarted),error_code:message.includes('webgl')?'webgl_unavailable':message.includes('texture')?'texture_failed':message.includes('download')?'download_failed':'model_unavailable'});setError(true);setStatus(err instanceof Error?err.message:'The model could not load. Please retry.');current.current.onReady(false);}}
  }
  void init();
  return ()=>{if(!firstFrameTracked&&!loadFailed)capture(modelCacheKey?'model_view_left_while_loading':'model_load_cancelled',{model_id:props.assetId,load_id:loadId,duration_ms:Math.round(performance.now()-loadStarted)});disposed=true;window.clearInterval(progressTimer);stopWatchingPolicy();// Once cached, the shared download owns its lifetime; leaving only disposes this viewer.
   if(!modelCacheKey)loadingAbort.abort();api.current=null;stopHandExplosion();el.removeEventListener('car360-hand-select',handSelect);el.removeEventListener('car360-hand-explode',handExplode);el.removeEventListener('car360-hand-stop',stopHandExplosion);el.removeEventListener('pointerdown',stopHandExplosion,true);detachHands?.();cancelAnimationFrame(raf);observer?.disconnect();intersection?.disconnect();document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key);if(renderer){renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointerup',pointerUp);}controls?.dispose();transform?.dispose();selectionComposer?.passes.forEach(pass=>pass.dispose());selectionComposer?.dispose();scene?.traverse(o=>{if(o instanceof THREE.Mesh || o instanceof THREE.Line){if(!sharedGeometries.has(o.geometry))o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());}});releaseModel?.();environment?.dispose();renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();};
 }, [props.assetId,props.inventory,retry]);
 useEffect(()=>{host.current?.querySelector('canvas')?.setAttribute('aria-label',t('Interactive 3D assembly. Drag to orbit, scroll to zoom, click a piece to select.'));},[t,status]);
 return <div className="scene-wrap"><div ref={host} className="three-host" />{status?<div className={'scene-status '+(error?'error':'')} role={error?'alert':undefined}>
  {error?<svg className="model-loading-error" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/></svg>:<div className="model-loading-ring" role="progressbar" aria-label={t("Loading 3D model")} aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress.percent} aria-valuetext={`${progress.percent}%. ${t(progress.preparing?'Preparing model':loadingTimeLabel(progress.seconds))}`}>
   <svg viewBox="0 0 80 80" aria-hidden="true"><circle className="model-loading-track" cx="40" cy="40" r="35"/><circle className="model-loading-fill" cx="40" cy="40" r="35" pathLength="100" strokeDasharray="100" strokeDashoffset={100-progress.percent}/></svg><span>{progress.percent}<small>%</small></span>
  </div>}
  {error?<p>{t(status)}</p>:null}
  {!error?<span className="model-loading-time" role="status"><Text value={progress.preparing?'Almost ready':loadingTimeLabel(progress.seconds)}/></span>:<button onClick={()=>{capture('model_retry',{model_id:props.assetId,attempt:retry+2});setRetry(v=>v+1);}}><Text value={"Retry model"}/></button>}
 </div>:null}</div>;
});
export default AssemblyViewer;
