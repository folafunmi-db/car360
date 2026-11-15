// Validate one or more labels files against their inventories: node scripts/part-labels/check.mjs <id> [...]
import {readFile} from 'node:fs/promises';
import {validateLabels,unassignedIds} from '../../lib/part-labels/validate.mjs';
let failed=false;
for(const id of process.argv.slice(2)){
 const root=new URL('../../',import.meta.url);
 const data=JSON.parse(await readFile(new URL(`lib/part-labels/${id}.json`,root),'utf8'));
 const inventory=JSON.parse(await readFile(new URL(`public/models/${id}/inventory.json`,root),'utf8'));
 const errors=validateLabels(data,inventory,id),missing=unassignedIds(data,inventory);
 if(missing.length)errors.push(`${missing.length} part ids are in no component`);
 console.log(errors.length?`${id}: ${errors.length} problem(s)\n  ${errors.slice(0,20).join('\n  ')}`:`${id}: valid, ${data.components.length} components, ${inventory.parts.length}/${inventory.parts.length} ids`);
 failed||=errors.length>0;
}
process.exitCode=failed?1:0;
