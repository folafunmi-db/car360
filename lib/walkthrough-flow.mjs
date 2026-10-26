import {Box3,Mesh,Raycaster,Vector3} from 'three';

/** Anchor to an actual displayed surface, including installed rotations/scale.
 * @param {import('three').Object3D} object @param {Vector3} toward
 */
export function componentSurfaceAnchor(object,toward){
 object.updateWorldMatrix(true,true);
 const bounds=new Box3().setFromObject(object),center=bounds.getCenter(new Vector3());
 if(bounds.isEmpty())return null;
 const direction=toward.clone().sub(center);
 if(direction.lengthSq()<1e-12)direction.set(1,0,0);
 direction.normalize();
 const reach=Math.max(bounds.getSize(new Vector3()).length()*2,.01);
 const ray=new Raycaster(center.clone().addScaledVector(direction,reach),direction.clone().negate(),0,reach*2);
 const hit=ray.intersectObject(object,true).find(hit=>hit.object instanceof Mesh);
 if(hit)return hit.point.clone();
 // A ray aimed at a wheel or ring centre can pass through a hole. In that case
 // attach to the closest sampled surface vertex, never an empty bounding-box face.
 const desired=ray.ray.intersectBox(bounds,new Vector3())??center;
 let closest=null,distance=Infinity;
 object.traverse(child=>{
  if(!(child instanceof Mesh))return;
  const positions=child.geometry.getAttribute('position');if(!positions)return;
  const stride=Math.max(1,Math.ceil(positions.count/256));
  for(let i=0;i<positions.count;i+=stride){
   const point=new Vector3().fromBufferAttribute(positions,i).applyMatrix4(child.matrixWorld);
   const candidate=point.distanceToSquared(desired);
   if(candidate<distance){distance=candidate;closest=point;}
  }
 });
 return closest;
}

/** A narrative handoff to the first upcoming part, rather than a physical hose
 * or wiring diagram. No free-floating path when either model is unavailable.
 * @param {import('three').Group} active @param {import('three').Group} upcoming
 * @param {Vector3} [view]
 * @returns {Vector3[]}
 */
export function walkthroughConnection(active,upcoming,view){
 const destination=upcoming.children[0];if(!destination||!active.children.length)return [];
 active.updateWorldMatrix(true,true);upcoming.updateWorldMatrix(true,true);
 const endCenter=new Box3().setFromObject(destination).getCenter(new Vector3());
 const source=active.children.reduce((best,candidate)=>{
  const distance=object=>new Box3().setFromObject(object).getCenter(new Vector3()).distanceToSquared(endCenter);
  return distance(candidate)<distance(best)?candidate:best;
 });
 const startCenter=new Box3().setFromObject(source).getCenter(new Vector3());
 const midpoint=startCenter.clone().lerp(endCenter,.5);
 const extent=Math.max(new Box3().setFromObject(source).getSize(new Vector3()).length(),new Box3().setFromObject(destination).getSize(new Vector3()).length());
 const clearance=Math.max(.04,Math.min(.2,Math.max(startCenter.distanceTo(endCenter)*.25,extent*.8)));
 const facing=view?.clone().sub(midpoint).normalize();
 // Bow slightly to the camera's side as well as toward it: a depth-only curve
 // projects behind the source component and hides the handoff.
 const side=facing?new Vector3().crossVectors(facing,new Vector3(0,1,0)).normalize():null;
 const bend=facing&&side?facing.multiplyScalar(clearance).addScaledVector(side,clearance*.7):null;
 const waypoint=bend?midpoint.clone().add(bend):null;
 const start=componentSurfaceAnchor(source,waypoint??endCenter),end=componentSurfaceAnchor(destination,waypoint??startCenter);
 if(!start||!end||start.distanceToSquared(end)<1e-10)return [];
 const lift=Math.min(.12,start.distanceTo(end)*.12);
 const offset=bend??new Vector3(0,lift,0);
 return [start,start.clone().lerp(end,1/3).add(offset),start.clone().lerp(end,2/3).add(offset),end];
}
