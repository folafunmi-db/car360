import {readFile,readdir,stat,writeFile,open} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),publicRoot=path.join(root,'public');
export async function offlineManifest(versions){
 const url=p=>versions[p]?`${p}?v=${versions[p]}`:p;
 const assets={};
 for(const id of (await readdir(path.join(publicRoot,'models'))).sort()){
  const model=`/models/${id}/model.glb`,inventory=`/models/${id}/inventory.json`;
  const file=await open(path.join(publicRoot,model),'r');let document;
  try{const header=Buffer.alloc(20);await file.read(header,0,20,0);if(header.readUInt32LE(0)!==0x46546c67)throw Error('Invalid GLB');const json=Buffer.alloc(header.readUInt32LE(12));await file.read(json,0,json.length,20);document=JSON.parse(json.toString());}finally{await file.close();}
  const paths=new Set([model,inventory,`/models/${id}/LICENSE.txt`]);
  for(const resource of [...(document.images??[]),...(document.buffers??[])]){
   if(!resource.uri||resource.uri.startsWith('data:'))continue;
   const resolved=new URL(resource.uri,`https://car360.local${model}`);
   if(resolved.origin!=='https://car360.local')throw Error('External offline dependency');
   paths.add(resolved.pathname);
  }
  if((document.extensionsUsed??[]).includes('KHR_texture_basisu'))for(const file of ['basis_transcoder.js','basis_transcoder.wasm'])paths.add('/textures/basis/'+file);
  const files=await Promise.all([...paths].map(async p=>({url:url(p),bytes:(await stat(path.join(publicRoot,p))).size})));
  assets[id]={files,bytes:files.reduce((n,f)=>n+f.bytes,0),version:createHash('sha256').update(JSON.stringify(files)).digest('hex')};
 }
 const hash=createHash('sha256');
 async function sources(dir){for(const e of (await readdir(path.join(root,dir),{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const p=path.join(dir,e.name);if(e.isDirectory())await sources(p);else if(/\.(tsx?|mjs|css|json)$/.test(e.name))hash.update(await readFile(path.join(root,p)));}}
 for(const dir of ['app','components','lib'])await sources(dir);
 hash.update(await readFile(path.join(publicRoot,'offline-worker.js')));
 for(const file of ['scripts/offline-shell.mjs','next.config.ts'])hash.update(await readFile(path.join(root,file)));
 const manifest={shellVersion:hash.digest('hex').slice(0,20),assets};
 const output=path.join(publicRoot,'offline-manifest.json'),encoded=JSON.stringify(manifest);
 let existing;try{existing=await readFile(output,'utf8');}catch{}
 if(existing!==encoded)await writeFile(output,encoded);
 console.log(`Prepared offline downloads for ${Object.keys(assets).length} models.`);
}
