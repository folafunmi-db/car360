"""Rebuild GLBs with authored colors/UVs while retaining all selection IDs and explanations."""
import concurrent.futures,json,shutil,struct,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];META=Path('/private/tmp/car360-source-materials');STAGE=Path('/private/tmp/car360-authored');STAGE.mkdir(exist_ok=True)
COMPRESSOR='/private/tmp/car360-npm-cache/_npx/5dd372e23156e673/node_modules/gltfpack/cli.js'
def rebuild(manifest):
 data=json.loads(manifest.read_text());key=data['id'];out=STAGE/key;out.mkdir(exist_ok=True)
 marker=out/'ready.json'
 if marker.exists():return
 original=json.loads((ROOT/'public/models'/key/'inventory.json').read_text())
 with (out/'conversion.log').open('w') as log:
  subprocess.run([sys.executable,str(ROOT/'scripts/prepare_usd.py'),data['entrypoint'],'--out',str(out),'--target-faces','1000000000','--source-materials',str(manifest)],check=True,stdout=log,stderr=subprocess.STDOUT)
  if key!='thermostat':
   subprocess.run(['node',COMPRESSOR,'-i',str(out/'model.glb'),'-o',str(out/'packed.glb'),'-cc','-noq','-kn','-km','-ke','-tr'],check=True,stdout=log,stderr=subprocess.STDOUT)
   shutil.move(out/'model.glb',out/'uncompressed.glb');shutil.move(out/'packed.glb',out/'model.glb')
  else:shutil.copyfile(out/'model.glb',out/'uncompressed.glb')
 fresh=json.loads((out/'inventory.json').read_text());old_parts={p['id']:p for p in original['parts']}
 packed=(out/'model.glb').read_bytes();length=struct.unpack_from('<I',packed,12)[0];document=json.loads(packed[20:20+length])
 packed_faces=sum(document['accessors'][primitive['indices']]['count']//3 for mesh in document['meshes'] for primitive in mesh['primitives'])
 if packed_faces!=fresh['displayFaces']:
  # Some exports contain authored degenerate triangles. Keep the exact source
  # topology rather than accepting optimizer cleanup as a lossless rebuild.
  shutil.copyfile(out/'uncompressed.glb',out/'model.glb')
  fresh['changes']+=' Uncompressed delivery retains authored triangles removed by the optimizer.'
 if set(old_parts)!={p['id'] for p in fresh['parts']}:raise ValueError(key+': selection IDs changed')
 if original['displayFaces']!=fresh['displayFaces']:raise ValueError(key+': triangle counts changed')
 for p in fresh['parts']:
  old=old_parts[p['id']]
  if p['bounds']!=old['bounds']:raise ValueError(key+': source bounds changed '+p['id'])
  for field in ['label','description','confidence','explode']:p[field]=old[field]
 for field in ['title','sourceUrl','revision','author','license','catalogImportVersion']:
  if field in original:fresh[field]=original[field]
 fresh['changes']=fresh['changes']+' Source color textures are limited to 1024 pixels per tile for the browser and encoded losslessly after resizing. Source material normal maps and authored physics/rigs are omitted.'
 (out/'inventory.json').write_text(json.dumps(fresh,indent=2)+'\n')
 marker.write_text(json.dumps({'id':key,'regions':fresh['islandCount'],'faces':fresh['displayFaces']}))
 print('AUTHORED MATERIALS',key,flush=True)
if __name__=='__main__':
 import argparse
 ap=argparse.ArgumentParser();ap.add_argument('--publish',action='store_true');ap.add_argument('ids',nargs='*');args=ap.parse_args()
 manifests=[p for p in META.glob('*.json') if not args.ids or p.stem in args.ids]
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(rebuild,manifests))
 if args.publish:
  for manifest in manifests:
   key=manifest.stem;out=STAGE/key
   # Browser files use web-relative URLs; Blender keeps the uncompressed staging file.
   b=(out/'model.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];doc=json.loads(b[20:20+n])
   for image in doc.get('images',[]):
    path=Path(image['uri']);parts=path.parts;index=parts.index('textures');image['uri']='../../'+'/'.join(parts[index:])
   encoded=json.dumps(doc,separators=(',',':')).encode();encoded+=b' '*(-len(encoded)%4);tail=b[20+n:]
   result=struct.pack('<4sIII4s',b'glTF',2,20+len(encoded)+len(tail),len(encoded),b'JSON')+encoded+tail
   dest=ROOT/'public/models'/key;temporary=dest/'model.new.glb';temporary.write_bytes(result);temporary.replace(dest/'model.glb');shutil.copyfile(out/'inventory.json',dest/'inventory.new.json');(dest/'inventory.new.json').replace(dest/'inventory.json')
  print('PUBLISHED',len(manifests),'source-colored models',flush=True)
