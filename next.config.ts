import type { NextConfig } from 'next';
const config: NextConfig = {
 async headers() {
  const paths=['/models/:path*','/textures/:path*'];
  const production=process.env.NODE_ENV==='production';
  return [
   ...paths.map(source=>({source,headers:[{key:'Cache-Control',value:production?'public, max-age=0, must-revalidate':'no-store'}]})),
   ...paths.map(source=>({source,has:[{type:'query' as const,key:'v',value:'[a-f0-9]{64}'}],headers:[{key:'Cache-Control',value:production?'public, max-age=31536000, immutable':'no-store'}]})),
  ];
 },
};
export default config;
