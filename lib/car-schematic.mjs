import * as THREE from 'three';

import {carContextFit} from './car-context-fit.mjs';
import { carLocations } from './car-locations.mjs';

/** @param {string} assetId @param {THREE.Vector3} assemblyCenter @param {number[][]} [assemblyBounds] */
export function createCarSchematic(assetId, assemblyCenter, assemblyBounds) {
 const location = carLocations[/** @type {keyof typeof carLocations} */(assetId)];
 if (!location) throw new Error(`No schematic location for ${assetId}`);
 const fit=carContextFit(assetId,assemblyBounds);
 const group = new THREE.Group(); group.name = 'illustrative-car-context'; group.userData.schematic = true;
 const lineMaterial = new THREE.LineBasicMaterial({ color: 0x697e94, transparent: true, opacity: .28, depthWrite: false });
 const fineMaterial = new THREE.LineBasicMaterial({ color: 0x697e94, transparent: true, opacity: .15, depthWrite: false });
 const shellMaterial = new THREE.MeshBasicMaterial({ color: 0x8a9fb5, transparent: true, opacity: .035, side: THREE.DoubleSide, depthWrite: false });
 const glassMaterial = new THREE.MeshBasicMaterial({ color: 0x8a9fb5, transparent: true, opacity: .045, side: THREE.DoubleSide, depthWrite: false });
 const accentMaterial = new THREE.LineBasicMaterial({ color: 0xf46632, transparent: true, opacity: .52, depthWrite: false });
 /** @param {number[][]} points @param {THREE.LineBasicMaterial} [material] @param {boolean} [fitted] */
 const line = (points, material = lineMaterial, fitted = false) => {
  const object = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...(fitted?p:fit.point(p))))), material);
  object.renderOrder = -1; group.add(object); return object;
 };
 /** @param {number[][]} points @param {THREE.MeshBasicMaterial} [material] */
 const panel = (points, material = shellMaterial) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.map(fit.point).flat(), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = new THREE.Mesh(geometry, material); mesh.renderOrder = -2; group.add(mesh);
 };
 // Hood, roof and trunk cross-sections: x, top height, roof half-width, body half-width.
 const sections = [
  [-2.25,.70,.74,.79],[-1.90,.94,.82,.88],[-1.48,.97,.82,.90],
  [-.88,1.46,.76,.91],[.35,1.46,.76,.91],[1.04,1.11,.82,.91],
  [1.90,1.04,.81,.88],[2.25,.69,.74,.79],
 ];
 const beltHeight = .80;
 const roof = (/** @type {number[]} */ s, /** @type {number} */ side) => [s[0], s[1], s[2] * side];
 const belt = (/** @type {number[]} */ s, /** @type {number} */ side) => [s[0], Math.min(beltHeight,s[1]), s[3] * side];
 for (const side of [-1,1]) {
  line(sections.map(s=>roof(s,side)));
  line(sections.map(s=>belt(s,side)));
  for(let i=0;i<sections.length-1;i++) {
   panel([roof(sections[i],side),roof(sections[i+1],side),belt(sections[i+1],side),belt(sections[i],side)],i>=2&&i<=4?glassMaterial:shellMaterial);
  }
  // Sill contours have wheel-arch cutouts, keeping the wheel location easy to read.
  const sill = [fit.point([2.25,.42,side*.79])];
  for(let i=0;i<=24;i++){const a=i/24*Math.PI,c=fit.point([1.35,.36,side*.91]);sill.push([c[0]+.42*fit.wheel*Math.cos(a),c[1]+.42*fit.wheel*Math.sin(a),c[2]]);}

  for(let i=0;i<=24;i++){const a=i/24*Math.PI,c=fit.point([-1.35,.36,side*.91]);sill.push([c[0]+.42*fit.wheel*Math.cos(a),c[1]+.42*fit.wheel*Math.sin(a),c[2]]);}
  sill.push(fit.point([-2.25,.42,side*.79]));line(sill,lineMaterial,true);
  line([[2.25,.42,side*.79],[2.25,.69,side*.79]]);
  line([[-2.25,.42,side*.79],[-2.25,.70,side*.79]]);
  // Window sill, B pillar and door seams; simplified, with no brand-specific bodywork.
  line([[-1.29,.99,side*.80],[-.81,1.36,side*.77],[.28,1.36,side*.77],[.88,1.00,side*.81],[-1.29,.99,side*.80]],fineMaterial);
  line([[-.23,.99,side*.82],[-.23,1.36,side*.77]],fineMaterial);
  line([[-.23,.99,side*.82],[-.23,.45,side*.91]],fineMaterial);
  line([[.87,1.00,side*.81],[.89,.81,side*.91],[.88,.45,side*.91]],fineMaterial);
  line([[-1.30,.97,side*.82],[-1.02,.81,side*.91]],fineMaterial);
  for(const x of [-.55,.55])line([[x,.86,side*.918],[x+.17,.86,side*.918]],fineMaterial);
 }
 for(let i=0;i<sections.length-1;i++)panel([roof(sections[i],-1),roof(sections[i+1],-1),roof(sections[i+1],1),roof(sections[i],1)],i===2||i===4?glassMaterial:shellMaterial);
 for(const index of [0,2,3,4,5,7])line([roof(sections[index],-1),roof(sections[index],1)],index===0||index===7?lineMaterial:fineMaterial);
 for(const x of [-2.25,2.25])line([[x,.43,-.76],[x,.43,.76]],fineMaterial);
 // Four schematic wheels. The actual loaded brake/strut remains separate selectable geometry.
 for(const x of [-1.35,1.35])for(const side of [-1,1]) {
  for(const z of [side*.78,side*.98]) {
   const c=fit.point([x,.36,z]);
   line(Array.from({length:49},(_,i)=>[c[0]+Math.cos(i/48*Math.PI*2)*fit.wheelRadius,c[1]+Math.sin(i/48*Math.PI*2)*fit.wheelRadius,c[2]]),lineMaterial,true);
  }
  const c=fit.point([x,.36,side*.985]);
  line(Array.from({length:49},(_,i)=>[c[0]+Math.cos(i/48*Math.PI*2)*fit.rimRadius,c[1]+Math.sin(i/48*Math.PI*2)*fit.rimRadius,c[2]]),fineMaterial,true);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;line([c,[c[0]+Math.cos(a)*fit.rimRadius,c[1]+Math.sin(a)*fit.rimRadius,c[2]]],fineMaterial,true);}
 }
 line([[-1.35,.36,-.78],[-1.35,.36,.78]],fineMaterial);
 line([[1.35,.36,-.78],[1.35,.36,.78]],fineMaterial);
 // Small fixed locator rings mark the teaching anchor even while geometry is moved/exploded.
 const anchor=new THREE.Vector3(...fit.point(location.point));
 for(const radius of [.12,.17]){
  const ring=Array.from({length:65},(_,i)=>[anchor.x+Math.cos(i/64*Math.PI*2)*radius,anchor.y,anchor.z+Math.sin(i/64*Math.PI*2)*radius]);
  line(ring,accentMaterial,true);
 }
 // Front direction arrow, on the ground plane.
 line([[2.42,.015,0],[2.75,.015,0],[2.61,.015,-.09],[2.75,.015,0],[2.61,.015,.09]],fineMaterial);
 // Keep the car upright and front-facing; the model instance owns its installation rotation.
 group.position.copy(assemblyCenter).sub(anchor);
 group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(group);
 return {
  group, bounds, fit, ground: group.position.clone(),
  /** @param {boolean} dark */
  setTheme(dark) {
   lineMaterial.color.set(dark?0x9cadbf:0x697e94);lineMaterial.opacity=.28;
   fineMaterial.color.copy(lineMaterial.color);fineMaterial.opacity=.17;
   shellMaterial.color.set(dark?0x8198b1:0x8a9fb5);shellMaterial.opacity=dark?.045:.035;
   glassMaterial.color.copy(shellMaterial.color);glassMaterial.opacity=dark?.055:.045;
  },
 };
}
