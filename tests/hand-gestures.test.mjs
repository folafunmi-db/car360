import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHandGestures,createAutomaticHandGestures} from '../lib/hand-gestures.mjs';
function hand(x=.4,y=.4,id='Left',pinch=true){
 const points=Array.from({length:21},()=>({x,y}));
 points[0]={x,y:y+.2};points[5]={x:x-.1,y:y+.1};points[17]={x:x+.1,y:y+.1};
 points[4]={x:x-.01,y};points[8]={x:x+(pinch?.01:.14),y};
 return {id,score:.99,points};
}
test('one pinch rotates only after anchoring, bounded and smoothed',()=>{
 const g=createHandGestures();
 assert.equal(g.update([hand()],0).motion.rotateX,0);
 const next=g.update([hand(.44,.42)],70);
 assert.equal(next.mode,'rotate');assert.ok(next.motion.rotateX<0);assert.ok(next.motion.rotateY>0);
 assert.equal(next.motion.zoom,1);assert.equal(next.motion.panX,0);
 assert.ok(Math.abs(g.update([hand(.9)],140).motion.rotateX)<=.06);
});
test('two pinches zoom and pan with stable handedness despite result reordering',()=>{
 const g=createHandGestures();g.update([hand(.3,.4,'Left'),hand(.7,.4,'Right')],0);
 const next=g.update([hand(.8,.42,'Right'),hand(.2,.42,'Left')],70);
 assert.equal(next.mode,'zoom');assert.ok(next.motion.zoom<1);assert.ok(next.motion.panY>0);assert.equal(next.motion.rotateX,0);
});
test('lost hands, changed gestures, stale frames and low confidence re-anchor without jumping',()=>{
 const g=createHandGestures();g.update([hand()],0);g.update([hand(.45)],70);
 assert.equal(g.update([],140).mode,'waiting');assert.equal(g.update([hand(.9)],210).motion.rotateX,0);
 assert.equal(g.update([hand(.5)],1000).motion.rotateX,0);
 assert.equal(g.update([hand(.5),hand(.8,.4,'Right')],1070).motion.zoom,1);
 assert.equal(g.update([{...hand(),score:.4}],1140).mode,'waiting');
 const invalid=hand();invalid.points[4].x=NaN;assert.equal(g.update([invalid],1210).mode,'waiting');
});
test('pinch hysteresis prevents a noisy hand from repeatedly switching modes',()=>{
 const g=createHandGestures(),h=hand();g.update([h],0);
 h.points[8].x=h.points[4].x+.09;assert.equal(g.update([h],70).mode,'rotate');
 h.points[8].x=h.points[4].x+.13;assert.equal(g.update([h],140).mode,'ready');
});
test('held open palm pauses until explicitly resumed',()=>{
 const g=createHandGestures(),h=hand(.4,.4,'Left',false);
 for(const [tip,joint] of [[8,6],[12,10],[16,14],[20,18]]){h.points[tip]={x:.4,y:.1};h.points[joint]={x:.4,y:.35};}
 assert.equal(g.update([h],0).mode,'ready');assert.equal(g.update([h],701).mode,'paused');
 assert.equal(g.update([hand()],800).mode,'paused');g.resume();assert.equal(g.update([hand()],900).motion.rotateX,0);
});
test('explosion gesture spreads and reassembles without zooming or rotating',()=>{
 const g=createHandGestures(),pair=(a,b)=>[hand(a,.4,'Left'),hand(b,.4,'Right')];
 assert.equal(g.update(pair(.3,.7),0,'explode').motion.zoom,1);
 const out=g.update(pair(.28,.72),50,'explode');assert.equal(out.mode,'explode');assert.ok(out.explosion>0);assert.equal(out.motion.zoom,1);assert.equal(out.motion.rotateX,0);
 assert.ok(g.update(pair(.3,.7),100,'explode').explosion<0);
 assert.equal(g.update([hand()],150,'explode').explosion??0,0);
 assert.equal(g.update(pair(.1,.9),500,'explode').explosion,undefined,'tracking gaps re-anchor');
});
test('selection requires releasing then pinching and emits one selection per pinch',()=>{
 const g=createHandGestures();
 const first=g.update([hand()],0,'select');assert.equal(first.select,false,'entering mode while pinched does not select');
 g.update([hand(.4,.4,'Left',false)],50,'select');
 const selected=g.update([hand()],100,'select');assert.equal(selected.select,true);assert.equal(selected.motion.rotateX,0);assert.ok(selected.cursor.x>=0&&selected.cursor.x<=1);
 assert.equal(g.update([hand()],150,'select').select,false,'holding does not repeat');
 g.update([],200,'select');assert.equal(g.update([hand()],250,'select').select,false,'tracking recovery cannot select accidentally');
 g.update([hand(.4,.4,'Left',false)],300,'select');assert.equal(g.update([hand()],350,'select').select,true);
 assert.equal(g.update([hand()],400,'camera').motion.rotateX,0,'switching modes re-anchors');
});

function openPalm(x,id){const h=hand(x,.4,id,false);for(const [tip,joint] of [[8,6],[12,10],[16,14],[20,18]]){h.points[tip]={x,y:.1};h.points[joint]={x,y:.35};}return h;}
function pointing(x=.4,id='Left'){const h=hand(x,.4,id,false);h.points[4]={x:x+.2,y:.45};h.points[8]={x,y:.1};h.points[6]={x,y:.35};for(const [tip,joint] of [[12,10],[16,14],[20,18]]){h.points[tip]={x,y:.5};h.points[joint]={x,y:.35};}return h;}
test('automatic gestures distinguish camera pinches from two pointing index fingers',()=>{
 const g=createAutomaticHandGestures();g.update([hand()],0);assert.equal(g.update([hand(.44)],50).mode,'rotate');
 g.update([hand(.3,.4,'Left'),hand(.7,.4,'Right')],100);assert.equal(g.update([hand(.28,.4,'Left'),hand(.72,.4,'Right')],150).mode,'zoom');
 const pair=(a,b)=>[pointing(a,'Left'),pointing(b,'Right')];
 assert.equal(g.update(pair(.44,.56),200).mode,'detecting');assert.equal(g.update(pair(.44,.56),300).explosion,undefined);
 assert.equal(g.update(pair(.44,.56),351).mode,'explode');
 const spread=g.update(pair(.4,.6),400);assert.ok(spread.explosion>0);assert.equal(spread.motion.zoom,1);
 assert.ok(g.update(pair(.44,.56),450).explosion<0);
 assert.equal(g.update([hand()],500).motion.rotateX,0,'return to camera re-anchors');
});
test('pointing selects after steady dwell only once and resets on movement or lost tracking',()=>{
 const g=createAutomaticHandGestures();assert.equal(g.update([pointing()],0).select,false);
 for(let t=100;t<800;t+=100)assert.equal(g.update([pointing()],t).select,false);
 assert.equal(g.update([pointing()],800).select,true);assert.equal(g.update([pointing()],900).select,false);
 assert.equal(g.update([pointing(.5)],1000).select,false);
 g.update([],1050);assert.equal(g.update([pointing(.5)],1100).select,false);
 assert.equal(g.update([pointing(.5)],2100).select,false,'stale detection cannot complete a dwell');
 const low={...pointing(),score:.3};assert.equal(g.update([low],2200).mode,'waiting');
});

test('two pointing index fingers cannot pause and tracking gaps cannot jump explosion',()=>{
 const g=createAutomaticHandGestures(),pair=(a,b)=>[pointing(a,'Left'),pointing(b,'Right')];
 g.update(pair(.44,.56),0);g.update(pair(.44,.56),160);
 for(let t=200;t<=1000;t+=100)assert.equal(g.update(pair(.3,.7),t).mode,'explode');
 assert.equal(g.update(pair(.1,.9),1500).mode,'detecting');
 assert.equal(g.update(pair(.1,.9),1660).explosion,0);
 g.update([openPalm(.3,'Left')],1700);assert.equal(g.update([openPalm(.3,'Left')],2401).mode,'paused');
});

test('two pointers work from any spacing and palms do not trigger explosion',()=>{
 const g=createAutomaticHandGestures(),pair=(a,b)=>[pointing(a,'Left'),pointing(b,'Right')];
 assert.equal(g.update(pair(.2,.8),0).mode,'detecting');assert.equal(g.update(pair(.2,.8),160).explosion,0);
 assert.ok(g.update(pair(.15,.85),210).explosion>0);assert.ok(g.update(pair(.2,.8),260).explosion<0);
 g.update([],300);assert.equal(g.update(pair(.1,.9),350).explosion,undefined,'tracking recovery re-anchors');
 const palms=[openPalm(.3,'Left'),openPalm(.7,'Right')];assert.equal(g.update(palms,400).explosion,undefined);
});

function fist(){const h=hand(.4,.4,'Left',false);for(const [tip,joint] of [[8,6],[12,10],[16,14],[20,18]]){h.points[tip]={x:.4,y:.52};h.points[joint]={x:.4,y:.35};}return h;}
for(const create of [createHandGestures,createAutomaticHandGestures])test(`${create.name}: held fist resumes paused controls without camera motion`,()=>{
 const g=create();g.pause();
 assert.equal(g.update([fist()],0).mode,'paused');
 for(let t=125;t<=625;t+=125)assert.equal(g.update([fist()],t).mode,'paused');
 const resumed=g.update([fist()],750);assert.equal(resumed.mode,'resumed');assert.equal(resumed.motion.rotateX,0);assert.equal(resumed.motion.zoom,1);
 assert.equal(g.update([hand()],800).motion.rotateX,0,'first camera input re-anchors');
 g.pause();g.update([fist()],1000);assert.equal(g.update([fist()],1800).mode,'paused','missing frames reset the hold');
 g.update([],1900);g.update([fist()],2000);assert.equal(g.update([{...fist(),score:.2}],2100).mode,'paused');
 g.update([fist()],2200);assert.equal(g.update([fist()],2400).mode,'paused');
 g.resume();assert.notEqual(g.update([hand()],2500).mode,'paused');
});
