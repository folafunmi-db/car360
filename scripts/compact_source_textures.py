"""Use source-derived 1K-per-tile color textures for practical browser delivery."""
import concurrent.futures,json,sys
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[1];public=ROOT/'public/textures';targets={}
for path in Path('/private/tmp/car360-source-materials').glob('*.json'):
 if sys.argv[1:] and path.stem not in sys.argv[1:]:continue
 d=json.loads(path.read_text())
 for material in d['materials'].values():
  for role,tex in material['textures'].items():
   if not tex or role=='normal':continue
   a=tex['atlas'];targets[tex['publicFile']]=(1024*a['columns'],1024*a['rows'])
 d['texturePixelsPerTile']=1024;path.write_text(json.dumps(d,indent=2)+'\n')
def compact(item):
 relative,limit=item;path=public/relative
 with Image.open(path) as image:
  if image.width<=limit[0] and image.height<=limit[1]:return
  rgb=image.convert('RGB');rgb.thumbnail(limit,Image.Resampling.LANCZOS)
  temporary=path.with_suffix('.new.webp');rgb.save(temporary,'WEBP',lossless=True,method=4);temporary.replace(path)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(compact,targets.items()))
print('Compacted',len(targets),'source-derived textures to 1024 pixels per tile.')

provenance=public/'color/provenance.json'
if provenance.exists():
 data=json.loads(provenance.read_text())
 for value in data.values():
  if isinstance(value,dict) and 'encoding' in value:value['encoding']='Source textures limited to 1024 pixels per tile with Lanczos; lossless WebP encoding after resizing'
 data['browserTextureResolution']='1024 pixels per UDIM tile; resized with Lanczos and losslessly WebP-encoded after resizing';provenance.write_text(json.dumps(data,indent=2)+'\n')
