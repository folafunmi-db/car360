import {Vector3} from 'three';
import {installedRotation} from './car-placement.mjs';
const clamp=value=>Math.min(2,Math.max(.6,value));
/** Measure the assembled model after its installation rotation, never exploded bounds. */
export function installedDimensions(assetId,bounds){
 const rotation=installedRotation(assetId),min=new Vector3(Infinity,Infinity,Infinity),max=new Vector3(-Infinity,-Infinity,-Infinity);
 for(const x of [bounds[0][0],bounds[1][0]])for(const y of [bounds[0][1],bounds[1][1]])for(const z of [bounds[0][2],bounds[1][2]]){
  const point=new Vector3(x,y,z).applyQuaternion(rotation);min.min(point);max.max(point);
 }
 return max.sub(min);
}
/** Generic-car proportions derived from a relevant, named installation feature.
 * Small accessories never determine the size of an entire car. Source models
 * retain their scale; only the illustrative car changes. */
export function carContextFit(assetId,bounds){
 let length=1,width=1,height=1,wheel=1,cabin=1;
 const dimensions=bounds?installedDimensions(assetId,bounds):null;
 if(dimensions&&[dimensions.x,dimensions.y,dimensions.z].every(v=>Number.isFinite(v)&&v>0)){
  const d=dimensions;
  const wheelReference={tire:.70,'wheel-rim':.504,brakes:.35,'brake-rotor':.35,'wheel-hub':.21,'ball-bearing':.04};
  // A brake assembly includes the caliper above the rotor, so its full height
  // is compared with an assembly envelope rather than just the disc diameter.
  if(Object.hasOwn(wheelReference,assetId))length=width=height=wheel=clamp(Math.max(d.x,d.y)/wheelReference[assetId]);
  else if(['front-door','rear-door'].includes(assetId)){length=clamp(d.x/1.12);height=clamp(d.y/.96);}
  else if(['roof-panel','headlining'].includes(assetId)){cabin=clamp(d.x/1.23);width=clamp(d.z/1.52);}
  else if(['bonnet','boot-lid'].includes(assetId)){length=clamp(d.x/(assetId==='bonnet'?1.21:.9));width=clamp(d.z/1.64);}
  else if(['front-bumper','rear-bumper','grille','spoiler'].includes(assetId))width=clamp(d.z/(assetId==='grille'?.95:1.78));
  else if(['front-fender','rear-fender'].includes(assetId)){length=clamp(d.x/1.24);height=clamp(d.y/.78);}
  else if(assetId==='windscreen')width=clamp(d.z/1.6);
  else if(assetId==='car-frame'){length=clamp(d.x/4.5);width=clamp(d.z/1.82);}
  else if(['engine','v8','v12'].includes(assetId)){
   length=Math.max(1,clamp(d.x/1.12));width=Math.max(1,clamp(d.z/1.40));height=Math.max(1,clamp(d.y/.78));
  }
  else if(['suspension','front-coilover','rear-coilover'].includes(assetId))height=clamp(d.y/.72);
 }
 const extraCabin=1.23*(cabin-1),cabinCenter=-.265;
 const mapX=x=>(x<-.88?x-extraCabin/2:x>.35?x+extraCabin/2:cabinCenter+(x-cabinCenter)*cabin)*length;
 // Preserve circular wheels and ground clearance while changing cabin height.
 const mapY=y=>y<=.42?y*wheel:.42*wheel+(y-.42)*height;
 const point=([x,y,z])=>[mapX(x),mapY(y),z*width];
 return {length,width,height,wheel,cabin,point,wheelRadius:.35*wheel,rimRadius:.252*wheel};
}
