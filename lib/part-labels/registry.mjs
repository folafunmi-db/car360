import {partLabelLoaders} from './index.mjs';

// Per-model part labels (lib/part-labels/<id>.json) load on demand, so each model's
// names ship as their own chunk instead of in the main bundle. Call loadPartLabels(id)
// before applyComponentResearch / inventoryForDisplay for that model.
const loaded=new Map();

export const hasPartLabels=id=>Object.hasOwn(partLabelLoaders,id);
export const partLabelsFor=id=>loaded.get(id)??null;
export function registerPartLabels(id,data){loaded.set(id,data);}
export async function loadPartLabels(id){
 if(loaded.has(id))return loaded.get(id);
 if(!hasPartLabels(id))return null;
 const module=await partLabelLoaders[id]();
 const data=module.default??module;
 loaded.set(id,data);
 return data;
}
export async function loadAllPartLabels(){
 await Promise.all(Object.keys(partLabelLoaders).map(loadPartLabels));
}
