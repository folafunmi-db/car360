import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHandGestures} from '../lib/hand-gestures.mjs';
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
