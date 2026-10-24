import {writeFile,mkdir} from 'node:fs/promises';
import * as THREE from 'three';
import {createCarSchematic} from '../lib/car-schematic.mjs';

// Project the viewer's actual schematic geometry into a portable social-card SVG.
const {group,bounds}=createCarSchematic('engine',new THREE.Vector3());
const center=bounds.getCenter(new THREE.Vector3());
const camera=new THREE.OrthographicCamera(-4,4,3,-3,.1,100);
camera.position.copy(center).add(new THREE.Vector3(7,5,8));camera.lookAt(center);camera.updateMatrixWorld(true);
group.updateMatrixWorld(true);
const objects=[];const all=[];
group.traverse(object=>{
 if(!(object instanceof THREE.Line || object instanceof THREE.Mesh))return;
 if(object.material.color.getHex()===0xf46632)return; // Omit the part-location marker.
 const positions=object.geometry.getAttribute('position');const points=[];
 for(let i=0;i<positions.count;i++){
  const p=new THREE.Vector3().fromBufferAttribute(positions,i).applyMatrix4(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
  points.push(p);all.push(p);
 }
 objects.push({object,points});
});
const width=720,height=500,padding=28;
const left=Math.min(...all.map(p=>p.x)),right=Math.max(...all.map(p=>p.x));
const bottom=Math.min(...all.map(p=>p.y)),top=Math.max(...all.map(p=>p.y));
const scale=Math.min((width-padding*2)/(right-left),(height-padding*2)/(top-bottom));
const point=p=>[(width-(right-left)*scale)/2+(p.x-left)*scale,(height-(top-bottom)*scale)/2+(top-p.y)*scale].map(v=>v.toFixed(2)).join(',');
const panels=[],lines=[];
for(const {object,points} of objects){
 if(object instanceof THREE.Mesh)panels.push(`<polygon points="${points.map(point).join(' ')}" fill="#8a9fb5" opacity="${(object.material.opacity*2).toFixed(3)}"/>`);
 else lines.push(`<polyline points="${points.map(point).join(' ')}" fill="none" stroke="#75879b" stroke-width="1.7" opacity="${Math.min(.75,object.material.opacity*2.1).toFixed(3)}" stroke-linecap="round" stroke-linejoin="round"/>`);
}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${panels.join('')}${lines.join('')}</svg>`;
await mkdir(new URL('../public/social/',import.meta.url),{recursive:true});
await writeFile(new URL('../public/social/car-schematic.svg',import.meta.url),svg);
console.log('Rendered social schematic from the shared Three.js car geometry.');
