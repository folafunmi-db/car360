import test from 'node:test';
import assert from 'node:assert/strict';
import {handCameraConstraints} from '../lib/hand-camera-constraints.mjs';
test('hand controls prefer selfie camera and allow rear or specific cameras without audio',()=>{
 assert.deepEqual(handCameraConstraints().video.facingMode,{ideal:'user'});
 assert.deepEqual(handCameraConstraints('environment').video.facingMode,{ideal:'environment'});
 const external=handCameraConstraints('usb-camera');
 assert.deepEqual(external.video.deviceId,{exact:'usb-camera'});
 assert.equal(external.video.facingMode,undefined);
 for(const choice of ['user','environment','usb-camera'])assert.equal(handCameraConstraints(choice).audio,false);
});
