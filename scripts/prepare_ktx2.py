"""Add quality-gated UASTC textures, retaining original WebP fallbacks and every model buffer.
Requires Pillow, NumPy and the official KTX-Software tools. No resizing or mesh changes.
"""
import argparse,concurrent.futures,hashlib,json,math,struct,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
def document(path):
 data=path.read_bytes();length=struct.unpack_from('<I',data,12)[0]
 return json.loads(data[20:20+length]),data[20+length:]
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--tools',required=True);ap.add_argument('--workers',type=int,default=3);args=ap.parse_args()
 tools=Path(args.tools);out=ROOT/'public/textures/ktx2';out.mkdir(exist_ok=True)
 stage=Path('/private/tmp/car360-ktx-work');stage.mkdir(exist_ok=True)
 jobs={};models={}
 for file in sorted((ROOT/'public/models').glob('*/model.glb')):
  doc,binary=document(file);models[file]=(doc,binary)
  color=set();linear=set()
  for material in doc.get('materials',[]):
   pbr=material.get('pbrMetallicRoughness',{})
   for slot in [pbr.get('baseColorTexture'),material.get('emissiveTexture')]:
    if slot:color.add(slot['index'])
   for slot in [pbr.get('metallicRoughnessTexture'),material.get('normalTexture'),material.get('occlusionTexture')]:
    if slot:linear.add(slot['index'])
  for i,texture in enumerate(doc.get('textures',[])):
   ext=texture.get('extensions',{}).get('EXT_texture_webp')
   if not ext or i in color&linear:continue
   image=doc['images'][ext['source']];source=(file.parent/image['uri']).resolve()
   if source.stat().st_size<65536:continue
   profile='srgb' if i in color else 'linear';key=source.stem+'-'+profile
   jobs[key]=(source,profile)
 def convert(item):
  key,(source,profile)=item;target=out/(key+'.ktx2');record=stage/(key+'.json')
  source_hash=hashlib.sha256(source.read_bytes()).hexdigest()
  if record.exists():
   cached=json.loads(record.read_text())
   if cached.get('sourceHash')==source_hash and cached.get('recipe')=='uastc2-zstd18-mips-v1' and (not cached['accepted'] or target.exists()):return key,cached
  png=stage/(key+'.png');decoded=stage/(key+'-decoded.png')
  original=Image.open(source).convert('RGBA');original.save(png)
  subprocess.run([str(tools/'toktx'),'--t2','--encode','uastc','--uastc_quality','2','--zcmp','18','--genmipmap','--assign_oetf',profile,'--threads','2',str(target),str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  subprocess.run([str(tools/'ktx'),'extract','--transcode','rgba8',str(target),str(decoded)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  restored=Image.open(decoded).convert('RGBA');a=np.asarray(original,dtype=np.float64);b=np.asarray(restored,dtype=np.float64)
  if a.shape!=b.shape:raise ValueError('Texture dimensions changed: '+key)
  error=np.abs(a-b);mse=float(np.mean((a[:,:,:3]-b[:,:,:3])**2));psnr=99 if mse==0 else 10*math.log10(255**2/mse)
  accepted=psnr>=45 and error[:,:,:3].max()<=16 and error[:,:,3].max()<=1 and target.stat().st_size<=source.stat().st_size*.95
  data={'sourceHash':source_hash,'recipe':'uastc2-zstd18-mips-v1','source':'/'+str(source.relative_to(ROOT/'public')),'url':'/textures/ktx2/'+target.name,'profile':profile,'width':original.width,'height':original.height,'psnr':round(psnr,3),'maxError':int(error[:,:,:3].max()),'alphaError':int(error[:,:,3].max()),'originalBytes':source.stat().st_size,'bytes':target.stat().st_size,'accepted':bool(accepted)}
  record.write_text(json.dumps(data));png.unlink();decoded.unlink()
  if not accepted:target.unlink()
  return key,data
 results={}
 with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
  for i,(key,data) in enumerate(pool.map(convert,jobs.items()),1):
   results[key]=data;print(f"{i}/{len(jobs)} {'KEEP' if data['accepted'] else 'WEBP'} PSNR={data['psnr']} {key[:12]}",flush=True)
 # Validate the desktop BC7 GPU transcode as well as the UASTC reference pixels.
 for key,data in results.items():
  if not data['accepted']:continue
  raw=stage/(key+'-bc7.raw');dds=stage/(key+'-bc7.dds')
  subprocess.run([str(tools/'ktx'),'extract','--transcode','bc7','--raw',str(out/(key+'.ktx2')),str(raw)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  block=raw.read_bytes();w=data['width'];h=data['height']
  header=struct.pack('<7I',124,0x81007,h,w,len(block),0,1)+b'\0'*44+struct.pack('<II4s5I',32,4,b'DX10',0,0,0,0,0)+struct.pack('<5I',0x1000,0,0,0,0)
  dds.write_bytes(b'DDS '+header+struct.pack('<5I',98,3,0,1,0)+block)
  a=np.asarray(Image.open(ROOT/'public'/data['source'].lstrip('/')).convert('RGBA'),dtype=np.float64);b=np.asarray(Image.open(dds).convert('RGBA'),dtype=np.float64)
  error=np.abs(a-b);mse=float(np.mean((a[:,:,:3]-b[:,:,:3])**2));psnr=99 if mse==0 else 10*math.log10(255**2/mse)
  data.update(bc7Psnr=round(psnr,3),bc7MaxError=int(error[:,:,:3].max()),bc7AlphaError=int(error[:,:,3].max()))
  data['accepted']=bool(psnr>=45 and error[:,:,:3].max()<=16 and error[:,:,3].max()<=1)
  (stage/(key+'.json')).write_text(json.dumps(data))
  if not data['accepted']:(out/(key+'.ktx2')).unlink()
 approved={key:value for key,value in results.items() if value['accepted']};summary={}
 for file,(doc,binary) in models.items():
  had_ktx=any(image.get('mimeType')=='image/ktx2' for image in doc.get('images',[]))
  # Our generated KTX images are appended; original WebP source indices stay stable.
  doc['images']=[image for image in doc.get('images',[]) if image.get('mimeType')!='image/ktx2']
  count=0;appended={}
  for index,texture in enumerate(doc.get('textures',[])):
   extensions=texture.get('extensions',{});extensions.pop('KHR_texture_basisu',None)
   ext=extensions.get('EXT_texture_webp')
   if not ext:continue
   source=(file.parent/doc['images'][ext['source']]['uri']).resolve()
   # Prefer the matching color profile, determined from actual material usage above.
   color=False
   for material in doc.get('materials',[]):
    for slot in [material.get('pbrMetallicRoughness',{}).get('baseColorTexture'),material.get('emissiveTexture')]:
     if slot and slot['index']==index:color=True
   key=source.stem+('-srgb' if color else '-linear')
   if key not in approved:continue
   if key not in appended:
    appended[key]=len(doc['images']);doc['images'].append({'uri':'../../textures/ktx2/'+key+'.ktx2','mimeType':'image/ktx2'})
   extensions['KHR_texture_basisu']={'source':appended[key]};count+=1
  used=[name for name in doc.get('extensionsUsed',[]) if name!='KHR_texture_basisu']
  if count:used.append('KHR_texture_basisu')
  doc['extensionsUsed']=used
  if count or had_ktx:
   encoded=json.dumps(doc,separators=(',',':')).encode();encoded+=b' '*((-len(encoded))%4)
   output=struct.pack('<III',0x46546c67,2,20+len(encoded)+len(binary))+struct.pack('<II',len(encoded),0x4e4f534a)+encoded+binary
   file.write_bytes(output)
   if count:summary[file.parent.name]={'textures':count,'binaryHash':hashlib.sha256(binary).hexdigest()}
 report={'encoder':'KTX-Software 4.4.2 / UASTC quality 2 / Zstd 18 / mipmaps','qualityGate':{'minPsnr':45,'maxError':16,'maxAlphaError':1,'minByteSaving':.05},'textures':approved,'models':summary}
 (ROOT/'lib/ktx2-textures.json').write_text(json.dumps(report,indent=2)+'\n')
 print('APPLIED',len(approved),'textures to',len(summary),'models; source bytes',sum(v['originalBytes'] for v in approved.values()),'KTX2 bytes',sum(v['bytes'] for v in approved.values()),flush=True)
if __name__=='__main__':main()
