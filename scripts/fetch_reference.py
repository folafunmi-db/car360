#!/usr/bin/env python3
"""Download the pinned NVIDIA engine geometry/layers and license, omitting texture maps."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import time
from urllib.request import urlopen

REVISION='524747d9b5e1f21b5b18b56041788c01d745f1a1'
BASE=f'https://huggingface.co/datasets/nvidia/simready-assets/resolve/{REVISION}/engineAssembly_v6_engine_a01/'
FILES=['.metadata/LICENSE.txt','simready_usd/sm_engineAssembly_v6_engine_a01_01.usd']
FILES += ['simready_usd/payloads/'+p for p in ['base.usda','geometries.usd','materials.usda','instances.usda','instances_physx.usda','instances_mujoco.usda','instances_newton.usda','Physics/physics.usda']]
FILES += [f'simready_usd/payloads/{backend}/{mode}.usda' for backend in ['PhysX','MuJoCo','Newton'] for mode in ['enabled','disabled']]

def fetch(root, relative):
    path=root/relative;path.parent.mkdir(parents=True,exist_ok=True)
    if path.exists(): raise FileExistsError(f'Refusing to replace {path}; use a fresh output directory')
    temp=path.with_suffix(path.suffix+'.partial')
    for attempt in range(3):
        try:
            with urlopen(BASE+relative,timeout=180) as src,temp.open('wb') as dst:
                while chunk:=src.read(1024*1024):dst.write(chunk)
            temp.replace(path)
            print(relative, path.stat().st_size, flush=True)
            return
        except Exception:
            temp.unlink(missing_ok=True)
            if attempt==2:raise
            time.sleep(attempt+1)

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--out',required=True);args=a.parse_args()
    root=Path(args.out)
    if root.exists() and any(root.iterdir()):a.error('Use a new or empty output directory')
    root.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:list(pool.map(lambda p:fetch(root,p),FILES))
    (root/'source.json').write_text(__import__('json').dumps({'author':'NVIDIA','license':'CC BY 4.0','revision':REVISION,'url':BASE},indent=2)+'\n')
