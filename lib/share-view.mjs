import {normalizeCutaway} from './cutaway.mjs';
const vector=v=>Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<10000);
export function parseView(hash,ids){
 try{
  if(hash.length>6000)return null;
  const raw=JSON.parse(decodeURIComponent(hash.replace(/^#view=/,'')));
  if(raw.v!==1||!ids.includes(raw.asset))return null;
  const view={v:1,asset:raw.asset,explosion:Math.max(0,Math.min(1,Number(raw.explosion)||0)),selected:typeof raw.selected==='string'?raw.selected.slice(0,200):null,group:typeof raw.group==='string'?raw.group.slice(0,500):null,car:raw.car===true,isolate:raw.isolate===true,context:raw.context===true};
  if(vector(raw.camera?.position)&&vector(raw.camera?.target)&&Math.hypot(...raw.camera.position.map((n,i)=>n-raw.camera.target[i]))>.00001)view.camera={position:raw.camera.position,target:raw.camera.target};
  if(raw.cutaway&&typeof raw.cutaway==='object')view.cutaway=normalizeCutaway(raw.cutaway);
  return view;
 }catch{return null;}
}
export function encodeView(view){return '#view='+encodeURIComponent(JSON.stringify({...view,v:1}));}
