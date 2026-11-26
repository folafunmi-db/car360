import type { NextConfig } from 'next';
import {securityHeaders} from './lib/security-headers.mjs';
const config: NextConfig = {
 compiler:{
  async runAfterProductionCompile({projectDir,distDir}){
   // Vercel snapshots public files inside Next's onBuildComplete adapter,
   // before npm postbuild runs. Include runtime chunks before that snapshot.
   const {prepareOfflineShell}=await import('./scripts/offline-shell.mjs');
   await prepareOfflineShell({projectDir,distDir});
  },
 },
 async headers() {
  const paths=['/models/:path*','/textures/:path*'];
  const production=process.env.NODE_ENV==='production';
  return [
   {source:'/:path*',headers:securityHeaders({production,posthogHost:process.env.NEXT_PUBLIC_POSTHOG_HOST||undefined})},
   {source:'/fonts/:file(car360-.*\\.woff2)',headers:[{key:'Cache-Control',value:production?'public, max-age=31536000, immutable':'no-cache'}]},
   {source:'/offline-worker.js',headers:[{key:'Cache-Control',value:'no-cache'},{key:'Service-Worker-Allowed',value:'/'}]},
   {source:'/offline-manifest.json',headers:[{key:'Cache-Control',value:'no-cache'}]},
   ...paths.map(source=>({source,headers:[{key:'Cache-Control',value:production?'public, max-age=0, must-revalidate':'no-store'}]})),
   ...paths.map(source=>({source,has:[{type:'query' as const,key:'v',value:'[a-f0-9]{64}'}],headers:[{key:'Cache-Control',value:production?'public, max-age=31536000, immutable':'no-store'}]})),
  ];
 },
};
export default config;
