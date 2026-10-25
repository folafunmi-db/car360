"""Download and convert the requested NVIDIA catalog extension, preserving provenance.
Run with the conversion environment. Sources remain in /private/tmp; only browser assets enter public/.
"""
import argparse, concurrent.futures, json, os, shutil, subprocess, sys, time, urllib.request
from pathlib import Path
REV='524747d9b5e1f21b5b18b56041788c01d745f1a1'
BASE=f'https://huggingface.co/datasets/nvidia/simready-assets/resolve/{REV}/'
ROOT=Path(__file__).resolve().parents[1]
CACHE=Path('/private/tmp/car360-sources')
WORK=Path('/private/tmp/car360-import');WORK.mkdir(exist_ok=True)
ASSETS=json.loads((ROOT/'lib/additional-assets.json').read_text())

def get(url):
 for attempt in range(5):
  try:
   with urllib.request.urlopen(url,timeout=180) as r:return r.read()
  except Exception:
   if attempt==4:raise
   time.sleep(2**attempt)

def fetch_file(path):
 dest=CACHE/path
 if dest.exists() and dest.stat().st_size:return dest
 dest.parent.mkdir(parents=True,exist_ok=True)
 temp=dest.with_name(dest.name+'.download')
 temp.write_bytes(get(BASE+path));temp.replace(dest)
 return dest

def download(asset):
 key=asset['id'];package=asset['package'];listing=WORK/(key+'-files.json')
 if listing.exists():entries=json.loads(listing.read_text())
 else:
  url=f'https://huggingface.co/api/datasets/nvidia/simready-assets/tree/{REV}/{package}?recursive=true&limit=1000'
  entries=json.loads(get(url));listing.write_text(json.dumps(entries))
 paths=[e['path'] for e in entries if e['type']=='file' and '/source_assets/' not in e['path'] and (e['path'].endswith(('.usd','.usda','.usdc','LICENSE.txt')) or '/simready_usd/.thumbs/256x256/' in e['path'])]
 with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(fetch_file,paths))
 usd=[CACHE/p for p in paths if str(Path(p).parent)==package+'/simready_usd' and p.endswith(('.usd','.usda','.usdc'))]
 if len(usd)!=1:raise ValueError(f'{key}: ambiguous entrypoint: {usd}')
 out=ROOT/'public/models'/key;out.mkdir(parents=True,exist_ok=True)
 licenses=[CACHE/p for p in paths if p.endswith('LICENSE.txt')]
 if not licenses:
  # The repository license applies when no package-local copy is provided.
  license_path=fetch_file('LICENSE.txt');licenses=[license_path]
 shutil.copyfile(licenses[0],out/'LICENSE.txt')
 previews=[CACHE/p for p in paths if '/.thumbs/256x256/' in p and p.endswith('.png')]
 if not previews:raise ValueError(f'{key}: missing source preview')
 shutil.copyfile(previews[0],out/'thumbnail.png')
 (WORK/(key+'-entrypoint.txt')).write_text(str(usd[0]))
 print('DOWNLOADED',key,len(paths),'source files',flush=True)
 return key

def convert(asset):
 key=asset['id'];out=ROOT/'public/models'/key
 if (out/'inventory.json').exists() and (out/'model.glb').exists() and (out/'inventory.json').stat().st_size:
  d=json.loads((out/'inventory.json').read_text())
  if d.get('catalogImportVersion')==1:return key
 source=(WORK/(key+'-entrypoint.txt')).read_text()
 raw=WORK/(key+'-raw');raw.mkdir(exist_ok=True)
 log=WORK/(key+'-conversion.log')
 with log.open('w') as f:
  subprocess.run([sys.executable,str(ROOT/'scripts/prepare_usd.py'),source,'--out',str(raw),'--target-faces','1000000000'],stdout=f,stderr=subprocess.STDOUT,check=True,cwd=ROOT)
  compressor=os.environ.get('CAR360_GLTFPACK','/private/tmp/car360-npm-cache/_npx/5dd372e23156e673/node_modules/gltfpack/cli.js')
  if key == 'thermostat':
   # gltfpack removes two degenerate source triangles in this model.
   # Its small uncompressed GLB preserves the complete authored topology.
   shutil.copyfile(raw/'model.glb',out/'model.glb')
  else:
   subprocess.run(['node',compressor,'-i',str(raw/'model.glb'),'-o',str(out/'model.glb'),'-cc','-noq','-kn','-km','-ke'],stdout=f,stderr=subprocess.STDOUT,check=True,cwd=ROOT)
 d=json.loads((raw/'inventory.json').read_text())
 d.update(title=asset['title'],author='NVIDIA',license='CC BY 4.0',revision=REV,sourceUrl=f'https://huggingface.co/datasets/nvidia/simready-assets/tree/{REV}/{asset["package"]}',catalogImportVersion=1)
 d['changes']+=(' Uncompressed GLB retains source degenerate triangles that the optimizer would otherwise remove.' if key == 'thermostat' else ' Lossless meshopt compression with quantization disabled; source triangles retained after recorded topology cleanup.')+' No internal mechanism or service-part identities inferred from disconnected islands.'
 for p in d['parts']:
  if len(d['parts'])==1:
   p.update(label=asset['title'],confidence='source package',description=asset['function']+' '+asset['principle']+' This selection covers the complete visible source mesh; hidden internals are not inferred.')
  else:
   p.update(label=f'{asset["title"]} · region {p["sourceIsland"]:03} ({p["id"].split("-")[0]})',description='This is a disconnected region of the NVIDIA '+asset['title'].lower()+' asset. '+asset['function']+' Its individual mechanical identity is not independently verified; one physical part may span several regions.')
 (out/'inventory.json').write_text(json.dumps(d,indent=2)+'\n')
 print('CONVERTED',key,d['islandCount'],'regions',d['displayFaces'],'triangles',round((out/'model.glb').stat().st_size/1e6,2),'MB',flush=True)
 return key

if __name__=='__main__':
 ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--phase',choices=['download','convert'],required=True);ap.add_argument('--workers',type=int,default=3);ap.add_argument('--catalog',type=Path);ap.add_argument('ids',nargs='*');args=ap.parse_args()
 if args.catalog:ASSETS=json.loads(args.catalog.read_text())
 selected=[a for a in ASSETS if not args.ids or a['id'] in args.ids]
 failures=[]
 with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
  jobs={pool.submit(download if args.phase=='download' else convert,a):a for a in selected}
  for future in concurrent.futures.as_completed(jobs):
   try:future.result()
   except Exception as e:
    failures.append({'id':jobs[future]['id'],'error':str(e)});print('FAILED',jobs[future]['id'],str(e),flush=True)
 (WORK/(args.phase+'-failures.json')).write_text(json.dumps(failures,indent=2))
 print('FINISHED',args.phase,len(selected)-len(failures),'successes;',len(failures),'failures',flush=True)
 if failures:sys.exit(1)
