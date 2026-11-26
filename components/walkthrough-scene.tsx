'use client';
import {useI18n} from './i18n';
import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {OutlinePass} from 'three/examples/jsm/postprocessing/OutlinePass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {walkthroughSelectionObjects,pickWalkthroughPart,isWalkthroughClick} from '@/lib/walkthrough-selection.mjs';
import {attachHandCamera} from '@/lib/hand-camera.mjs';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {walkthroughConnection} from '@/lib/walkthrough-flow.mjs';
import {PREVIEW_OPACITY,upcomingModels,setTourOpacity} from '@/lib/walkthrough-preview.mjs';
import {walkthroughSteps,advanceWalkthrough,cinematicPose} from '@/lib/walkthrough.mjs';
import {createCarSchematic} from '@/lib/car-schematic.mjs';
import {carLocations} from '@/lib/car-locations.mjs';
import {installedRotation} from '@/lib/car-placement.mjs';
import {loadWalkthroughModel,walkthroughModelProgress} from '@/lib/walkthrough-model';
import {prefersReducedMotion} from '@/lib/accessibility.mjs';
import {readDeviceLoadingPolicy,watchDeviceLoadingPolicy} from '@/lib/device-loading.mjs';
import {recentModels} from '@/lib/model-memory-cache.mjs';
import {textureLoads} from '@/lib/texture-load-queue.mjs';
export type TourStatus={elapsed:number;ready:boolean;percent:number;error:string|null};
type Props={selected:string|null;onSelect:(id:string|null)=>void;step:number;playing:boolean;body:boolean;focus:number;retry:number;onStatus:(status:TourStatus)=>void;onComplete:()=>void;onInspect:()=>void};
export default function WalkthroughScene(props:Props){
 const {t}=useI18n();
 const host=useRef<HTMLDivElement>(null),latest=useRef(props),api=useRef<{go:(step:number)=>void;focus:()=>void;invalidate:()=>void;body:(show:boolean)=>void;select:()=>void}|null>(null);latest.current=props;
 useEffect(()=>{api.current?.go(props.step);},[props.step,props.retry]);
 useEffect(()=>{api.current?.invalidate();},[props.playing]);
 useEffect(()=>{api.current?.body(props.body);},[props.body]);
 useEffect(()=>{api.current?.focus();},[props.focus]);
 useEffect(()=>{api.current?.select();},[props.selected]);
 useEffect(()=>{
  let disposed=false,raf=0,serial=0,elapsed=0,lastTime=0,lastReport=0,loading=true,completed=false,loadTimer:number|undefined,fade=1,failure:string|null=null;
  let detachHands:(()=>void)|undefined;
  let renderer:THREE.WebGLRenderer|undefined,controls:OrbitControls|undefined,environment:THREE.WebGLRenderTarget|undefined,observer:ResizeObserver|undefined,intersection:IntersectionObserver|undefined,themeObserver:MutationObserver|undefined;
  let visible=true,stage=walkthroughSteps[latest.current.step],currentGroup=new THREE.Group(),releases:Array<()=>void>=[],spinners:THREE.Group[]=[],flowCurve:THREE.CatmullRomCurve3|undefined,arrows:THREE.Mesh[]=[],flowGroup=new THREE.Group();
  let selectionTarget:THREE.WebGLRenderTarget|undefined,selectionOutline:OutlinePass|undefined,selectionOverlay:FullScreenQuad|undefined;
  let down:{pointerId:number;clientX:number;clientY:number}|null=null;
  let previewGroup=new THREE.Group(),previewReleases:Array<()=>void>=[],previewIndex=-1,previewReady=false;
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.003,80),target=new THREE.Vector3(...stage.target);
  let move:{from:{position:number[];target:number[]};to:{position:number[];target:number[]};elapsed:number}|null=null;
  const body=createCarSchematic('engine',new THREE.Vector3(...carLocations.engine.point));body.group.traverse(object=>{if(object instanceof THREE.Line&&(object.material as THREE.LineBasicMaterial).color.getHex()===0xf46632)object.visible=false;});scene.add(body.group,currentGroup,previewGroup,flowGroup);
  const grid=new THREE.GridHelper(20,80);scene.add(grid);grid.position.y=-.015;
  const gridMaterial=grid.material as THREE.LineBasicMaterial;gridMaterial.transparent=true;gridMaterial.opacity=.18;gridMaterial.depthWrite=false;gridMaterial.vertexColors=false;gridMaterial.toneMapped=false;
  function report(error:string|null=failure){const ids=[...new Set(stage.models.map(model=>model.id))];const percent=ids.length?Math.round(ids.reduce((sum,id)=>sum+(walkthroughModelProgress(id)?.percent??0),0)/ids.length):99;latest.current.onStatus({elapsed,ready:!loading,percent,error});}
  function disposeGroup(group:THREE.Group,ownGeometry=false){const geometry=new Set<THREE.BufferGeometry>(),materials=new Set<THREE.Material>();group.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line){if(ownGeometry)geometry.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());group.removeFromParent();}
  function clearModels(){disposeGroup(currentGroup);releases.forEach(release=>release());releases=[];spinners=[];currentGroup=new THREE.Group();scene.add(currentGroup);}
  function clearPreview(){disposeGroup(previewGroup);previewReleases.forEach(release=>release());previewReleases=[];previewGroup=new THREE.Group();scene.add(previewGroup);previewIndex=-1;previewReady=false;}
  function instance(model:typeof stage.models[number],source:Awaited<ReturnType<typeof loadWalkthroughModel>>,parent:THREE.Group,preview=false){
   const root=(source.lease.value as THREE.Group).clone(true),center=new THREE.Vector3(...source.inventory.bounds[0]).add(new THREE.Vector3(...source.inventory.bounds[1])).multiplyScalar(.5);root.position.sub(center);
   root.traverse(o=>{if(o instanceof THREE.Mesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of Array.isArray(o.material)?o.material:[o.material])setTourOpacity(m,preview?PREVIEW_OPACITY:1,preview);}});
   const mount=new THREE.Group(),spin=new THREE.Group(),orientation=new THREE.Group();mount.userData.walkthroughPartId=model.id;mount.position.fromArray(model.at);orientation.quaternion.copy(installedRotation(model.id));if(model.side<0)orientation.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI));orientation.add(root);spin.add(orientation);mount.add(spin);parent.add(mount);return spin;
  }
  async function preparePreview(index:number,token:number){
   const models=upcomingModels(walkthroughSteps,index),ids=[...new Set(models.map(model=>model.id))];if(!models.length)return;
   const result=await Promise.allSettled(ids.map(loadWalkthroughModel));
   if(disposed||token!==serial||result.some(r=>r.status==='rejected')){result.forEach(r=>{if(r.status==='fulfilled')r.value.lease.release();});return;}
   const sources=new Map(ids.map((id,i)=>[id,(result[i] as PromiseFulfilledResult<Awaited<ReturnType<typeof loadWalkthroughModel>>>).value]));
   previewReleases=[...sources.values()].map(value=>value.lease.release);models.forEach(model=>instance(model,sources.get(model.id)!,previewGroup,true));previewIndex=index+1;previewReady=true;buildFlow();updateSelection();invalidate();
  }
  function clearFlow(){disposeGroup(flowGroup,true);flowGroup=new THREE.Group();scene.add(flowGroup);arrows=[];flowCurve=undefined;}
  function buildFlow(){clearFlow();const points=walkthroughConnection(currentGroup,previewGroup,new THREE.Vector3(...stage.camera));if(process.env.NODE_ENV==='development'&&host.current)host.current.dataset.connectionPoints=String(points.length);if(points.length<2)return;
   flowCurve=new THREE.CatmullRomCurve3(points);const pathLength=flowCurve.getLength();const material=new THREE.MeshBasicMaterial({color:'#f46632',transparent:true,opacity:.7,depthWrite:false});
   const tube=new THREE.Mesh(new THREE.TubeGeometry(flowCurve,60,Math.min(.004,pathLength*.004),5,false),material);tube.renderOrder=8;flowGroup.add(tube);
   const geometry=new THREE.ConeGeometry(Math.min(.018,pathLength*.012),Math.min(.06,pathLength*.045),8);for(let i=0;i<3;i++){const arrow=new THREE.Mesh(geometry,material);arrow.renderOrder=9;arrows.push(arrow);flowGroup.add(arrow);}
  }
  function updateSelection(){
   const objects=walkthroughSelectionObjects([currentGroup,previewGroup],latest.current.selected);
   const changed=objects.length>0&&(!selectionOutline?.selectedObjects.length||selectionOutline.selectedObjects.length!==objects.length||selectionOutline.selectedObjects.some((object,i)=>object!==objects[i]));
   if(objects.length&&!selectionOutline&&renderer){
    const size=renderer.getSize(new THREE.Vector2());
    selectionTarget=new THREE.WebGLRenderTarget(size.x,size.y);
    selectionOutline=new OutlinePass(size,scene,camera);
    selectionOutline.visibleEdgeColor.set('#ff651f');selectionOutline.hiddenEdgeColor.set('#ff942e');
    selectionOutline.edgeStrength=3;selectionOutline.edgeThickness=1.5;selectionOutline.edgeGlow=.08;
    // Preserve the transparent canvas and use the same legible outline in both themes.
    selectionOutline.overlayMaterial.blending=THREE.NormalBlending;
    selectionOutline.overlayMaterial.fragmentShader=selectionOutline.overlayMaterial.fragmentShader.replace('gl_FragColor = finalColor;','gl_FragColor = vec4(edgeValue.rgb / max(edgeValue.a, 0.00001), clamp(finalColor.a, 0.0, 1.0));\n#include <colorspace_fragment>');
    selectionOutline.overlayMaterial.toneMapped=false;
    // OutlinePass no longer exposes its full-screen quad; draw the edge layer with our own.
    selectionOverlay=new FullScreenQuad(selectionOutline.overlayMaterial);
   }
   if(selectionOutline)selectionOutline.selectedObjects=objects;
   if(changed)ensureSelectionVisible(objects);
   if(process.env.NODE_ENV==='development'&&renderer)renderer.domElement.dataset.highlightedPart=objects.length?latest.current.selected??'':'';
   invalidate();
  }
  function ensureSelectionVisible(objects:THREE.Object3D[]){
   if(!controls||!renderer)return;
   const bounds=new THREE.Box3();objects.forEach(object=>bounds.union(new THREE.Box3().setFromObject(object)));
   if(bounds.isEmpty())return;
   const center=bounds.getCenter(new THREE.Vector3()),projected=center.clone().project(camera),size=bounds.getSize(new THREE.Vector3());
   const distance=camera.position.distanceTo(center),pixels=size.length()/Math.max(distance,.001)/Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)*renderer.getSize(new THREE.Vector2()).y*.5;
   if(projected.z>-1&&projected.z<1&&Math.abs(projected.x)<.8&&Math.abs(projected.y)<.8&&pixels>=30)return;
   const direction=camera.position.clone().sub(controls.target).normalize();
   const radius=Math.max(.025,size.length()*.5),fit=radius/Math.sin(THREE.MathUtils.degToRad(camera.fov)/2)*1.25/Math.min(camera.aspect,1);
   const to={position:center.clone().addScaledVector(direction,fit).toArray(),target:center.toArray()};
   if(prefersReducedMotion()){camera.position.fromArray(to.position);controls.target.copy(center);controls.update();move=null;}
   else move={from:{position:camera.position.toArray(),target:controls.target.toArray()},to,elapsed:0};
  }
  function pointerDown(event:PointerEvent){down=event.isPrimary&&event.button===0?{pointerId:event.pointerId,clientX:event.clientX,clientY:event.clientY}:null;}
  function pointerCancel(){down=null;}
  function pointerUp(event:PointerEvent){
   const click=isWalkthroughClick(down,event);down=null;
   if(!click||!renderer||loading)return;
   const rect=renderer.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();
   ray.setFromCamera(new THREE.Vector2((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1),camera);
   latest.current.onSelect(pickWalkthroughPart(ray,[currentGroup,previewGroup]));
  }
  function focus(){if(!controls)return;const from={position:camera.position.toArray(),target:controls.target.toArray()},to={position:new THREE.Vector3(...stage.camera).sub(new THREE.Vector3(...stage.target)).multiplyScalar(Math.max(1,.9/camera.aspect)).add(new THREE.Vector3(...stage.target)).toArray(),target:stage.target};
   if(prefersReducedMotion()){camera.position.fromArray(to.position);controls.target.fromArray(to.target);controls.update();move=null;}else move={from,to,elapsed:0};invalidate();
  }
  async function go(index:number){
   const promoted=previewReady&&previewIndex===index&&upcomingModels(walkthroughSteps,index-1).length===walkthroughSteps[index].models.length;
   if(selectionOutline)selectionOutline.selectedObjects=[];
   const token=++serial;stage=walkthroughSteps[index];loading=true;failure=null;completed=false;elapsed=0;grid.position.x=0;clearModels();
   if(promoted){currentGroup.removeFromParent();currentGroup=previewGroup;releases=previewReleases;previewGroup=new THREE.Group();previewReleases=[];previewIndex=-1;previewReady=false;scene.add(previewGroup);if(stage.id==='motion')spinners=currentGroup.children.map(mount=>mount.children[0] as THREE.Group);}
   else clearPreview();
   clearFlow();report();window.clearInterval(loadTimer);loadTimer=window.setInterval(()=>{if(!disposed&&loading)report();},250);invalidate();
   if(promoted){loading=false;fade=prefersReducedMotion()?1:PREVIEW_OPACITY;lastTime=0;window.clearInterval(loadTimer);report();focus();updateSelection();invalidate();void preparePreview(index,token);return;}
   const ids=[...new Set(stage.models.map(model=>model.id))];
   const result=await Promise.allSettled(ids.map(loadWalkthroughModel));
   if(disposed||token!==serial){result.forEach(r=>{if(r.status==='fulfilled')r.value.lease.release();});return;}
   const failed=result.find(r=>r.status==='rejected');if(failed){result.forEach(r=>{if(r.status==='fulfilled')r.value.lease.release();});window.clearInterval(loadTimer);failure='One of the parts could not load. Try again to continue.';report();return;}
   const sources=new Map(ids.map((id,i)=>[id,(result[i] as PromiseFulfilledResult<Awaited<ReturnType<typeof loadWalkthroughModel>>>).value]));
   releases=[...sources.values()].map(value=>value.lease.release);
   for(const model of stage.models){const spin=instance(model,sources.get(model.id)!,currentGroup);if(stage.id==='motion')spinners.push(spin);}
   loading=false;fade=prefersReducedMotion()?1:0;lastTime=0;window.clearInterval(loadTimer);report();focus();updateSelection();invalidate();void preparePreview(index,token);
  }
  function invalidate(){if(!disposed&&!raf)raf=requestAnimationFrame(render);}
  function render(now:number){raf=0;if(disposed||document.hidden||!visible||!renderer||!controls){lastTime=0;return;}
   const dt=lastTime?Math.min((now-lastTime)/1000,.1):0;lastTime=now;const reduced=prefersReducedMotion();
   elapsed=advanceWalkthrough(elapsed,dt,stage.duration,latest.current.playing,!loading);
   if(move){move.elapsed+=dt;const pose=cinematicPose(move.from,move.to,reduced?1:move.elapsed/1.8);camera.position.fromArray(pose.position);controls.target.fromArray(pose.target);controls.update();if(reduced||move.elapsed>=1.8)move=null;}
   fade=reduced?1:Math.min(1,fade+dt*2.2);currentGroup.traverse(o=>{if(o instanceof THREE.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])setTourOpacity(m,fade);});
   if(flowCurve)for(let i=0;i<arrows.length;i++){const t=reduced?(i+.5)/arrows.length:(elapsed*.16+i/arrows.length)%1;arrows[i].position.copy(flowCurve.getPointAt(t));arrows[i].quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),flowCurve.getTangentAt(t));}
   if(stage.id==='motion'&&!reduced){spinners.forEach(spin=>{spin.rotation.z=-elapsed*1.8;});grid.position.x=-(elapsed*.6)%.25;}
   if(selectionOutline?.selectedObjects.length&&selectionTarget){
    // Compute only an edge layer. Render the normal scene directly, then blend
    // that layer over it: transparent car panels must not be tone-mapped twice.
    selectionOutline.render(renderer,selectionTarget,selectionTarget,0,false);
    renderer.setRenderTarget(null);renderer.render(scene,camera);
    const autoClear=renderer.autoClear;renderer.autoClear=false;
    try{selectionOverlay?.render(renderer);}finally{renderer.autoClear=autoClear;}
   }else renderer.render(scene,camera);
   if(now-lastReport>180){lastReport=now;report();}
   if(!loading&&elapsed>=stage.duration&&!completed){completed=true;report();latest.current.onComplete();}
   if(latest.current.playing&&!loading||move||fade<1)invalidate();
  }
  function theme(){const dark=document.documentElement.dataset.theme==='dark';body.setTheme(dark);gridMaterial.color.set(dark?'#647084':'#b9bfcc');invalidate();}
  function visibility(){lastTime=0;invalidate();}
  const stopPolicy=watchDeviceLoadingPolicy((policy:ReturnType<typeof readDeviceLoadingPolicy>)=>{recentModels.setLimits(policy);textureLoads.setLimit(policy.textureConcurrency);});
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,readDeviceLoadingPolicy().maxEntries===1?1.25:1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.setClearColor(0,0);renderer.domElement.setAttribute('aria-label','Interactive car walkthrough. Drag to orbit; click a part to highlight its name.');renderer.domElement.tabIndex=0;host.current!.appendChild(renderer.domElement);
   controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.minDistance=.08;controls.maxDistance=14;controls.maxPolarAngle=Math.PI*.88;camera.position.fromArray(stage.camera);controls.target.copy(target);controls.update();controls.addEventListener('change',invalidate);controls.addEventListener('start',()=>{move=null;latest.current.onInspect();});
   const generator=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();environment=generator.fromScene(room,.04);scene.environment=environment.texture;room.dispose();generator.dispose();scene.add(new THREE.HemisphereLight(0xffffff,0x777777,1.5));const light=new THREE.DirectionalLight(0xffffff,2.4);light.position.set(3,6,4);scene.add(light);
   observer=new ResizeObserver(()=>{if(disposed||!renderer||!host.current)return;const rect=host.current.getBoundingClientRect();renderer.setSize(rect.width,rect.height);selectionTarget?.setSize(rect.width,rect.height);selectionOutline?.setSize(rect.width,rect.height);camera.aspect=rect.width/Math.max(rect.height,1);camera.updateProjectionMatrix();invalidate();});observer.observe(host.current!);
   intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;lastTime=0;if(visible)invalidate();});intersection.observe(host.current!);themeObserver=new MutationObserver(theme);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-reduce-motion']});theme();document.addEventListener('visibilitychange',visibility);
   renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);renderer.domElement.addEventListener('pointercancel',pointerCancel);
   detachHands=attachHandCamera(host.current!,camera,controls,()=>{move=null;latest.current.onInspect();invalidate();});
   api.current={select:updateSelection,go:index=>{void go(index);},focus,invalidate,body:show=>{body.group.visible=show;invalidate();}};body.group.visible=latest.current.body;void go(latest.current.step);
  }catch{latest.current.onStatus({elapsed:0,ready:false,percent:0,error:'The 3D view needs WebGL. You can still follow every chapter below.'});}
  return()=>{disposed=true;serial++;api.current=null;detachHands?.();cancelAnimationFrame(raf);window.clearInterval(loadTimer);stopPolicy();document.removeEventListener('visibilitychange',visibility);observer?.disconnect();intersection?.disconnect();themeObserver?.disconnect();controls?.dispose();renderer?.domElement.removeEventListener('pointerdown',pointerDown);renderer?.domElement.removeEventListener('pointerup',pointerUp);renderer?.domElement.removeEventListener('pointercancel',pointerCancel);selectionOutline?.dispose();selectionOverlay?.dispose();selectionTarget?.dispose();clearModels();clearPreview();disposeGroup(flowGroup,true);disposeGroup(body.group,true);grid.geometry.dispose();gridMaterial.dispose();environment?.dispose();renderer?.dispose();renderer?.forceContextLoss();renderer?.domElement.remove();};
 },[]);
 useEffect(()=>{host.current?.querySelector('canvas')?.setAttribute('aria-label',t('Interactive car walkthrough. Drag to orbit; click a part to highlight its name.'));},[t]);
 return <div className="tour-three-host" ref={host}/>;
}
