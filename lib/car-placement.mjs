import {Group,Matrix4,Quaternion,Vector3} from 'three';

// Schematic coordinates: +X front, +Y up, +Z the displayed outer wheel side.
// Source axes were reviewed against the converted models, not inferred from
// bounding-box length at runtime. These are generic installations, not OEM poses.
const upright={forward:'+x',up:'+y'};
const profiles={
 longitudinal:upright,
 reversed:{forward:'-x',up:'+y'},
 wheelX:{forward:'-z',up:'+y'}, // source +X wheel face -> outer +Z
 wheelY:{forward:'+x',up:'-z'}, // source +Y wheel face -> outer +Z
 hub:{forward:'+x',up:'+z'}, // source -Y wheel studs -> outer +Z
 frontPulley:{forward:'+y',up:'-x'}, // source +Y shaft -> front +X
 crossShaft:{forward:'-z',up:'+y'},
 uprightShaft:{forward:'-y',up:'+x'},
 uprightZ:{forward:'+x',up:'+z'},
 engineLength:{forward:'+z',up:'+y'},
 oilPan:{forward:'+z',up:'-y'}, // source sump points +Y; installed sump points down
 sidePanel:{forward:'-z',up:'+y'}, // source +X exterior -> outer +Z
 flatSidePanel:{forward:'+z',up:'+x'}, // source +Y exterior -> outer +Z
 sparkPlug:{forward:'+y',up:'-x'}, // source +X firing end -> down -Y
 steering:{forward:'-y',up:'+z',tilt:-20}, // rim faces rearward and slightly up
 windscreen:{forward:'+y',up:'-x',tilt:63}, // outward normal faces forward/up
};
const assignments={
 longitudinal:['headlight'], // retain the upright, forward-facing Part detail frame
 reversed:['engine','v12','rear-bumper','tail-light','side-mirror'],
 wheelX:['brakes','wheel-rim','brake-caliper','axle-shaft','outer-tie-rod','lower-control-arm','control-arm-link'],
 wheelY:['brake-rotor','ball-bearing','inner-tie-rod','steering-rack-boot'],
 hub:['wheel-hub'],
 frontPulley:['alternator','flywheel','clutch-plate','cam-sprocket','crank-sprocket','intermediate-sprocket','idler-pulley','belt-tensioner','fan-shroud','serpentine-belt','timing-belt','timing-chain','water-pump','power-steering-pump','brake-booster','oil-seal'],
 uprightShaft:['shock-absorber','fuel-pump'],uprightZ:['adjustable-end-link'],
 engineLength:['head-gasket'],oilPan:['oil-pan'],
 sidePanel:['front-door','rear-door','side-skirt'],
 flatSidePanel:['front-fender','rear-fender','brake-pad'],
 sparkPlug:['spark-plug'],steering:['steering-wheel'],windscreen:['windscreen','wiper-blade'],
};
export const carOrientationProfiles=Object.fromEntries(Object.entries(assignments).flatMap(([profile,ids])=>ids.map(id=>[id,profiles[profile]])));
const axis=name=>{const vector=new Vector3();vector.setComponent({x:0,y:1,z:2}[name[1]],name[0]==='-'?-1:1);return vector;};
export function installedRotation(assetId){
 const profile=carOrientationProfiles[assetId]??upright;
 const forward=axis(profile.forward),up=axis(profile.up),outward=new Vector3().crossVectors(forward,up);
 const sourceBasis=new Matrix4().makeBasis(forward,up,outward);
 const rotation=new Quaternion().setFromRotationMatrix(sourceBasis).invert();
 if(profile.tilt)rotation.premultiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),profile.tilt*Math.PI/180));
 return rotation;
}
/** Wrap the instance only: never rotate cached meshes, materials or part pivots. */
export function createCarPlacement(assetId,center){
 const group=new Group();group.name='installed-model-frame';
 const rotation=installedRotation(assetId);
 return {group,setEnabled(enabled){
  group.quaternion.copy(enabled?rotation:new Quaternion());
  group.position.copy(center).sub(center.clone().applyQuaternion(group.quaternion));
  group.updateMatrixWorld(true);
 }};
}
