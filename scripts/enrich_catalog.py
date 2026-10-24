"""Explain source-named mesh groups without treating every island as a physical part."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
roles={
 'inputshaft':('Input shaft','In a typical manual transmission, the input shaft receives torque from the engine through the clutch.'),
 'outputshaft':('Output shaft','A transmission output shaft carries the selected gear ratio’s rotation toward the rest of the drivetrain.'),
 'idlegear':('Idler gear','An idler gear transfers rotation between other gears. Its exact role and engagement arrangement depend on the transmission design.'),
 'transmissionbody':('Transmission housing','The transmission housing encloses and supports the gear and shaft assembly and provides mounting interfaces.'),
 'gear':('Gear','Meshing gear teeth transmit rotation and torque. The source mesh name establishes a gear group; individual islands may be fragments of that group.'),
 'frontgear':('Front gear','This source-named gear group belongs to the assembly’s geared mechanism. Tooth engagement transfers rotation; the exact gear ratio is not supplied here.'),
 'sidegear':('Side gear','This source-named side gear is part of the assembly’s geared mechanism. Meshing teeth transfer forces and rotation.'),
 'turbine':('Turbine','In a turbocharger, exhaust flow acts on the turbine wheel, driving the compressor through a shared shaft.'),
 'pulley':('Pulley','A pulley guides a belt or transmits force between a belt and shaft. Its exact driven or idler role depends on the surrounding assembly.'),
 'crossjoint':('Cross joint','A cross-type universal joint transfers shaft rotation while allowing an angle between connected shaft sections.'),
 'yoke':('Drive shaft yoke','A yoke supports a universal-joint connection, coupling the shaft to another rotating drivetrain member.'),
 'shaft':('Shaft','A rotating shaft carries torque or supports rotating elements. Its exact input, output, or intermediate role is not established by this generic source name.'),
 'caliper':('Caliper geometry','A brake caliper supports the pads and applies clamping force to the rotor. This region comes from the source-named caliper mesh.'),
 'rotor':('Brake rotor geometry','The brake rotor rotates with the hub and receives friction forces from the brake pads.'),
 'brakepad':('Brake pad geometry','A brake pad’s friction material works against the rotor to produce braking torque and heat.'),
 'camsprocket':('Camshaft sprocket','This sprocket transfers timing-chain motion to the camshaft. Its angular position contributes to valve timing.'),
 'cranksprocket':('Crankshaft sprocket','This sprocket transfers crankshaft rotation into the timing-chain drive.'),
 'intersprocket':('Intermediate sprocket','An intermediate sprocket transfers or redirects chain motion within the timing assembly.'),
 'tensioner':('Tensioner geometry','A tensioner takes up slack in a belt or chain drive. The exact loading mechanism is not established by this mesh name alone.'),
 'clutchplate':('Clutch plate geometry','Clutch friction surfaces transfer torque when clamped; release permits relative rotation between engine and transmission.'),
 'sparkplug':('Spark plug geometry','A spark plug uses an electrical discharge at its electrode gap to initiate combustion in a spark-ignition engine.'),
 'injector':('Injector geometry','A fuel injector uses a controlled valve and nozzle to meter pressurized fuel.'),
 'rockerarm':('Rocker arm geometry','A rocker arm pivots to transmit valve-train motion to a valve.'),
 'valvelifter':('Valve lifter geometry','A valve lifter follows the cam profile and transfers motion through the valve train.'),
}
count=0
for asset in json.loads((root/'lib/additional-assets.json').read_text()):
 path=root/'public/models'/asset['id']/'inventory.json'
 if not path.exists():continue
 d=json.loads(path.read_text())
 if d['islandCount']>1:
  for p in d['parts']:
   name=re.sub(r'_\d+_mesh_\d+$','',p['sourcePrim'].split('/')[-1]);key=name.lower()
   if key not in roles:continue
   label,role=roles[key]
   p.update(label=f'{label} · region {p["sourceIsland"]:03}',confidence='source mesh name',description=f'The NVIDIA source names this mesh “{name}”. {role} This selection is a disconnected region within that mesh, not a verified separately serviceable component.')
   count+=1
 path.write_text(json.dumps(d,indent=2)+'\n')
print(count,'regions receive explanations grounded in explicit source mesh names.')
