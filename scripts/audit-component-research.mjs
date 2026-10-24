import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {componentReferences,applyComponentResearch,referencesFor} from '../lib/component-research.mjs';
import {componentGroups} from '../lib/learning-map.mjs';
const root=new URL('../',import.meta.url);
const ids=(await readdir(new URL('public/models/',root))).sort();
const rows=[];
for(const id of ids){
 const raw=JSON.parse(await readFile(new URL(`public/models/${id}/inventory.json`,root)));
 if(!componentReferences[id]?.length)throw new Error(`Missing component research: ${id}`);
 const enriched=applyComponentResearch(raw,id),groups=componentGroups(enriched);
 rows.push({id,regions:raw.parts.length,groups,unresolved:enriched.parts.filter(p=>p.confidence==='geometric').length,sources:referencesFor(id)});
}
const groupCount=rows.reduce((sum,row)=>sum+row.groups.length,0),guided=rows.filter(row=>row.groups.length>1).length;
const text=`# Component research audit\n\nReviewed 2026-10-24. ${rows.length} catalog models, ${Object.values(componentReferences).flat().length} reference anatomy entries, ${groupCount} selectable named groups, ${guided} models with component guides.\n\nTechnical references describe typical construction and function, not exact vehicle fitment. A catalog title identifies a complete asset; it does not identify every disconnected island inside it. Source-named groups are geometry groups, not a service bill of materials. Only explicit source names or isolated-geometry reviews receive new matches. Anonymous and hidden components remain reference-only.\n\nNo model geometry, materials, textures, transforms, triangle counts, or stable IDs are changed by this enrichment. Runtime mapping lives in [component-research.mjs](../lib/component-research.mjs). Re-run with \`node scripts/audit-component-research.mjs\`.\n\n## Catalog coverage\n\n| Model | Named groups | Unresolved regions | Reference components |\n| --- | ---: | ---: | --- |\n${rows.map(row=>`| ${row.id} | ${row.groups.length} | ${row.unresolved} / ${row.regions} | ${componentReferences[row.id].map(p=>p.label).join('; ')} |`).join('\n')}\n\n## Evidence and technical references\n\n${rows.map(row=>`### ${row.id}\n\n${row.groups.length?row.groups.map(group=>`- **${group.label}** — ${group.confidence}; ${group.ids.length} region(s). IDs: ${group.ids.map(id=>'\`'+id+'\`').join(', ')}.`).join('\n'):'No independently supported internal geometry matches. Reference anatomy is available without invented highlights.'}\n\n${row.sources.map(source=>`- [${source.title}](${source.url})`).join('\n')}`).join('\n\n')}\n`;
await mkdir(new URL('docs/',root),{recursive:true});
const target=new URL('docs/component-research-audit.md',root);await writeFile(target,text);
console.log(JSON.stringify({models:rows.length,referenceEntries:Object.values(componentReferences).flat().length,namedGroups:groupCount,modelsWithGuides:guided,report:fileURLToPath(target)},null,2));
