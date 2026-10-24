/* Only explicit model downloads are stored; normal model browsing uses HTTP cache. */
const revision=new URL(self.location.href).searchParams.get('v')||'1';
const shellName='car360-shell-'+revision;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.includes('/_next/webpack-hmr')||url.pathname.startsWith('/__nextjs'))return;
 if(url.pathname.startsWith('/models/')||url.pathname.startsWith('/textures/')){
  event.respondWith((async()=>{
   // Exact content-version matches prevent stale models or textures after an update.
   for(const name of await caches.keys())if(name.startsWith('car360-model-')){const hit=await (await caches.open(name)).match(request);if(hit)return hit;}
   return fetch(request);
  })());return;
 }
 if(request.mode==='navigate'){
  event.respondWith((async()=>{try{return await fetch(request);}catch{const hit=await (await caches.open(shellName)).match('/');if(hit)return hit;throw Error('No offline page saved');}})());return;
 }
 if(url.pathname.startsWith('/_next/static/')||/\.(woff2?|css)$/.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(shellName);
   // Let HTTP caching handle immutable production chunks, while development
   // requests can see changed code. Saved copies still work with no connection.
   try{const response=await fetch(request);if(response.ok){await cache.put(request,response.clone());return response;}const hit=await cache.match(request);return hit??response;}
   catch(error){const hit=await cache.match(request);if(hit)return hit;throw error;}
  })());
 }
});
