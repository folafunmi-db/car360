"""Regression checks for real-world USD polygon topology (conversion environment required)."""
import importlib.util, json, tempfile, unittest
from pathlib import Path
from pxr import Usd, UsdGeom
spec=importlib.util.spec_from_file_location('prepare_usd',Path(__file__).parents[1]/'scripts/prepare_usd.py')
converter=importlib.util.module_from_spec(spec);spec.loader.exec_module(converter)

class TessellationTests(unittest.TestCase):
 def convert_quad(self,points):
  with tempfile.TemporaryDirectory() as temp:
   root=Path(temp);source=root/'quad.usda'
   stage=Usd.Stage.CreateNew(str(source));UsdGeom.SetStageMetersPerUnit(stage,1);UsdGeom.SetStageUpAxis(stage,'Y')
   mesh=UsdGeom.Mesh.Define(stage,'/Quad');mesh.CreatePointsAttr(points);mesh.CreateFaceVertexCountsAttr([4]);mesh.CreateFaceVertexIndicesAttr([0,1,2,3]);mesh.CreateNormalsAttr([(0,0,1)]*4);mesh.SetNormalsInterpolation('faceVarying');stage.GetRootLayer().Save()
   inventory=converter.convert(source,root/'out',1000)
   self.assertEqual(inventory['originalFaces'],2);self.assertEqual(inventory['displayFaces'],2)
   self.assertEqual(inventory['bounds'],[[0,0,0],[1,1,0]])
   self.assertTrue((root/'out/model.glb').stat().st_size>0)
   return inventory
 def test_simple_quad_keeps_two_triangles_without_repair(self):
  inventory=self.convert_quad([(0,0,0),(1,0,0),(1,1,0),(0,1,0)])
  self.assertEqual(inventory['topologyCleanup'],[])
 def test_crossed_quad_keeps_all_authored_corners_with_explicit_record(self):
  inventory=self.convert_quad([(0,0,0),(1,0,0),(0,1,0),(1,1,0)])
  record=inventory['topologyCleanup'][0]
  self.assertIn('authored-corner fan',record['reason']);self.assertEqual(record['sourcePrim'],'/Quad');self.assertEqual(record['sourceFace'],0);self.assertEqual(record['corners'],4)

if __name__=='__main__':unittest.main()
