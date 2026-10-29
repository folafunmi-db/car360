const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const idle=()=>({rotateX:0,rotateY:0,zoom:1,panX:0,panY:0});
function createResumeHold(){
 let since=null,last=0,id=null;
 return {reset(){since=null;last=0;id=null;},update(hands,time){
  const hand=hands.length===1?hands[0]:null,p=hand?.points;
  const fist=p?.length===21&&hand.score>=.6&&p.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y))&&distance(p[5],p[17])>=.025&&[[8,6],[12,10],[16,14],[20,18]].every(([tip,joint])=>distance(p[tip],p[0])<distance(p[joint],p[0])*.9);
  if(!fist){this.reset();return false;}
  if(since===null||id!==hand.id||time-last>250){since=time;id=hand.id;}
  last=time;return time-since>=700;
 }};
}
/** Interpret normalized landmarks. Gesture changes always re-anchor before motion. */
export function createHandGestures(){
 const resumeHold=createResumeHold();
 let previous=null,pinches=new Set(),palmSince=null,paused=false,smoothed=idle(),interaction='camera',selectPinched=true;
 function reset(){previous=null;pinches.clear();palmSince=null;smoothed=idle();selectPinched=true;resumeHold.reset();}
 return {reset,pause(){reset();paused=true;},resume(){paused=false;reset();},update(hands,time,action='camera'){
  if(action!==interaction){reset();interaction=action;}
  if(paused){if(resumeHold.update(hands,time)){paused=false;reset();return {mode:'resumed',motion:idle()};}return {mode:'paused',motion:idle()};}
  const valid=hands.filter(h=>h.points?.length===21&&h.score>=.6&&h.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  if(!valid.length){reset();return {mode:'waiting',motion:idle()};}
  if(action==='select'){
   const hand=valid.slice().sort((a,b)=>a.id.localeCompare(b.id))[0],p=hand.points,scale=distance(p[5],p[17]);
   if(scale<.025){reset();return {mode:'waiting',motion:idle()};}
   const pinched=distance(p[4],p[8])/scale<(selectPinched?.55:.35),select=pinched&&!selectPinched;
   selectPinched=pinched;
   return {mode:'select',motion:idle(),cursor:{x:clamp(1-p[8].x,0,1),y:clamp(p[8].y,0,1)},select};
  }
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
  const mode=action==='explode'?'explode':two?'zoom':'rotate';
  if(!previous||previous.key!==key||time-previous.time>250){previous=pose;smoothed=idle();return {mode,motion:idle()};}
  if(action==='explode'){const delta=two&&previous.d>.04?clamp((pose.d-previous.d)*2,-.08,.08):0;previous=pose;return {mode,motion:idle(),explosion:delta};}
  const dx=clamp(pose.x-previous.x,-.06,.06),dy=clamp(pose.y-previous.y,-.06,.06);
  const dead=v=>Math.abs(v)<.0015?0:v;
  const motion=two?{rotateX:0,rotateY:0,zoom:previous.d>.04&&pose.d>.04?clamp(previous.d/pose.d,.9,1.1):1,panX:dead(dx),panY:dead(dy)}:{rotateX:dead(dx),rotateY:dead(dy),zoom:1,panX:0,panY:0};
  for(const k of Object.keys(motion))smoothed[k]+=(motion[k]-smoothed[k])*.5;
  previous=pose;return {mode,motion:{...smoothed}};
 }};
}

/** Infer distinct poses, keeping camera gestures and assembly actions mutually exclusive. */
export function createAutomaticHandGestures(){
 const camera=createHandGestures();let mode='camera',candidateSince=null,point=null,frozen=false,spread=null;
 function reset(){camera.reset();mode='camera';candidateSince=null;point=null;spread=null;}
 return {reset,pause(){reset();frozen=true;camera.pause();},resume(){reset();frozen=false;camera.resume();},update(hands,time){
  if(frozen){const result=camera.update(hands,time);if(result.mode==='resumed'){frozen=false;reset();}return result;}
  const valid=hands.filter(h=>h.points?.length===21&&h.score>=.6&&h.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
  const pose=hand=>{const p=hand.points,scale=distance(p[5],p[17]);return {p,scale,index:distance(p[4],p[8])/scale,middle:distance(p[4],p[12])/scale};};
  const isPointing=hand=>{const {p,scale,index,middle}=pose(hand);return scale>=.025&&index>.65&&middle>.5&&distance(p[8],p[0])>distance(p[6],p[0])*1.3&&[[12,10],[16,14],[20,18]].every(([tip,joint])=>distance(p[tip],p[0])<distance(p[joint],p[0])*1.15);};
  const twoPointers=valid.length===2&&valid.every(isPointing);
  const aiming=valid.length===1&&isPointing(valid[0]);
  if(twoPointers){
   point=null;
   const centers=valid.map(h=>({id:h.id,x:h.points[8].x,y:h.points[8].y})).sort((a,b)=>a.id.localeCompare(b.id));
   const key=centers.map(h=>h.id).join(','),d=distance(centers[0],centers[1]);
   if(spread&&(spread.key!==key||time-spread.time>250)){spread=null;candidateSince=null;camera.reset();mode='camera';}
   candidateSince??=time;
   if(time-candidateSince<150){spread={key,d,time};camera.reset();mode='detecting';return {mode:'detecting',motion:idle()};}
   if(mode!=='explode'){camera.reset();mode='explode';spread={key,d,time};return {mode:'explode',motion:idle(),explosion:0};}
   const explosion=clamp((d-spread.d)*2,-.08,.08);spread={key,d,time};
   return {mode:'explode',motion:idle(),explosion};
  }
  candidateSince=null;spread=null;
  if(aiming){
   if(mode!=='select'){camera.reset();point=null;mode='select';}
   const h=valid[0],cursor={x:clamp(1-h.points[8].x,0,1),y:clamp(h.points[8].y,0,1)};
   if(!point||point.id!==h.id||time-point.last>250||distance(point,cursor)>.035)point={...cursor,id:h.id,since:time,last:time,selected:false};
   point.last=time;const progress=clamp((time-point.since)/800,0,1),select=progress===1&&!point.selected;
   if(select)point.selected=true;
   return {mode:'select',motion:idle(),cursor,select,progress};
  }
  point=null;if(mode!=='camera'){camera.reset();mode='camera';}
  const result=camera.update(valid,time);if(result.mode==='paused')frozen=true;return result;
 }};
}
