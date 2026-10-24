"""Render converted geometry beside original source previews for catalog QA."""
import json,struct
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parents[1];assets=json.loads((root/'lib/additional-assets.json').read_text())
rotation=np.array([[.78,.32,.53],[0,.86,-.51],[-.62,.40,.67]])
for start in range(0,len(assets),20):
 batch=assets[start:start+20];im=Image.new('RGB',(1200,((len(batch)+3)//4)*185),'#f1f1f5');draw=ImageDraw.Draw(im)
 for j,asset in enumerate(batch):
  key=asset['id'];raw=Path('/private/tmp/car360-import')/(key+'-raw/model.glb')
  if not raw.exists():continue
  b=raw.read_bytes();size=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+size]);binary=b[28+size:]
  def accessor(i):
   a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];w={'SCALAR':1,'VEC3':3}[a['type']];dtype={5126:np.float32,5125:np.uint32}[a['componentType']]
   return np.frombuffer(binary,dtype=dtype,count=a['count']*w,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,w)
  final=(root/'public/models'/key/'model.glb').read_bytes();final_size=struct.unpack_from('<I',final,12)[0];final_doc=json.loads(final[20:20+final_size]);finishes={m['name']:m['pbrMetallicRoughness']['baseColorFactor'][:3] for m in final_doc['materials']}
  inv=json.loads((root/'public/models'/key/'inventory.json').read_text());center=(np.array(inv['bounds'][0])+np.array(inv['bounds'][1]))*.5
  x=(j%4)*300;y=(j//4)*185
  thumb=Image.open(root/'public/models'/key/'thumbnail.png').convert('RGB');thumb.thumbnail((135,135));im.paste(thumb,(x+(140-thumb.width)//2,y+10))
  polys=[];allpos=[]
  for mesh in doc['meshes']:
   for prim in mesh['primitives']:
    pos=(accessor(prim['attributes']['POSITION'])-center)@rotation.T;faces=accessor(prim['indices']).reshape(-1,3);allpos.append(pos)
    color=np.array(finishes[doc['materials'][prim['material']]['name']]);color=np.power(color,1/2.2)*255
    stride=max(1,len(faces)//12000)
    for f in faces[::stride]:
     tri=pos[f];normal=np.cross(tri[1]-tri[0],tri[2]-tri[0]);light=.5+.5*abs(normal[2])/max(np.linalg.norm(normal),1e-12)
     polys.append((tri[:,2].mean(),tri,color*light))
  scale=125/max(np.ptp(np.concatenate(allpos)[:,:2],axis=0).max(),1e-9)
  for _,tri,col in sorted(polys,key=lambda item:item[0]):draw.polygon([(x+222+v[0]*scale,y+78-v[1]*scale) for v in tri],fill=tuple(map(int,col)))
  draw.text((x+8,y+145),asset['title'],fill='#222222');draw.text((x+8,y+162),f'Source | converted: {inv["islandCount"]} regions',fill='#777777')
 target=Path('/private/tmp')/f'car360-catalog-review-{start//20+1}.png';im.save(target);print(target,flush=True)
