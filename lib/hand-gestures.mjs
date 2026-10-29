const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const idle=()=>({rotateX:0,rotateY:0,zoom:1,panX:0,panY:0});
/** Interpret normalized landmarks. Gesture changes always re-anchor before motion. */
export function createHandGestures(){
 let previous=null,pinches=new Set(),palmSince=null,paused=false,smoothed=idle();
 function reset(){previous=null;pinches.clear();palmSince=null;smoothed=idle();}
 return {reset,resume(){paused=false;reset();},update(hands,time){
  if(paused)return {mode:'paused',motion:idle()};
  const valid=hands.filter(h=>h.points?.length===21&&h.score>=.6&&h.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  if(!valid.length){reset();return {mode:'waiting',motion:idle()};}
  const active=[];let open=false;
  for(const hand of valid){
   const p=hand.points,scale=distance(p[5],p[17]);
   if(scale<.025)continue;
   const ratio=distance(p[4],p[8])/scale;
   const pinched=ratio<(pinches.has(hand.id)?.55:.35);
   if(pinched){pinches.add(hand.id);active.push({id:hand.id,x:1-(p[4].x+p[8].x)/2,y:(p[4].y+p[8].y)/2});}else pinches.delete(hand.id);
   if(!pinched&&[8,12,16,20].every((tip,i)=>distance(p[tip],p[0])>distance(p[[6,10,14,18][i]],p[0])*1.25))open=true;
  }
  pinches=new Set(active.map(h=>h.id));
  if(open&&!active.length){palmSince??=time;if(time-palmSince>=700){paused=true;reset();return {mode:'paused',motion:idle()};}}else palmSince=null;
  active.sort((a,b)=>a.id.localeCompare(b.id));
  if(!active.length){previous=null;smoothed=idle();return {mode:'ready',motion:idle()};}
  const key=active.map(h=>h.id).join(','),two=active.length===2;
  const pose={key,time,x:active.reduce((sum,h)=>sum+h.x,0)/active.length,y:active.reduce((sum,h)=>sum+h.y,0)/active.length,d:two?distance(active[0],active[1]):0};
  const mode=two?'zoom':'rotate';
  if(!previous||previous.key!==key||time-previous.time>250){previous=pose;smoothed=idle();return {mode,motion:idle()};}
  const dx=clamp(pose.x-previous.x,-.06,.06),dy=clamp(pose.y-previous.y,-.06,.06);
  const dead=v=>Math.abs(v)<.0015?0:v;
  const motion=two?{rotateX:0,rotateY:0,zoom:previous.d>.04&&pose.d>.04?clamp(previous.d/pose.d,.9,1.1):1,panX:dead(dx),panY:dead(dy)}:{rotateX:dead(dx),rotateY:dead(dy),zoom:1,panX:0,panY:0};
  for(const k of Object.keys(motion))smoothed[k]+=(motion[k]-smoothed[k])*.5;
  previous=pose;return {mode,motion:{...smoothed}};
 }};
}
