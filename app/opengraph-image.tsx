import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const alt = 'Car360 — Understand what moves you. Explore car parts and mechanics in 3D.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const carPath='M6 29h5a6 6 0 0 0 12 0 6 6 0 0 0-12 0 6 6 0 0 0 12 0h18a6 6 0 0 0 12 0 6 6 0 0 0-12 0 6 6 0 0 0 12 0h5c2 0 3-1 3-3v-1c0-3-3-5-7-6l-9-2c-5-4-9-7-16-7-8 0-12 4-17 10l-6 2c-2 1-3 3-3 5 0 1 1 2 3 2Z';

export default async function Image() {
 const schematic = await readFile(join(process.cwd(), 'public/social/car-schematic.svg'));
 const font = await readFile(join(process.cwd(), 'node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf'));
 return new ImageResponse(
  <div style={{width:'100%',height:'100%',display:'flex',background:'#f1f1f5',color:'#202124',fontFamily:'Geist',position:'relative'}}>
   <svg width="1200" height="630" viewBox="0 0 1200 630" style={{position:'absolute',inset:0}}>
    {Array.from({length:42},(_,i)=><path key={i} d={`M${i*48-800} 0l1000 630`} stroke="#e9e9ef" strokeWidth="1"/>)}
    <path d="M60 550H1140" stroke="#dcdce5"/>
    <circle cx="925" cy="316" r="200" fill="#f6f6f9" stroke="#dedee8"/>
    <circle cx="925" cy="316" r="172" fill="none" stroke="#dddde7" strokeDasharray="3 9"/>
    <path d="M710 316h430M925 101v430" stroke="#dddde7" strokeDasharray="4 8"/>
    <path d="M925 116a200 200 0 0 1 200 200" fill="none" stroke="#f46632" strokeWidth="2"/>
    <circle cx="1125" cy="316" r="5" fill="#f46632"/>
   </svg>
   <div style={{display:'flex',position:'absolute',left:60,top:45,alignItems:'center',gap:14}}>
    <svg width="68" height="52" viewBox="0 0 64 48" fill="none"><path d={carPath} stroke="#f46632" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
    <div style={{display:'flex',fontSize:43,letterSpacing:-2}}>car360<span style={{color:'#f46632'}}>.</span></div>
   </div>
   <div style={{position:'absolute',right:60,top:68,fontSize:12,letterSpacing:2,color:'#87888f'}}>THE INTERACTIVE GARAGE</div>
   <div style={{display:'flex',position:'absolute',left:64,top:177,flexDirection:'column',fontSize:76,lineHeight:1.06,letterSpacing:-4}}>
    <span>Understand</span><span>what moves</span><div style={{display:'flex'}}>you<span style={{color:'#f46632'}}>.</span></div>
   </div>
   <div style={{display:'flex',position:'absolute',left:66,top:455,alignItems:'center',gap:10,fontSize:17,color:'#777982'}}>
    <span style={{width:27,height:2,background:'#f46632'}}/>A closer look at car mechanics.
   </div>
   <img src={`data:image/svg+xml;base64,${schematic.toString('base64')}`} width={500} height={347} alt="" style={{position:'absolute',left:650,top:146,objectFit:'contain'}}/>
   <div style={{position:'absolute',left:64,top:577,fontSize:18,color:'#777982'}}>Explore real parts. See how they work.</div>
   <div style={{position:'absolute',right:60,top:580,fontSize:15,color:'#777982'}}>car360.folafunmi.com</div>
  </div>,
  { ...size, fonts:[{name:'Geist',data:font,weight:400,style:'normal'}] },
 );
}
