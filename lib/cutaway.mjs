import {DoubleSide} from 'three';
export const DEFAULT_CUTAWAY=Object.freeze({enabled:false,axis:'x',position:.5,flipped:false,guide:true});
export function normalizeCutaway(value){
 return {enabled:value?.enabled===true,axis:['x','y','z'].includes(value?.axis)?value.axis:'x',position:typeof value?.position==='number'&&Number.isFinite(value.position)?Math.max(0,Math.min(1,value.position)):.5,flipped:value?.flipped===true,guide:value?.guide!==false};
}
/** World-space plane; positive distance is the retained side, matching Three.js clipping. */
export function sectionPlane(bounds,value){
 const cut=normalizeCutaway(value),axis={x:0,y:1,z:2}[cut.axis];
 const coordinate=bounds[0][axis]+(bounds[1][axis]-bounds[0][axis])*cut.position;
 const sign=cut.flipped?-1:1,normal=[0,0,0];normal[axis]=sign;
 return {normal,constant:-coordinate*sign,coordinate};
}
export function pointSurvivesSection(point,plane,epsilon=1e-7){return point.reduce((sum,n,i)=>sum+n*plane.normal[i],plane.constant)>=-epsilon;}
const original=new WeakMap();
/** Keep original surfaces intact; only clipping and back-face visibility change. */
export function applySectionMaterial(material,plane){
 if(!original.has(material))original.set(material,{side:material.side,clippingPlanes:material.clippingPlanes,clipShadows:material.clipShadows});
 const source=original.get(material),wasClipped=!!material.userData.car360Section;
 if(plane){material.clippingPlanes=[plane];material.side=DoubleSide;material.clipShadows=true;material.userData.car360Section=true;}
 else{material.clippingPlanes=source.clippingPlanes;material.side=source.side;material.clipShadows=source.clipShadows;delete material.userData.car360Section;}
 if(wasClipped!==!!plane)material.needsUpdate=true;
}
