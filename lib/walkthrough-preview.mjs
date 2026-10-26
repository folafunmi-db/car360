export const PREVIEW_OPACITY=.16;
/** Don't draw a ghost over an identical, already-active instance.
 * @template {{id:string,at:number[],side:number}} T
 * @param {{models:T[]}[]} steps @param {number} index @returns {T[]}
 */
export function upcomingModels(steps,index){
 const key=model=>JSON.stringify([model.id,model.at,model.side]);
 const active=new Set((steps[index]?.models??[]).map(key));
 return (steps[index+1]?.models??[]).filter(model=>!active.has(key(model)));
}
/** Apply only to instance-owned material clones, never cached source materials. */
export function setTourOpacity(material,amount,preview=false){
 const original=material.userData.tourSurface??={opacity:material.opacity,transparent:material.transparent,depthWrite:material.depthWrite};
 const transparent=preview||amount<1||original.transparent;
 material.opacity=original.opacity*amount;material.depthWrite=preview?false:original.depthWrite;
 if(material.transparent!==transparent){material.transparent=transparent;material.needsUpdate=true;}
}
