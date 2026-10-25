"""Pack source metallic/roughness channels without modulating authored constant inputs."""
import hashlib,json,sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];public=ROOT/'public/textures'
for path in Path('/private/tmp/car360-source-materials').glob('*.json'):
 if sys.argv[1:] and path.stem not in sys.argv[1:]:continue
 d=json.loads(path.read_text())
 for material in d['materials'].values():
  maps=material['textures'];orm=maps['metallic'] or maps['roughness']
  if not orm or (maps['metallic'] and maps['roughness']):continue
  source=public/orm['publicFile'];digest=hashlib.sha256((orm['publicFile']+str(bool(maps['metallic']))+str(bool(maps['roughness']))).encode()).hexdigest();relative='color/'+digest+'.webp';target=public/relative
  if not target.exists():
   with Image.open(source) as image:
    r,g,b=image.convert('RGB').split();one=Image.new('L',image.size,255)
    Image.merge('RGB',(r,g if maps['roughness'] else one,b if maps['metallic'] else one)).save(target,'WEBP',lossless=True,method=4)
  material['ormFile']=relative
 path.write_text(json.dumps(d,indent=2)+'\n')
print('Single-channel source finish maps packed with constant channels preserved.')
