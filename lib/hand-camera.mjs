import {PerspectiveCamera,Spherical,Vector3} from 'three';
/** @typedef {{rotateX:number,rotateY:number,zoom:number,panX:number,panY:number}} HandMotion */
/** Spread tracking samples across display frames without dropping their total motion.
 * @param {HTMLElement} element
 * @param {PerspectiveCamera} camera
 * @param {import('three/examples/jsm/controls/OrbitControls.js').OrbitControls} controls
 * @param {()=>void} onInteract
 */
export function attachHandCamera(element,camera,controls,onInteract){
 const spherical=new Spherical(),offset=new Vector3(),right=new Vector3(),up=new Vector3();
 const pending={rotateX:0,rotateY:0,zoom:0,panX:0,panY:0};
 let frame=0,lastTime=0,benchmarkFrame=0;
 function benchmark(event){cancelAnimationFrame(benchmarkFrame);benchmarkFrame=0;if(!event.detail)return;const draw=()=>{controls.dispatchEvent({type:'change'});benchmarkFrame=requestAnimationFrame(draw);};benchmarkFrame=requestAnimationFrame(draw);}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;lastTime=0;for(const key of Object.keys(pending))pending[key]=0;}
 function animate(time){
  frame=0;
  if(!controls.enabled){stop();return;}
  const dt=lastTime?Math.min(32,Math.max(1,time-lastTime)):16.67;lastTime=time;
  const amount=1-Math.exp(-dt/55),motion={...pending};
  let remaining=0;
  for(const key of Object.keys(pending)){motion[key]=pending[key]*amount;pending[key]-=motion[key];remaining+=Math.abs(pending[key]);}
  offset.copy(camera.position).sub(controls.target);spherical.setFromVector3(offset);
  spherical.theta-=motion.rotateX*5;spherical.phi=Math.max(Math.max(.02,controls.minPolarAngle),Math.min(Math.min(Math.PI-.02,controls.maxPolarAngle),spherical.phi-motion.rotateY*4));
  spherical.radius=Math.max(controls.minDistance,Math.min(controls.maxDistance,spherical.radius*Math.exp(motion.zoom)));
  const span=2*spherical.radius*Math.tan(camera.fov*Math.PI/360);
  right.setFromMatrixColumn(camera.matrix,0).multiplyScalar(-motion.panX*span*camera.aspect);
  up.setFromMatrixColumn(camera.matrix,1).multiplyScalar(motion.panY*span);
  controls.target.add(right).add(up);camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));controls.update();
  if(remaining>.00001)frame=requestAnimationFrame(animate);else stop();
 }
 const receive=(/** @type {Event} */ event)=>{
  const m=(/** @type {CustomEvent<HandMotion>} */ (event)).detail;
  if(!m||!Object.values(m).every(Number.isFinite)||m.zoom<=0||!controls.enabled)return;
  if(Math.abs(m.rotateX)+Math.abs(m.rotateY)+Math.abs(m.panX)+Math.abs(m.panY)+Math.abs(m.zoom-1)<.00001)return;
  onInteract();
  pending.rotateX+=m.rotateX;pending.rotateY+=m.rotateY;pending.panX+=m.panX;pending.panY+=m.panY;pending.zoom+=Math.log(m.zoom);
  if(!frame)frame=requestAnimationFrame(animate);
 };
 element.addEventListener('car360-hand-benchmark',benchmark);element.addEventListener('car360-hand-motion',receive);element.addEventListener('car360-hand-stop',stop);element.addEventListener('pointerdown',stop,true);
 return ()=>{cancelAnimationFrame(benchmarkFrame);element.removeEventListener('car360-hand-benchmark',benchmark);stop();element.removeEventListener('car360-hand-motion',receive);element.removeEventListener('car360-hand-stop',stop);element.removeEventListener('pointerdown',stop,true);};
}
