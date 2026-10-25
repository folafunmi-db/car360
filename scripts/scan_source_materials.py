"""Read authored USD Preview Surface color/finish graphs for every catalog asset."""
import json,argparse
from pathlib import Path
from pxr import Usd,UsdShade
ROOT=Path(__file__).resolve().parents[1]
BASE={'engine':'engineAssembly_v6_engine_a01','v8':'engineAssembly_v8_engine_a01','v12':'engineAssembly_v12_engine_a01','brakes':'brakeSystem_brakes_assembly_a01','suspension':'suspension_strut_assembly_a01','alternator':'electricalSystem_alternator_a01'}
ASSETS=[{'id':k,'package':v} for k,v in BASE.items()]+json.loads((ROOT/'lib/additional-assets.json').read_text())
parser=argparse.ArgumentParser();parser.add_argument('--catalog',type=Path);parser.add_argument('ids',nargs='*');args=parser.parse_args()
if args.catalog:ASSETS=json.loads(args.catalog.read_text())
if args.ids:ASSETS=[asset for asset in ASSETS if asset['id'] in args.ids]
CACHE=Path('/private/tmp/car360-sources')
OUT=Path('/private/tmp/car360-source-materials');OUT.mkdir(exist_ok=True)
def value(shader,name,default):
 inp=shader.GetInput(name)
 result=inp.Get() if inp else None
 if result is None:return default
 if isinstance(result,(int,float,str,bool)):return result
 return list(result)
def texture(inp):
 if not inp or not inp.HasConnectedSource():return None
 src=inp.GetConnectedSource()[0];shader=UsdShade.Shader(src.GetPrim())
 if shader.GetIdAttr().Get()!='UsdUVTexture':raise ValueError('Unsupported texture graph '+str(shader.GetPath()))
 asset=shader.GetInput('file').Get()
 layer=shader.GetInput('file').GetAttr().GetPropertyStack()[0].layer.realPath
 local=(Path(layer).parent/asset.path).resolve()
 mapping={'scale':[1,1],'translation':[0,0],'rotation':0,'varname':'st'}
 st=shader.GetInput('st')
 if st and st.HasConnectedSource():
  uv=UsdShade.Shader(st.GetConnectedSource()[0].GetPrim())
  if uv.GetIdAttr().Get()=='UsdTransform2d':
   mapping.update(scale=value(uv,'scale',[1,1]),translation=value(uv,'translation',[0,0]),rotation=value(uv,'rotation',0))
   uv=UsdShade.Shader(uv.GetInput('in').GetConnectedSource()[0].GetPrim())
  if uv.GetIdAttr().Get()!='UsdPrimvarReader_float2':raise ValueError('Unsupported UV reader '+str(uv.GetPath()))
  mapping['varname']=value(uv,'varname','st')
 return {'file':str(local),'colorSpace':value(shader,'sourceColorSpace','auto'),'mapping':mapping,'scale':value(shader,'scale',[1,1,1,1]),'bias':value(shader,'bias',[0,0,0,0])}
for asset in ASSETS:
 package=asset['package'];folder=CACHE/package
 if asset['id']=='engine':folder=Path('/private/tmp/car360-engine-source')
 stages=list((folder/'simready_usd').glob('*.usd'))
 if len(stages)!=1:raise ValueError((asset['id'],stages))
 stage=Usd.Stage.Open(str(stages[0]));materials={}
 for prim in Usd.PrimRange(stage.GetPseudoRoot(),Usd.TraverseInstanceProxies()):
  if not prim.IsA(UsdShade.Material):continue
  material=UsdShade.Material(prim);source=material.ComputeSurfaceSource()
  if not source or not source[0]:continue
  shader=source[0]
  if shader.GetIdAttr().Get()!='UsdPreviewSurface':raise ValueError('No portable source shader '+str(prim.GetPath()))
  maps={key:texture(shader.GetInput(inp)) for key,inp in [('baseColor','diffuseColor'),('metallic','metallic'),('roughness','roughness'),('normal','normal')]}
  materials[str(prim.GetName())]={'sourcePrim':str(prim.GetPath()),'baseColor':value(shader,'diffuseColor',[.18,.18,.18]),'metallic':value(shader,'metallic',0),'roughness':value(shader,'roughness',.5),'opacity':value(shader,'opacity',1),'opacityThreshold':value(shader,'opacityThreshold',0),'textures':maps}
 data={'id':asset['id'],'package':package,'entrypoint':str(stages[0]),'materials':materials}
 (OUT/(asset['id']+'.json')).write_text(json.dumps(data,indent=2)+'\n')
 print(asset['id'],len(materials),'authored materials',flush=True)
