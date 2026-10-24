import * as THREE from 'three';

import { carLocations } from './car-locations.mjs';

/** @param {string} assetId @param {THREE.Vector3} assemblyCenter */
export function createCarSchematic(assetId, assemblyCenter) {
 const location = carLocations[/** @type {keyof typeof carLocations} */(assetId)];
 if (!location) throw new Error(`No schematic location for ${assetId}`);
 const group = new THREE.Group(); group.name = 'illustrative-car-context'; group.userData.schematic = true;
 const lineMaterial = new THREE.LineBasicMaterial({ color: 0x697e94, transparent: true, opacity: .28, depthWrite: false });
 const fineMaterial = new THREE.LineBasicMaterial({ color: 0x697e94, transparent: true, opacity: .15, depthWrite: false });
 const shellMaterial = new THREE.MeshBasicMaterial({ color: 0x8a9fb5, transparent: true, opacity: .035, side: THREE.DoubleSide, depthWrite: false });
 const glassMaterial = new THREE.MeshBasicMaterial({ color: 0x8a9fb5, transparent: true, opacity: .045, side: THREE.DoubleSide, depthWrite: false });
 const accentMaterial = new THREE.LineBasicMaterial({ color: 0xf46632, transparent: true, opacity: .52, depthWrite: false });
 /** @param {number[][]} points @param {THREE.LineBasicMaterial} [material] */
 const line = (points, material = lineMaterial) => {
  const object = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p))), material);
  object.renderOrder = -1; group.add(object); return object;
 };
 /** @param {number[][]} points @param {THREE.MeshBasicMaterial} [material] */
 const panel = (points, material = shellMaterial) => {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = new THREE.Mesh(geometry, material); mesh.renderOrder = -2; group.add(mesh);
 };
 // Hood, roof and trunk cross-sections: x, top height, roof half-width, body half-width.
 const sections = [
  [-2.25,.70,.74,.79],[-1.90,.94,.82,.88],[-1.48,.97,.82,.90],
  [-.88,1.46,.65,.91],[.35,1.46,.65,.91],[1.04,1.11,.82,.91],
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
  const sill = [[2.25,.42,side*.79],[1.77,.42,side*.91]];
  for(let i=0;i<=24;i++){const a=i/24*Math.PI;sill.push([1.35+.42*Math.cos(a),.36+.42*Math.sin(a),side*.91]);}
  sill.push([-.93,.42,side*.91]);
  for(let i=0;i<=24;i++){const a=i/24*Math.PI;sill.push([-1.35+.42*Math.cos(a),.36+.42*Math.sin(a),side*.91]);}
  sill.push([-2.25,.42,side*.79]);line(sill);
  line([[2.25,.42,side*.79],[2.25,.69,side*.79]]);
  line([[-2.25,.42,side*.79],[-2.25,.70,side*.79]]);
  // Window sill, B pillar and door seams; simplified, with no brand-specific bodywork.
  line([[-1.29,.99,side*.80],[-.81,1.36,side*.66],[.28,1.36,side*.66],[.88,1.00,side*.81],[-1.29,.99,side*.80]],fineMaterial);
  line([[-.23,.99,side*.82],[-.23,1.36,side*.66]],fineMaterial);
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
   const circle = Array.from({length:49},(_,i)=>[x+Math.cos(i/48*Math.PI*2)*.35,.36+Math.sin(i/48*Math.PI*2)*.35,z]);
   line(circle);
  }
  line(Array.from({length:49},(_,i)=>[x+Math.cos(i/48*Math.PI*2)*.19,.36+Math.sin(i/48*Math.PI*2)*.19,side*.985]),fineMaterial);
  for(let i=0;i<5;i++){const a=i/5*Math.PI*2;line([[x,.36,side*.985],[x+Math.cos(a)*.19,.36+Math.sin(a)*.19,side*.985]],fineMaterial);}
 }
 line([[-1.35,.36,-.78],[-1.35,.36,.78]],fineMaterial);
 line([[1.35,.36,-.78],[1.35,.36,.78]],fineMaterial);
 // Small fixed locator rings mark the teaching anchor even while geometry is moved/exploded.
 const anchor=new THREE.Vector3(...location.point);
 for(const radius of [.12,.17]){
  const ring=Array.from({length:65},(_,i)=>[anchor.x+Math.cos(i/64*Math.PI*2)*radius,anchor.y,anchor.z+Math.sin(i/64*Math.PI*2)*radius]);
  line(ring,accentMaterial);
 }
 // Front direction arrow, on the ground plane.
 line([[2.42,.015,0],[2.75,.015,0],[2.61,.015,-.09],[2.75,.015,0],[2.61,.015,.09]],fineMaterial);
 group.rotation.y=location.yaw;
 const rotatedAnchor=anchor.clone().applyAxisAngle(new THREE.Vector3(0,1,0),location.yaw);
 group.position.copy(assemblyCenter).sub(rotatedAnchor);
 group.updateMatrixWorld(true);
 const bounds=new THREE.Box3().setFromObject(group);
 return {
  group, bounds, ground: group.position.clone(),
  /** @param {boolean} dark */
  setTheme(dark) {
   lineMaterial.color.set(dark?0x9cadbf:0x697e94);lineMaterial.opacity=.28;
   fineMaterial.color.copy(lineMaterial.color);fineMaterial.opacity=.17;
   shellMaterial.color.set(dark?0x8198b1:0x8a9fb5);shellMaterial.opacity=dark?.045:.035;
   glassMaterial.color.copy(shellMaterial.color);glassMaterial.opacity=dark?.055:.045;
  },
 };
}
