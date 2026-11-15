// Seed review groups for a model from the names the app already shows.
// - an existing lib/part-labels/<id>.json wins (re-runs keep reviewed work);
// - otherwise reviewed research matches (component-research.mjs) and source-named meshes
//   become one group each, carrying their label/description/source/evidence;
// - every remaining island is listed as unlabelled for cluster.py.
// Output: artifacts/part-labels/<id>/seed.json
// Usage: node scripts/part-labels/seed.mjs <assetId>
import {readFile,writeFile,mkdir,access} from 'node:fs/promises';
import {applyComponentResearch,technicalSources as technical} from '../../lib/component-research.mjs';

const id=process.argv[2];if(!id)throw new Error('usage: seed.mjs <assetId>');
const root=new URL('../../',import.meta.url),out=new URL(`artifacts/part-labels/${id}/`,root);
await mkdir(out,{recursive:true});
const inventory=JSON.parse(await readFile(new URL(`public/models/${id}/inventory.json`,root),'utf8'));
const labelsFile=new URL(`lib/part-labels/${id}.json`,root);
const exists=await access(labelsFile).then(()=>true,()=>false);
const groups=[];let unlabelled=[];
if(exists){
 const labels=JSON.parse(await readFile(labelsFile,'utf8'));
 for(const c of labels.components)groups.push({ids:c.ids,title:c.label,label:c.label,category:c.category,description:c.description,source:c.source,evidence:c.evidence,reviewed:c.reviewed,confidence:c.confidence});
 const used=new Set(labels.components.flatMap(c=>c.ids));unlabelled=inventory.parts.map(p=>p.id).filter(i=>!used.has(i));
}else{
 const display=applyComponentResearch(inventory,id),buckets=new Map();
 for(const part of display.parts){
  if(part.confidence==='geometric'){unlabelled.push(part.id);continue;}
  const label=part.label.replace(/ · region \d+$/,'');
  const key=part.componentId??(part.confidence==='source mesh name'?`${part.sourcePrim}:${label}`:part.id);
  let g=buckets.get(key);
  if(!g){g={ids:[],title:label,label,description:part.description,source:part.technicalReferences?.[0]?sourceKey(part.technicalReferences[0]):null,evidence:part.confidence};buckets.set(key,g);}
  g.ids.push(part.id);
 }
 groups.push(...buckets.values());
}
function sourceKey(ref){return Object.entries(technical).find(([,v])=>v.url===ref.url&&v.title===ref.title)?.[0]??null;}
await writeFile(new URL('seed.json',out),JSON.stringify({assetId:id,title:inventory.title,revision:inventory.revision,partCount:inventory.parts.length,fromLabels:exists,groups,unlabelled},null,1)+'\n');
console.log(id,inventory.parts.length,'parts;',groups.length,'seeded groups covering',groups.reduce((n,g)=>n+g.ids.length,0),';',unlabelled.length,'unlabelled');
