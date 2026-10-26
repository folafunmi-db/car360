import {readFile,readdir,stat,writeFile,open} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),publicRoot=path.join(root,'public');
export async function offlineManifest(versions){
 const url=p=>versions[p]?`${p}?v=${versions[p]}`:p;
 const assets={},loadingSizes={models:{},resources:{}};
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
  const sizes=Object.fromEntries(files.map(f=>[new URL(f.url,'https://car360.local').pathname,f.bytes]));
  const modes={};
  for(const mode of ['webp','ktx2']){
   const resources=new Set([model]);
   for(const texture of document.textures??[]){
    const index=(mode==='ktx2'?texture.extensions?.KHR_texture_basisu?.source:undefined)??texture.extensions?.EXT_texture_webp?.source??texture.source;
    const uri=document.images?.[index]?.uri;
    if(uri&&!uri.startsWith('data:'))resources.add(new URL(uri,`https://car360.local${model}`).pathname);
   }
   for(const buffer of document.buffers??[])if(buffer.uri&&!buffer.uri.startsWith('data:'))resources.add(new URL(buffer.uri,`https://car360.local${model}`).pathname);
   if(mode==='ktx2'&&(document.extensionsUsed??[]).includes('KHR_texture_basisu'))for(const name of ['basis_transcoder.js','basis_transcoder.wasm'])resources.add('/textures/basis/'+name);
   modes[mode]=[...resources].reduce((sum,p)=>sum+sizes[p],0);
   for(const p of resources)if(p!==model)loadingSizes.resources[p]=sizes[p];
  }
  loadingSizes.models[id]={model:sizes[model],...modes};
  assets[id]={files,bytes:files.reduce((n,f)=>n+f.bytes,0),version:createHash('sha256').update(JSON.stringify(files)).digest('hex')};
 }
 const sizesPath=path.join(root,'lib/model-loading-sizes.json'),sizesJson=JSON.stringify(loadingSizes);
 let previousSizes;try{previousSizes=await readFile(sizesPath,'utf8');}catch{}
 if(previousSizes!==sizesJson)await writeFile(sizesPath,sizesJson);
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
