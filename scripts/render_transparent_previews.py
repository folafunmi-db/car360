"""Render real source geometry to transparent previews with Blender (no image cutouts)."""
import bpy,json,math,struct,sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parents[1]
ids=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
models=sorted((ROOT/'public/models').iterdir())
for folder in models:
 if not folder.is_dir() or (ids and folder.name not in ids):continue
 key=folder.name
 raw=Path('/private/tmp/car360-authored')/key/'uncompressed.glb'
 if not raw.exists():raw=Path('/private/tmp/car360-import')/(key+'-raw/model.glb')
 if not raw.exists():raw=Path('/private/tmp')/('car360-'+key+'-uncompressed.glb')
 if not raw.exists():raise RuntimeError('Missing original conversion geometry: '+key)
 bpy.ops.wm.read_factory_settings(use_empty=True)
 scene=bpy.context.scene
 scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True
 scene.render.resolution_x=320;scene.render.resolution_y=224;scene.render.resolution_percentage=100
 scene.render.film_transparent=True
 scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA'
 scene.render.image_settings.color_depth='8'
 scene.world=bpy.data.worlds.new('Studio world');scene.world.use_nodes=True
 scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.65,.65,.65,1)
 scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.45
 bpy.ops.import_scene.gltf(filepath=str(raw))
 # Use exactly the same source base-color inputs and UV textures as the model.
 scene.view_settings.view_transform='Standard'
 for material in bpy.data.materials:
  if not material.use_nodes:continue
  nodes=material.node_tree.nodes;links=material.node_tree.links
  shader=next((node for node in nodes if node.type=='BSDF_PRINCIPLED'),None)
  if not shader:continue
  color=shader.inputs['Base Color'];source=color.links[0].from_socket if color.is_linked else None;constant=tuple(color.default_value)
  alpha=shader.inputs['Alpha'];alpha_source=alpha.links[0].from_socket if alpha.is_linked else None;opacity=alpha.default_value
  output=next((node for node in nodes if node.type=='OUTPUT_MATERIAL'),None)
  for link in list(output.inputs['Surface'].links):links.remove(link)
  emission=nodes.new('ShaderNodeEmission');geometry=nodes.new('ShaderNodeNewGeometry')
  dot=nodes.new('ShaderNodeVectorMath');dot.operation='DOT_PRODUCT';dot.inputs[1].default_value=(.3,-.6,.75)
  absolute=nodes.new('ShaderNodeMath');absolute.operation='ABSOLUTE'
  light=nodes.new('ShaderNodeMath');light.operation='MULTIPLY_ADD';light.inputs[1].default_value=.15;light.inputs[2].default_value=.85
  tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1
  if source:links.new(source,tint.inputs[1])
  else:tint.inputs[1].default_value=constant
  links.new(geometry.outputs['True Normal'],dot.inputs[0]);links.new(dot.outputs['Value'],absolute.inputs[0]);links.new(absolute.outputs[0],light.inputs[0]);links.new(light.outputs[0],tint.inputs[2]);links.new(tint.outputs[0],emission.inputs['Color'])
  if alpha_source or opacity<1:
   transparent=nodes.new('ShaderNodeBsdfTransparent');mix=nodes.new('ShaderNodeMixShader')
   if alpha_source:links.new(alpha_source,mix.inputs[0])
   else:mix.inputs[0].default_value=opacity
   links.new(transparent.outputs[0],mix.inputs[1]);links.new(emission.outputs[0],mix.inputs[2]);links.new(mix.outputs[0],output.inputs['Surface'])
  else:links.new(emission.outputs[0],output.inputs['Surface'])
 meshes=[o for o in scene.objects if o.type=='MESH']
 corners=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box]
 low=Vector(tuple(min(p[i] for p in corners) for i in range(3)))
 high=Vector(tuple(max(p[i] for p in corners) for i in range(3)))
 center=(low+high)*.5;span=max(high-low)
 camera_data=bpy.data.cameras.new('Preview camera');camera=bpy.data.objects.new('Preview camera',camera_data);scene.collection.objects.link(camera)
 camera.location=center+Vector((1.4,-1.8,1.15)).normalized()*span*3
 camera.rotation_euler=(center-camera.location).to_track_quat('-Z','Y').to_euler()
 camera_data.type='ORTHO'
 # Project bounds onto camera axes before choosing the orthographic scale.
 rotation=camera.rotation_euler.to_matrix().transposed()
 projected=[rotation@(p-center) for p in corners]
 width=max(p.x for p in projected)-min(p.x for p in projected)
 height=max(p.y for p in projected)-min(p.y for p in projected)
 aspect=scene.render.resolution_x/scene.render.resolution_y
 camera_data.ortho_scale=max(width,height*aspect)*1.16
 camera_data.clip_start=max(.0001,span/10000);camera_data.clip_end=span*100
 scene.camera=camera
 scene.render.filepath=str(folder/'preview.png')
 bpy.ops.render.render(write_still=True)
 print('TRANSPARENT PREVIEW',key,flush=True)
