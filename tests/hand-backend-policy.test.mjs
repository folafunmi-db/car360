import test from 'node:test';import assert from 'node:assert/strict';
import {chooseHandBackend} from '../lib/hand-backend-policy.mjs';
const trial=(latency=20,frame=16.7,hands=2)=>({inference:Array(30).fill(latency-2),roundTrip:Array(30).fill(latency),frames:Array(50).fill(frame),hands:Array(30).fill(hands)});
test('GPU needs meaningful latency gains without hurting display cadence or hand detection',()=>{
 assert.equal(chooseHandBackend(trial(),trial(10)),'GPU');
 assert.equal(chooseHandBackend(trial(),trial(19)),'CPU');
 assert.equal(chooseHandBackend(trial(),trial(10,30)),'CPU');
 assert.equal(chooseHandBackend(trial(),trial(10,16.7,1)),'CPU');
 assert.equal(chooseHandBackend(trial(20,30),trial(20,16.7)),'GPU');
});
test('unavailable, short or invalid GPU trials retain CPU',()=>{
 assert.equal(chooseHandBackend(trial(),null),'CPU');
 assert.equal(chooseHandBackend(trial(),{...trial(),inference:[]}),'CPU');
 assert.equal(chooseHandBackend(trial(),{...trial(),frames:[]}),'CPU');
 assert.equal(chooseHandBackend(trial(),trial(Infinity)),'CPU');
});
