#!/usr/bin/env python3
"""Convert static polygon USD geometry into inspectable GLB islands and provenance JSON.
Dependencies: usd-core numpy scipy fast-simplification mapbox-earcut. Optional source material/texture export; physics omitted.
"""
import argparse
import json
from pathlib import Path
import struct
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import fast_simplification
import mapbox_earcut
from pxr import Usd, UsdGeom, UsdShade, UsdUtils


def finish(name):
    """Representative linear PBR values, keyed by source material identity."""
    n = name.lower()
    color, metal, rough = [.38, .4, .42], .8, .38
    if 'orange' in n or 'orande' in n: color, metal, rough = [.75, .30, .045], .35, .48
    elif 'painted' in n and 'blue' in n: color, metal, rough = [.08, .10, .64], .35, .40
    elif 'painted' in n and 'black' in n: color, metal, rough = [.018, .020, .024], .35, .45
    elif 'copper' in n: color, rough = [.45, .20, .10], .3
    elif 'bronze' in n: color = [.4, .23, .09]
    elif 'gold' in n: color, metal, rough = [.62, .40, .10], 1, .22
    elif 'chrome' in n: color, metal, rough = [.65, .68, .72], 1, .16
    elif 'white' in n: color, metal, rough = [.72, .72, .70], 0 if 'plastic' in n else .15, .65
    elif 'paintedworn' in n: color, metal, rough = [.24, .25, .26], .35, .58
    elif 'rubber' in n: color, metal, rough = [.018, .020, .023], 0, .74
    elif 'plastic' in n:
        color, metal, rough = [.024, .024, .024], 0, .37
        if 'red' in n: color = [.24, .025, .029]
        elif 'yellow' in n: color = [.65, .46, .035]
        elif 'blue' in n: color = [.035, .06, .38]
        elif 'green' in n: color = [.035, .22, .08]
        elif 'brown' in n: color = [.20, .09, .035]
        elif 'gray' in n: color = [.24, .25, .27]
    elif 'metal' in n and 'black' in n: color, metal, rough = [.022,.024,.028], .7, .3
    elif 'glossy' in n: rough = .24
    return {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': color+[1], 'metallicFactor': metal, 'roughnessFactor': rough}, 'doubleSided': True}


class GLB:
    def __init__(self):
        self.data = bytearray()
        self.doc = {'asset': {'version': '2.0', 'generator': 'assembly-explainer'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'bufferViews': [], 'accessors': []}
    def accessor(self, a, kind, target):
        a = np.ascontiguousarray(a)
        while len(self.data) % 4: self.data.append(0)
        offset = len(self.data); self.data.extend(a.tobytes())
        vi = len(self.doc['bufferViews'])
        self.doc['bufferViews'].append({'buffer': 0, 'byteOffset': offset, 'byteLength': a.nbytes, 'target': target})
        v = {'bufferView': vi, 'componentType': 5126 if a.dtype == np.float32 else 5125, 'count': len(a), 'type': kind}
        if kind == 'VEC3': v.update(min=a.min(0).tolist(), max=a.max(0).tolist())
        self.doc['accessors'].append(v)
        return len(self.doc['accessors'])-1
    def write(self, path):
        self.doc['buffers'] = [{'byteLength': len(self.data)}]
        js = json.dumps(self.doc, separators=(',', ':')).encode()
        js += b' ' * (-len(js) % 4)
        self.data.extend(b'\0' * (-len(self.data) % 4))
        size = 12 + 8 + len(js) + 8 + len(self.data)
        path.write_bytes(struct.pack('<4sII', b'glTF', 2, size)+struct.pack('<I4s', len(js), b'JSON')+js+struct.pack('<I4s',len(self.data),b'BIN\0')+self.data)


def convert(source, out, target_faces=600000, overrides=None, source_materials=None):
    source = Path(source).resolve(); out = Path(out); out.mkdir(parents=True, exist_ok=True)
    layers, assets, unresolved = UsdUtils.ComputeAllDependencies(str(source))
    # Texture/MDL dependencies are deliberately omitted; missing USD layers cannot be ignored.
    missing = [str(x) for x in unresolved if str(x).lower().endswith(('.usd','.usda','.usdc','.usdz'))]
    if missing: raise ValueError('Missing USD composition dependencies: '+', '.join(missing))
    stage = Usd.Stage.Open(str(source))
    units = UsdGeom.GetStageMetersPerUnit(stage); up = str(UsdGeom.GetStageUpAxis(stage))
    if up not in ('Y', 'Z'): raise ValueError('Unsupported up axis: '+up)
    xforms = UsdGeom.XformCache()
    source_meshes = []
    topology_cleanup = []
    for p in Usd.PrimRange(stage.GetPseudoRoot(), Usd.TraverseInstanceProxies()):
        if not p.IsA(UsdGeom.Mesh): continue
        if UsdGeom.Imageable(p).ComputeVisibility() == UsdGeom.Tokens.invisible: continue
        mesh = UsdGeom.Mesh(p)
        counts = np.asarray(mesh.GetFaceVertexCountsAttr().Get())
        if np.any(counts < 3): raise ValueError('Degenerate face: '+str(p.GetPath()))
        points = np.asarray(mesh.GetPointsAttr().Get(), dtype=np.float64)
        matrix = np.asarray(xforms.GetLocalToWorldTransform(p))
        points = (np.c_[points, np.ones(len(points))] @ matrix)[:, :3] * units
        if up == 'Z': points = points[:, [0, 2, 1]] * [1, 1, -1]
        if not np.isfinite(points).all(): raise ValueError('Non-finite geometry')
        raw_indices = np.asarray(mesh.GetFaceVertexIndicesAttr().Get(), dtype=np.int64)
        triangles, source_faces, triangle_corners = [], [], []
        cursor = 0
        for face_id, count in enumerate(counts):
            polygon = raw_indices[cursor:cursor+count]; cursor += count
            if count == 3:
                local_triangles = np.array([[0,1,2]])
            else:
                xyz = points[polygon]
                unique_corners = len(np.unique(xyz,axis=0))
                if unique_corners < 3:
                    topology_cleanup.append({'sourcePrim':str(p.GetPath()),'sourceFace':face_id,'reason':'zero-area polygon with fewer than three distinct positions','corners':int(count)})
                    continue
                normal = np.sum(np.cross(xyz, np.roll(xyz,-1,axis=0)),axis=0)
                axis = int(np.argmax(np.abs(normal)))
                xy = np.ascontiguousarray(np.delete(xyz,axis,axis=1),dtype=np.float64)
                local_triangles = mapbox_earcut.triangulate_float64(xy,np.array([count],dtype=np.uint32)).reshape(-1,3)
                if len(local_triangles) != count-2:
                    polygon_area = abs(np.sum(xy[:,0]*np.roll(xy[:,1],-1)-xy[:,1]*np.roll(xy[:,0],-1)))*.5
                    a = xy[local_triangles[:,1]]-xy[local_triangles[:,0]]
                    b = xy[local_triangles[:,2]]-xy[local_triangles[:,0]]
                    triangle_area = np.sum(np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]))*.5
                    if unique_corners < count and len(local_triangles)==unique_corners-2 and np.isclose(polygon_area,triangle_area,rtol=1e-7,atol=1e-14):
                        topology_cleanup.append({'sourcePrim':str(p.GetPath()),'sourceFace':face_id,'reason':'redundant coincident polygon corners removed; projected surface area preserved','corners':int(count),'triangles':int(len(local_triangles))})
                    elif count == 4 and unique_corners == 4:
                        # Some source quads are warped or cross in the dominant
                        # projection. Ear clipping can omit a corner there. Use
                        # the authored corner order for both triangles instead
                        # of dropping geometry or silently accepting one triangle.
                        local_triangles = np.array([[0,1,2],[0,2,3]])
                        topology_cleanup.append({'sourcePrim':str(p.GetPath()),'sourceFace':face_id,'reason':'warped or non-simple projected quad tessellated as an authored-corner fan; all four source corners retained','corners':4,'triangles':2})
                    else: raise ValueError('Polygon triangulation failed: '+str(p.GetPath())+' face '+str(face_id))
            triangles.extend(polygon[local_triangles]); source_faces.extend([face_id]*len(local_triangles)); triangle_corners.extend(cursor-count+local_triangles)
        faces = np.asarray(triangles,dtype=np.int64)
        source_faces = np.asarray(source_faces,dtype=np.int64)
        triangle_corners = np.asarray(triangle_corners,dtype=np.int64)
        authored_normals = mesh.GetNormalsAttr().Get()
        corner_normals = None
        if authored_normals is not None and len(authored_normals):
            normals = np.asarray(authored_normals,dtype=np.float64)
            interpolation = str(mesh.GetNormalsInterpolation())
            if interpolation == 'faceVarying': corner_normals = normals[triangle_corners]
            elif interpolation in ('vertex','varying'): corner_normals = normals[faces]
            elif interpolation == 'uniform': corner_normals = np.repeat(normals[source_faces,None,:],3,axis=1)
            elif interpolation == 'constant': corner_normals = np.broadcast_to(normals[0],(len(faces),3,3)).copy()
            if corner_normals is not None:
                corner_normals = corner_normals @ np.linalg.inv(matrix[:3,:3]).T
                if up == 'Z': corner_normals = corner_normals[:,:,[0,2,1]] * [1,1,-1]
                corner_normals /= np.maximum(np.linalg.norm(corner_normals,axis=2,keepdims=True),1e-20)
        # Bake winding changes from reflected transforms or left-handed authored topology.
        if (np.linalg.det(matrix[:3,:3]) < 0) != (mesh.GetOrientationAttr().Get() == UsdGeom.Tokens.leftHanded):
            faces = faces[:, [0,2,1]]
            triangle_corners = triangle_corners[:,[0,2,1]]
            if corner_normals is not None: corner_normals = corner_normals[:,[0,2,1],:]
        bound, _ = UsdShade.MaterialBindingAPI(p).ComputeBoundMaterial()
        materials = [str(bound.GetPrim().GetName()) if bound else 'unassigned']
        face_mat = np.zeros(len(counts), dtype=np.int32)
        assigned = np.zeros(len(counts),dtype=bool)
        for subset in UsdGeom.Subset.GetAllGeomSubsets(mesh):
            if subset.GetFamilyNameAttr().Get() != 'materialBind': continue
            ids = np.asarray(subset.GetIndicesAttr().Get(),dtype=np.int64)
            if np.any(assigned[ids]): raise ValueError('Overlapping material subsets')
            assigned[ids]=True
            mat, rel = UsdShade.MaterialBindingAPI(subset.GetPrim()).ComputeBoundMaterial()
            name = str(mat.GetPrim().GetName()) if mat else str(subset.GetPrim().GetName())
            materials.append(name); face_mat[ids] = len(materials)-1
        face_mat = face_mat[source_faces]
        source_meshes.append((str(p.GetPath()),points,faces,face_mat,materials,corner_normals,mesh,triangle_corners,source_faces))
    if not source_meshes: raise ValueError('No visible Mesh geometry')
    original_total = sum(len(m[2]) for m in source_meshes)
    ratio = min(1, target_faces / original_total)
    glb = GLB(); mat_ids = {}; islands = []; rendered_total = 0
    authored = None
    if source_materials:
        from source_materials import SourceMaterials
        authored = SourceMaterials(source_materials,out,glb)
    for mesh_index, (path, points, faces, face_mat, material_names, corner_normals, source_mesh, triangle_corners, source_faces) in enumerate(source_meshes):
        uv_cache = {}
        # Exact-position welding only; do not merge nearly-touching mechanical parts.
        _, inv = np.unique(points, axis=0, return_inverse=True)
        welded_faces = inv[faces]
        edges = np.concatenate([welded_faces[:,[0,1]], welded_faces[:,[1,2]]])
        graph = coo_matrix((np.ones(len(edges),dtype=np.uint8),(edges[:,0],edges[:,1])),shape=(inv.max()+1,)*2)
        _, labels = connected_components(graph, directed=False)
        face_labels = labels[welded_faces[:,0]]
        unique, first = np.unique(face_labels,return_index=True)
        unique = unique[np.argsort(first)]
        order = np.argsort(face_labels,kind='stable')
        # Build lookup once; avoids one complete mesh scan per island.
        ids_by_label = np.split(order, np.flatnonzero(np.diff(face_labels[order]))+1)
        lookup = {face_labels[ids[0]]: ids for ids in ids_by_label}
        print(f'{path}: {len(faces):,} triangles; {len(unique)} exact-position islands',flush=True)
        for island_index, label in enumerate(unique):
            ids = lookup[label]; island_id = f'mesh{mesh_index+1:02}-island{island_index+1:04}'
            used = np.unique(faces[ids]); xyz = points[used]
            lo, hi = xyz.min(0), xyz.max(0); center = (lo+hi)*.5
            primitives=[]; names=[]; kept=0
            for mat_index in np.unique(face_mat[ids]):
                group_ids = ids[face_mat[ids]==mat_index]
                indices = faces[group_ids]; vertex_ids, local = np.unique(indices,return_inverse=True)
                vertices = points[vertex_ids]; triangles = local.reshape(-1,3)
                goal = max(12, int(len(triangles)*ratio))
                if corner_normals is not None:
                    # Retain geometry and deduplicate POSITION + authored corner NORMAL pairs.
                    # Never smooth CAD seams or decimate authored-normal surfaces.
                    corners = np.c_[points[indices.reshape(-1)],corner_normals[group_ids].reshape(-1,3)].astype(np.float32)
                    unique_corners, local = np.unique(corners,axis=0,return_inverse=True)
                    vertices = unique_corners[:,:3]
                    normals = unique_corners[:,3:]
                    triangles = local.reshape(-1,3).astype(np.uint32)
                else:
                    if goal < len(triangles):
                        vertices,triangles=fast_simplification.simplify(vertices,triangles,target_count=goal,agg=5)
                    if not len(triangles): raise ValueError('Simplifier removed an entire material region')
                    vertices=np.asarray(vertices,dtype=np.float32)
                    triangles=np.asarray(triangles,dtype=np.uint32)
                    normals=np.zeros_like(vertices)
                    cross=np.cross(vertices[triangles[:,1]]-vertices[triangles[:,0]],vertices[triangles[:,2]]-vertices[triangles[:,0]])
                    for k in range(3): np.add.at(normals,triangles[:,k],cross)
                    norm=np.linalg.norm(normals,axis=1);normals/=np.maximum(norm[:,None],1e-20)
                    normals[norm < 1e-20] = [0,1,0]
                name=material_names[mat_index];names.append(name)
                uv = None
                if authored and authored.mapping(name):
                    mapping = authored.mapping(name);varname = mapping['mapping']['varname']
                    if varname not in uv_cache:
                        primvar = UsdGeom.PrimvarsAPI(source_mesh).GetPrimvar(varname)
                        if not primvar or not primvar.HasValue():raise ValueError('Missing source UV set '+varname+' on '+path)
                        values = np.asarray(primvar.ComputeFlattened(),dtype=np.float64)
                        interpolation = str(primvar.GetInterpolation())
                        if interpolation=='faceVarying':uv_cache[varname]=values[triangle_corners]
                        elif interpolation in ('vertex','varying'):uv_cache[varname]=values[faces]
                        elif interpolation=='uniform':uv_cache[varname]=np.repeat(values[source_faces,None,:],3,axis=1)
                        elif interpolation=='constant':uv_cache[varname]=np.broadcast_to(values[0],(len(faces),3,2)).copy()
                        else:raise ValueError('Unsupported UV interpolation '+interpolation)
                    # Winding correction also applies to corner UVs.
                    source_uv=uv_cache[varname][group_ids]
                    # Faces/normals above already follow the corrected winding.
                    # The triangulated source corner list is corrected alongside faces.
                    source_uv=authored.uv(name,source_uv)
                    if len(triangles)!=len(group_ids):raise ValueError('Textured source geometry cannot be simplified')
                    corner_values=np.c_[vertices[triangles.reshape(-1)],normals[triangles.reshape(-1)],source_uv.reshape(-1,2)]
                    unique_values,local=np.unique(corner_values,axis=0,return_inverse=True)
                    vertices=unique_values[:,:3].astype(np.float32);normals=unique_values[:,3:6].astype(np.float32);uv=unique_values[:,6:8].astype(np.float32);triangles=local.reshape(-1,3).astype(np.uint32)
                if name not in mat_ids:
                    mat_ids[name]=len(glb.doc['materials']);glb.doc['materials'].append(authored.material(name) if authored else finish(name))
                primitives.append({'attributes':{'POSITION':glb.accessor(vertices,'VEC3',34962),'NORMAL':glb.accessor(normals,'VEC3',34962)},'indices':glb.accessor(triangles.reshape(-1),'SCALAR',34963),'material':mat_ids[name]})
                if uv is not None:primitives[-1]['attributes']['TEXCOORD_0']=glb.accessor(uv,'VEC2',34962)
                kept+=len(triangles)
            record={'id':island_id,'label':f'Island {len(islands)+1:03}', 'sourcePrim':path, 'sourceIsland':island_index+1, 'confidence':'geometric', 'description':'Disconnected geometry extracted from the source mesh. Mechanical identity and removal direction have not been verified.', 'materials':names,'center':center.tolist(),'bounds':[lo.tolist(),hi.tolist()],'originalFaces':len(ids),'displayFaces':kept}
            if overrides and island_id in overrides:
                for key in ('label','description','confidence','explode'):
                    if key in overrides[island_id]: record[key]=overrides[island_id][key]
            islands.append(record);rendered_total+=kept
            mi=len(glb.doc['meshes']);glb.doc['meshes'].append({'name':island_id,'primitives':primitives})
            ni=len(glb.doc['nodes']);glb.doc['nodes'].append({'name':island_id,'mesh':mi,'extras':{'islandId':island_id}});glb.doc['scenes'][0]['nodes'].append(ni)
    all_points=np.concatenate([m[1] for m in source_meshes]);lo,hi=all_points.min(0),all_points.max(0)
    center=(lo+hi)*.5;span=float(max(hi-lo))
    for part in islands:
        direction=np.array(part['center'])-center
        norm=float(np.linalg.norm(direction))
        # An inspection layout, never a service/disassembly order.
        offset=direction/max(norm,span*.12)*span*.62
        part.setdefault('explode',offset.tolist())
    inventory={'topologyCleanup':topology_cleanup,'title':'Assembly explorer','subtitle':'The original geometry, taken apart.','sourceFile':source.name,'sourceUrl':'','author':'','license':'','revision':'','sourceUpAxis':up,'sourceMetersPerUnit':units,'displayUpAxis':'Y','displayUnits':'metres','sourceMeshes':len(source_meshes),'originalFaces':original_total,'displayFaces':rendered_total,'islandCount':len(islands),'bounds':[lo.tolist(),hi.tolist()],'materials':list(mat_ids),'changes':'Polygon faces triangulated with projected ear clipping; world transforms baked; Y-up metres; exact-position connected-island separation; authored corner normals and source triangles retained where normals are authored; only geometry without authored normals may be simplified with recomputed normals; representative constant PBR finishes. Textures and physics omitted. Explosion is an illustrative radial layout, not a verified removal sequence.','parts':islands}
    if authored:
        inventory['materialSourceMode']='authored USD Preview Surface'
        inventory['sourceMaterials']=authored.provenance()
        inventory['changes']='Source triangle geometry, authored corner normals, source material assignments, indexed UV seams, source base colors, source-derived color textures and roughness/metallic maps retained; UV transforms baked and UDIM tiles atlased. Texture resolution follows the supplied manifest. Normal maps, physics and rigs omitted; explosions remain illustrative.'
    if topology_cleanup: inventory['changes'] += ' '+str(len(topology_cleanup))+' source polygon tessellation or cleanup records: collapsed zero-area faces may be omitted, redundant coincident corners removed where projected area is preserved, and warped or non-simple projected quads tessellated using all authored corners. See topologyCleanup for exact source face records.'
    glb.write(out/'model.glb');(out/'inventory.json').write_text(json.dumps(inventory,indent=2)+'\n')
    print(json.dumps({'islands':len(islands),'originalFaces':original_total,'displayFaces':rendered_total,'glbBytes':(out/'model.glb').stat().st_size}),flush=True)
    return inventory

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('source');a.add_argument('--out',required=True);a.add_argument('--target-faces',type=int,default=600000);a.add_argument('--map');a.add_argument('--source-materials')
    args=a.parse_args()
    if args.target_faces<=0:a.error('--target-faces must be positive')
    convert(args.source,args.out,args.target_faces,json.loads(Path(args.map).read_text()) if args.map else None,args.source_materials)
