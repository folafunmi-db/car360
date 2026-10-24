"""Export authored USD material inputs and UV mappings, without name-based color guesses."""
import json,math,os
from pathlib import Path
import numpy as np
ROOT=Path(__file__).resolve().parents[1]
class SourceMaterials:
 def __init__(self,manifest,out,glb):
  self.data=json.loads(Path(manifest).read_text());self.out=Path(out).resolve();self.glb=glb;self.textures={}
  glb.doc.update(images=[],textures=[],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}])
  glb.doc['extensionsUsed']=['EXT_texture_webp'];glb.doc['extensionsRequired']=['EXT_texture_webp']
 def image(self,file):
  if file not in self.textures:
   target=ROOT/'public/textures'/file
   if not target.exists():raise ValueError('Missing authored texture '+str(target))
   image=len(self.glb.doc['images']);self.glb.doc['images'].append({'uri':os.path.relpath(target,self.out),'mimeType':'image/webp'})
   index=len(self.glb.doc['textures']);self.glb.doc['textures'].append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':image}}});self.textures[file]=index
  return {'index':self.textures[file]}
 def info(self,name):
  if name not in self.data['materials']:raise ValueError('Missing authored material '+name)
  return self.data['materials'][name]
 def mapping(self,name):
  maps=[t for role,t in self.info(name)['textures'].items() if t and role!='normal']
  return maps[0] if maps else None
 def uv(self,name,corners):
  t=self.mapping(name)
  if not t:return None
  mapping=t['mapping'];uv=np.asarray(corners,dtype=np.float64)*mapping['scale'];angle=math.radians(mapping['rotation'])
  if angle:uv=uv@np.array([[math.cos(angle),math.sin(angle)],[-math.sin(angle),math.cos(angle)]])
  uv+=mapping['translation'];atlas=t.get('atlas',{'columns':1,'rows':1})
  uv/=np.array([atlas['columns'],atlas['rows']]);uv[...,1]=1-uv[...,1]
  return uv.astype(np.float32)
 def material(self,name):
  info=self.info(name);maps=info['textures'];base=maps['baseColor']
  factor=(base['scale'][:3] if base else info['baseColor'])+[info['opacity']]
  if base and any(base['bias']):raise ValueError('Unsupported source albedo bias '+name)
  pbr={'baseColorFactor':factor,'metallicFactor':1 if maps['metallic'] else info['metallic'],'roughnessFactor':1 if maps['roughness'] else info['roughness']}
  if base:pbr['baseColorTexture']=self.image(base['publicFile'])
  orm=maps['metallic'] or maps['roughness']
  if orm:pbr['metallicRoughnessTexture']=self.image(info.get('ormFile',orm['publicFile']))
  material={'name':name,'doubleSided':True,'pbrMetallicRoughness':pbr}
  if info['opacityThreshold']>0:material.update(alphaMode='MASK',alphaCutoff=info['opacityThreshold'])
  elif info['opacity']<1:material['alphaMode']='BLEND'
  return material
 def provenance(self):
  return {name:{'sourcePrim':m['sourcePrim'],'baseColor':m['baseColor'],'metallic':m['metallic'],'roughness':m['roughness'],'opacity':m['opacity'],'textures':{role:{'sources':[t['sourcePath'] for t in value['tiles']],'image':value['publicFile'],'mapping':value['mapping'],'atlas':value['atlas'],'colorSpace':value['colorSpace']} for role,value in m['textures'].items() if value and role!='normal'}} for name,m in self.data['materials'].items()}
