"""Local geometry contact sheet for human review; not a source of engineering identity."""
import json,struct,sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
key=sys.argv[1];root=Path('public/models')/key
buf=Path(sys.argv[2]).read_bytes() if len(sys.argv)>2 else (root/'model.glb').read_bytes();length=struct.unpack_from('<I',buf,12)[0];doc=json.loads(buf[20:20+length]);binary=buf[28+length:]
def accessor(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];size={'SCALAR':1,'VEC3':3}[a['type']];dtype={5126:np.float32,5125:np.uint32}[a['componentType']];return np.frombuffer(binary,dtype=dtype,count=a['count']*size,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,size)
inv=json.loads((root/'inventory.json').read_text());parts=sorted(inv['parts'],key=lambda p:-max(np.array(p['bounds'][1])-np.array(p['bounds'][0])))[:40] if key in ('engine','v8','v12') else inv['parts'][:40]
meshes={m['name']:m for m in doc['meshes']};n=len(parts);w=1000;h=((n+3)//4)*240;im=Image.new('RGB',(w,h),'#efeff3');draw=ImageDraw.Draw(im)
rot=np.array([[.78,.32,.53],[0,.86,-.51],[-.62,.40,.67]])
for idx,p in enumerate(parts):
 x=(idx%4)*250;y=(idx//4)*240;polys=[];xyzs=[]
 for prim in meshes[p['id']]['primitives']:
  xyz=accessor(prim['attributes']['POSITION']);faces=accessor(prim['indices']).reshape(-1,3);pos=(xyz-np.array(p['center']))@rot.T;xyzs.append(pos)
  col=np.array(doc['materials'][prim['material']]['pbrMetallicRoughness']['baseColorFactor'][:3]);col=np.power(col,1/2.2)*255
  for f in faces[::max(1,len(faces)//4000)]:
   tri=pos[f];normal=np.cross(tri[1]-tri[0],tri[2]-tri[0]);lit=.6+.4*abs(normal[2])/max(np.linalg.norm(normal),1e-12);polys.append((tri[:,2].mean(),tri,col*lit))
 allxyz=np.concatenate(xyzs);size=max(np.ptp(allxyz[:,:2],axis=0));scale=175/max(size,1e-9)
 for _,tri,col in sorted(polys,key=lambda t:t[0]):draw.polygon([(x+125+q[0]*scale,y+104-q[1]*scale) for q in tri],fill=tuple(map(int,col)))
 draw.text((x+8,y+203),p['id'],fill='#222222');dims=np.array(p['bounds'][1])-np.array(p['bounds'][0]);draw.text((x+8,y+219),' x '.join(str(round(v*1000)) for v in dims)+' mm',fill='#666666')
im.save('/private/tmp/car360-'+key+'-review.png')
