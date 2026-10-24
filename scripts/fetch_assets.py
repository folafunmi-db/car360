"""Fetch pinned NVIDIA USD composition (textures excluded) and original licensing."""
import argparse, json, time
from pathlib import Path
from urllib.request import urlopen
from concurrent.futures import ThreadPoolExecutor
REV='524747d9b5e1f21b5b18b56041788c01d745f1a1'
BASE=f'https://huggingface.co/datasets/nvidia/simready-assets/resolve/{REV}/'
ASSETS={'v8':'engineAssembly_v8_engine_a01','v12':'engineAssembly_v12_engine_a01','brakes':'brakeSystem_brakes_assembly_a01','suspension':'suspension_strut_assembly_a01','alternator':'electricalSystem_alternator_a01'}
root=Path('/private/tmp/car360-sources')
def fetch(path):
    dest=root/path;dest.parent.mkdir(parents=True,exist_ok=True)
    if dest.exists():return
    for attempt in range(3):
        try:
            with urlopen(BASE+path,timeout=180) as r: dest.write_bytes(r.read())
            print(path,dest.stat().st_size,flush=True);return
        except Exception:
            if attempt==2:raise
            time.sleep(1+attempt)
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('assets',nargs='*',metavar='ASSET',help='Asset keys: '+', '.join(ASSETS))
args=parser.parse_args()
if any(key not in ASSETS for key in args.assets): parser.error('Unknown asset; choose from '+', '.join(ASSETS))
for key in args.assets or ASSETS:
    package=ASSETS[key]
    url=f'https://huggingface.co/api/datasets/nvidia/simready-assets/tree/{REV}/{package}?recursive=true&limit=1000'
    with urlopen(url) as r: entries=json.load(r)
    paths=[e['path'] for e in entries if e['type']=='file' and (e['path'].endswith(('.usd','.usda','LICENSE.txt')) or '/simready_usd/.thumbs/256x256/' in e['path']) and '/source_assets/' not in e['path']]
    print(key,len(paths),'files',flush=True)
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(fetch,paths))
