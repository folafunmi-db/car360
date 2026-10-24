export type OfflineEntry={files:{url:string;bytes:number}[];bytes:number;version:string};
export type OfflineManifest={shellVersion:string;shellFiles?:{url:string;bytes:number}[];assets:Record<string,OfflineEntry>};
export type SavedModel={id:string;bytes:number;version:string;shellVersion?:string;savedAt:number};
const prefix='car360-model-';
const marker=(id:string)=>`/__car360_offline__/${id}`;
export async function readDownloads():Promise<SavedModel[]>{
 const saved:SavedModel[]=[];
 for(const name of await caches.keys())if(name.startsWith(prefix)){
  const cache=await caches.open(name),response=await cache.match(marker(name.slice(prefix.length)));
  if(response)saved.push(await response.json());
 }
 return saved;
}
export async function removeDownload(id:string){await caches.delete(prefix+id);}
async function checkedFetch(url:string,signal:AbortSignal){const response=await fetch(url,{signal});if(!response.ok)throw Error('A required file could not be downloaded. Please retry.');return response;}
async function ensureWorker(version:string,signal:AbortSignal){
 const registration=await navigator.serviceWorker.register(`/offline-worker.js?v=${version}`,{scope:'/'});
 if(registration.installing||registration.waiting||!registration.active)await new Promise<void>((resolve,reject)=>{
  const worker=registration.installing??registration.waiting;
  if(!worker){reject(Error('Offline worker could not start.'));return;}
  const timeout=setTimeout(()=>{cleanup();reject(Error('Offline worker timed out. Please retry.'));},20000);
  const abort=()=>{cleanup();reject(new DOMException('Cancelled','AbortError'));};
  const change=()=>{if(worker.state==='activated'){cleanup();resolve();}else if(worker.state==='redundant'){cleanup();reject(Error('Offline worker could not activate.'));}};
  const cleanup=()=>{clearTimeout(timeout);signal.removeEventListener('abort',abort);worker.removeEventListener('statechange',change);};
  signal.addEventListener('abort',abort,{once:true});worker.addEventListener('statechange',change);change();
 });
 signal.throwIfAborted();
}
export async function saveDownload(id:string,manifest:OfflineManifest,signal:AbortSignal,onProgress:(n:number)=>void){
 const entry=manifest.assets[id];if(!entry)throw Error('This model is unavailable for download.');
 await ensureWorker(manifest.shellVersion,signal);
 const estimate=await navigator.storage?.estimate?.();
 if(estimate?.quota&&entry.bytes>estimate.quota-(estimate.usage??0))throw Error('Not enough browser storage. Remove a saved model and retry.');
 const cacheName=prefix+id;await caches.delete(cacheName);const cache=await caches.open(cacheName);
 // Invalidate completion before refreshing. Partial downloads are never advertised as ready.
 await cache.delete(marker(id));
 try{
  let completed=0;
  for(const file of entry.files){
   const response=await checkedFetch(file.url,signal);
   if(!response.body){await cache.put(file.url,response);completed+=file.bytes;onProgress(completed/entry.bytes);continue;}
   const reader=response.body.getReader(),chunks:Uint8Array[]=[];let loaded=0;
   for(;;){signal.throwIfAborted();const {done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.byteLength;onProgress(Math.min(.98,(completed+loaded)/entry.bytes));}
   const blob=new Blob(chunks as BlobPart[],{type:response.headers.get('content-type')??'application/octet-stream'});
   const headers=new Headers(response.headers);headers.delete('content-encoding');headers.delete('content-length');
   await cache.put(file.url,new Response(blob,{headers}));completed+=file.bytes;
  }
  const shell=await caches.open('car360-shell-'+manifest.shellVersion);
  const page=await checkedFetch('/',signal);
  const html=await page.clone().text();
  await shell.put('/',page);
  // Include lazy viewer chunks and local fonts already loaded on this page.
  const urls=new Set(performance.getEntriesByType('resource').map(e=>e.name).filter(value=>{const u=new URL(value,location.href);return u.origin===location.origin&&(u.pathname.startsWith('/_next/static/')||/\.(woff2?|css)$/.test(u.pathname));}));
  for(const file of process.env.NODE_ENV==='production'?manifest.shellFiles??[]:[])urls.add(new URL(file.url,location.href).href);
  // Also collect entry scripts from the saved HTML, including when a newer build was deployed.
  if(typeof DOMParser!=='undefined'){const document=new DOMParser().parseFromString(html,'text/html');for(const element of document.querySelectorAll('script[src],link[rel=stylesheet][href]')){const value=element.getAttribute('src')??element.getAttribute('href');if(value){const url=new URL(value,location.href);if(url.origin===location.origin)urls.add(url.href);}}}
  for(const url of urls){signal.throwIfAborted();if(!await shell.match(url))await shell.put(url,await checkedFetch(url,signal));}
  // The manifest is required to manage downloads when offline.
  await shell.put('/offline-manifest.json',new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/json'}}));
  signal.throwIfAborted();
  await cache.put(marker(id),new Response(JSON.stringify({id,bytes:entry.bytes,version:entry.version,shellVersion:manifest.shellVersion,savedAt:Date.now()})));
  onProgress(1);
 }catch(error){await caches.delete(cacheName);throw error;}
}
export async function loadOfflineManifest():Promise<OfflineManifest>{
 try{const response=await fetch('/offline-manifest.json',{cache:'no-cache'});if(!response.ok)throw Error();return await response.json();}
 catch{for(const name of (await caches.keys()).reverse())if(name.startsWith('car360-shell-')){const r=await (await caches.open(name)).match('/offline-manifest.json');if(r)return await r.json();}throw Error('Download information is unavailable. Connect to the internet and retry.');}
}
