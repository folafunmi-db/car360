import {Mesh} from 'three';

/** One catalog name can identify several displayed instances (e.g. four tyres).
 * @param {import('three').Group[]} roots @param {string|null} id
 */
export function walkthroughSelectionObjects(roots,id){
 return id?roots.flatMap(root=>root.children.filter(object=>object.userData.walkthroughPartId===id)):[];
}

/** Pick only displayed car parts, excluding the schematic and teaching lines.
 * @param {import('three').Raycaster} ray @param {import('three').Group[]} roots
 * @returns {string|null}
 */
export function pickWalkthroughPart(ray,roots){
 for(const hit of ray.intersectObjects(roots,true)){
  if(!(hit.object instanceof Mesh))continue;
  let object=hit.object,id=null,visible=true;
  while(object){
   if(!object.visible){visible=false;break;}
   if(typeof object.userData.walkthroughPartId==='string')id=object.userData.walkthroughPartId;
   object=object.parent;
  }
  if(visible&&id)return id;
 }
 return null;
}

/** Orbit drags, secondary pointers and right-clicks must not select a part.
 * @param {{pointerId:number,clientX:number,clientY:number}|null} start
 * @param {{pointerId:number,clientX:number,clientY:number,button:number,isPrimary:boolean}} end
 */
export function isWalkthroughClick(start,end){
 return Boolean(start&&end.isPrimary&&end.button===0&&start.pointerId===end.pointerId&&Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)<=5);
}
