"""Fetch exact pinned source texture bytes, deduplicated by their Hugging Face SHA-256."""
import concurrent.futures,hashlib,json,time,urllib.request,re,sys
from pathlib import Path
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parents[1];REV='524747d9b5e1f21b5b18b56041788c01d745f1a1'
META=Path('/private/tmp/car360-source-materials');CACHE=Path('/private/tmp/car360-source-textures');CACHE.mkdir(exist_ok=True)
PUBLIC=ROOT/'public/textures/color';PUBLIC.mkdir(parents=True,exist_ok=True)
def get(url):
 for attempt in range(5):
  try:
   with urllib.request.urlopen(url,timeout=180) as r:return r.read()
  except Exception:
   if attempt==4:raise
   time.sleep(2**attempt)
def list_asset(d):
 p=Path('/private/tmp/car360-import')/(d['id']+'-files.json')
 if p.exists():return json.loads(p.read_text())
 data=get(f'https://huggingface.co/api/datasets/nvidia/simready-assets/tree/{REV}/{d["package"]}?recursive=true&limit=1000');p.write_bytes(data);return json.loads(data)
by_hash={};manifests=[]
for p in META.glob('*.json'):
 if sys.argv[1:] and p.stem not in sys.argv[1:]:continue
 d=json.loads(p.read_text());files={e['path']:e for e in list_asset(d) if e['type']=='file' and '/.thumbs/' not in e['path']};folder=Path(d['entrypoint']).parent.parent
 for material in d['materials'].values():
  for role,tex in material['textures'].items():
   if not tex or role=='normal':continue
   relative=str(Path(tex['file']).relative_to(folder));remote=d['package']+'/'+relative
   pattern=re.escape(remote).replace(re.escape('<UDIM>'),r'(\d{4})')
   candidates=[(name,entry) for name,entry in files.items() if re.fullmatch(pattern,name,re.I)]
   if not candidates:raise ValueError('Missing source texture: '+remote)
   tex['tiles']=[]
   for actual,entry in candidates:
    sha=entry.get('lfs',{}).get('oid')
    if not sha:raise ValueError('No source SHA-256: '+actual)
    udim=int(re.fullmatch(pattern,actual,re.I).group(1)) if '<UDIM>' in remote else 1001
    local=tex['file'].replace('<UDIM>',str(udim))
    tex['tiles'].append({'udim':udim,'sha256':sha,'sourcePath':actual,'file':local})
    by_hash.setdefault(sha,{'remote':actual,'locals':set()})['locals'].add(local)
 manifests.append((p,d))
print('Unique source textures:',len(by_hash),flush=True)
def fetch(item):
 sha,record=item;dest=CACHE/(sha+'.png');webp=PUBLIC/(sha+'.webp')
 if not dest.exists() or hashlib.sha256(dest.read_bytes()).hexdigest()!=sha:
  data=get(f'https://huggingface.co/datasets/nvidia/simready-assets/resolve/{REV}/{record["remote"]}')
  if hashlib.sha256(data).hexdigest()!=sha:raise ValueError('Source checksum mismatch '+record['remote'])
  dest.write_bytes(data)
 if not webp.exists():
  with Image.open(dest) as im:
   rgb=im.convert('RGB');rgb.thumbnail((2048,2048),Image.Resampling.LANCZOS);rgb.save(webp,'WEBP',lossless=True,method=4)
   with Image.open(webp) as decoded:
    if ImageChops.difference(rgb,decoded.convert('RGB')).getbbox():raise ValueError('Lossless texture mismatch '+sha)
 for name in record['locals']:
  local=Path(name);local.parent.mkdir(parents=True,exist_ok=True)
  if not local.exists():local.hardlink_to(dest)
 print('TEXTURE',record['remote'].split('/')[-1],flush=True)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(fetch,by_hash.items()))
used=set()
for p,d in manifests:
 for material in d['materials'].values():
  for role,tex in material['textures'].items():
   if not tex or role=='normal':continue
   tiles=sorted(tex['tiles'],key=lambda tile:tile['udim'])
   if '<UDIM>' not in tex['file']:
    tex['publicFile']='color/'+tiles[0]['sha256']+'.webp';tex['atlas']={'columns':1,'rows':1}
   else:
    columns=max((t['udim']-1001)%10 for t in tiles)+1;rows=max((t['udim']-1001)//10 for t in tiles)+1
    digest=hashlib.sha256(json.dumps([(t['udim'],t['sha256']) for t in tiles]).encode()).hexdigest()
    target=PUBLIC/(digest+'.webp')
    if not target.exists():
     with Image.open(PUBLIC/(tiles[0]['sha256']+'.webp')) as first:width,height=first.size
     atlas=Image.new('RGB',(width*columns,height*rows))
     for tile in tiles:
      with Image.open(CACHE/(tile['sha256']+'.png')) as image:
       if min(image.size)<=0:raise ValueError('Invalid UDIM dimensions')
       x=(tile['udim']-1001)%10;y=(tile['udim']-1001)//10
       tile_image=image.convert('RGB');tile_image.thumbnail((2048,2048),Image.Resampling.LANCZOS);atlas.paste(tile_image,(x*width,(rows-1-y)*height))
     atlas.save(target,'WEBP',lossless=True,method=4)
     with Image.open(target) as decoded:
      if ImageChops.difference(atlas,decoded.convert('RGB')).getbbox():raise ValueError('Atlas pixel mismatch')
    tex['publicFile']='color/'+target.name;tex['atlas']={'columns':columns,'rows':rows}
   used.add(tex['publicFile'])
 p.write_text(json.dumps(d,indent=2)+'\n')
if not sys.argv[1:]:
 for image in PUBLIC.glob('*.webp'):
  if 'color/'+image.name not in used:image.unlink()
provenance=PUBLIC/'provenance.json'
previous=json.loads(provenance.read_text()) if sys.argv[1:] and provenance.exists() else {}
previous.update({sha:{'source':r['remote'],'sourceSha256':sha,'encoding':'Source textures limited to 2048 pixels per tile with Lanczos; WebP encoding verified lossless against the resized RGB pixels'} for sha,r in by_hash.items()})
provenance.write_text(json.dumps(previous,indent=2)+'\n')
print('FINISHED',len(by_hash),'source textures;',len(used),'deduplicated browser images',flush=True)
