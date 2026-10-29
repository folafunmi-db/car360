import test from 'node:test';
import assert from 'node:assert/strict';
import {handCameraConstraints,isPhoneCameraDevice} from '../lib/hand-camera-constraints.mjs';
test('hand controls prefer selfie camera and allow rear or specific cameras without audio',()=>{
 assert.deepEqual(handCameraConstraints().video.facingMode,{ideal:'user'});
 assert.deepEqual(handCameraConstraints('environment').video.facingMode,{ideal:'environment'});
 const external=handCameraConstraints('usb-camera');
 assert.deepEqual(external.video.deviceId,{exact:'usb-camera'});
 assert.equal(external.video.facingMode,undefined);
 for(const choice of ['user','environment','usb-camera'])assert.equal(handCameraConstraints(choice).audio,false);
});

test('phone facing options exclude desktop browsers and tablets',()=>{
 for(const ua of ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)','Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit Chrome Mobile Safari'])assert.equal(isPhoneCameraDevice(ua),true);
 for(const ua of ['Mozilla/5.0 (Macintosh; Intel Mac OS X) AppleWebKit Safari','Mozilla/5.0 (Windows NT 10.0) Chrome','Mozilla/5.0 (iPad; CPU OS 18_0) Safari','Mozilla/5.0 (Linux; Android 15; Tablet) Chrome Safari'])assert.equal(isPhoneCameraDevice(ua),false);
 assert.equal(handCameraConstraints('').video.deviceId,undefined);
 assert.equal(handCameraConstraints('').video.facingMode,undefined);
});
