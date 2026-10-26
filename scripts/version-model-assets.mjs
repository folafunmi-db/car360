import {createHash} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {readdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const publicRoot=path.join(root,'public');
const versions={};
async function visit(directory){
 for(const entry of (await readdir(directory,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
  const file=path.join(directory,entry.name);
  if(entry.isDirectory()){await visit(file);continue;}
  if(!/\.(glb|json|png|webp|ktx2|js|wasm)$/.test(entry.name))continue;
  const hash=createHash('sha256');
  for await(const chunk of createReadStream(file))hash.update(chunk);
  versions['/'+path.relative(publicRoot,file).split(path.sep).join('/')]=hash.digest('hex');
 }
}
await visit(path.join(publicRoot,'models'));
await visit(path.join(publicRoot,'textures'));
const output=path.join(root,'lib/asset-versions.json');
const encoded=JSON.stringify(versions,null,2)+'\n';
let current;try{current=await readFile(output,'utf8');}catch(error){if(error.code!=='ENOENT')throw error;}
if(current!==encoded)await writeFile(output,encoded);
console.log(`Versioned ${Object.keys(versions).length} model, preview, inventory and texture assets.`);
const {offlineManifest}=await import('./offline-manifest.mjs');
await offlineManifest(versions);
