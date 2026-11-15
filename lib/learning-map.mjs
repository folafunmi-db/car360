import {componentTeaching,orderedComponents} from './component-teaching.mjs';
// Functional relationships describe typical systems, not verified fitment between these assets.
const node=(id,role)=>({id,role});
export const systems=[
 {id:'engine',title:'Combustion & valve timing',categories:['Powertrain','Engine internals','Engine accessories','Forced induction'],description:'Combustion drives the crankshaft. A separate timing path coordinates the valves; lubrication supports the moving surfaces.',nodes:[node('piston','Combustion pressure becomes force.'),node('crankshaft','Connecting rods turn the shaft.'),node('flywheel','Carries rotation toward the drivetrain.'),node('timing-chain','Coordinates crankshaft and camshaft rotation.'),node('camshaft','Times valve movement.'),node('rocker-arm','Transfers cam motion to the valves.'),node('cylinder-head','Houses the combustion chamber roof and valves.'),node('oil-pump','Circulates oil through the lubrication circuit.')]},
 {id:'braking',title:'From pedal force to friction',categories:['Braking'],description:'Pedal force is assisted, converted to hydraulic pressure, then applied as a clamping force at the wheel.',nodes:[node('brake-booster','Assists the driver’s pedal force.'),node('master-cylinder','Creates hydraulic pressure.'),node('brake-hose','Carries pressure to the moving wheel assembly.'),node('brake-caliper','Uses pressure to press the pads.'),node('brake-pad','Creates friction against the rotor.'),node('brake-rotor','Turns with the hub and absorbs heat.'),node('wheel-hub','Connects the rotating assembly to the wheel.')]},
 {id:'drive',title:'Torque to the wheels',categories:['Drivetrain'],description:'One typical rear-wheel-drive manual layout. Automatic and four-wheel-drive vehicles use different paths.',nodes:[node('flywheel','Receives engine rotation.'),node('clutch-plate','Connects or disconnects the engine and gearbox.'),node('manual-transmission','Changes speed and torque ratio.'),node('drive-shaft','Carries torque along the vehicle.'),node('differential','Lets the driven wheels turn at different speeds.'),node('axle-shaft','Carries torque to a wheel.'),node('wheel-hub','Supports the wheel assembly.'),node('tire','Transfers forces to the road.')]},
 {id:'cooling',title:'Carry heat away',categories:['Cooling'],description:'A typical liquid cooling loop. The thermostat regulates flow and the radiator releases heat to the air.',nodes:[node('water-pump','Circulates coolant through the engine.'),node('coolant-hose','Connects sections of the cooling circuit.'),node('thermostat','Regulates radiator flow with temperature.'),node('radiator','Transfers coolant heat to the air.'),node('coolant-reservoir','Accommodates changes in coolant volume.'),node('fan-shroud','Directs airflow through the radiator.')]},
 {id:'intake',title:'Air & fuel into the engine',categories:['Fuel & intake'],description:'Air and fuel follow separate paths before combustion. This is a typical fuel-injected layout; carbureted systems combine them differently.',nodes:[node('fuel-tank','Stores fuel.'),node('fuel-pump','Supplies the fuel circuit.'),node('fuel-filter','Captures contaminants in the fuel.'),node('fuel-injector','Meters fuel into the engine.'),node('air-filter','Cleans incoming air on a separate path.'),node('intake-manifold','Distributes incoming air to the cylinders.'),node('piston','Receives combustion pressure.')]},
 {id:'exhaust',title:'Gases out, noise down',categories:['Exhaust'],description:'A typical exhaust path carries hot gases away, treats emissions, and reduces sound.',nodes:[node('exhaust-manifold','Collects gases from the cylinders.'),node('catalytic-converter','Helps convert harmful exhaust compounds.'),node('resonator','Targets particular sound frequencies.'),node('muffler','Reduces exhaust noise.'),node('exhaust-assembly','Joins the exhaust sections into a routed system.')]},
 {id:'suspension',title:'Support & control wheel movement',categories:['Suspension','Wheels'],description:'These components work together to support loads and guide wheel movement. Link arrangements vary between vehicles.',nodes:[node('tire','Meets the road and absorbs small irregularities.'),node('wheel-hub','Supports the rotating wheel.'),node('lower-control-arm','Helps constrain the wheel’s path.'),node('suspension','Combines a spring, damper and structural mount.'),node('stabilizer-link','Connects the suspension to an anti-roll bar.'),node('car-frame','Receives loads through the mounts.')]},
 {id:'steering',title:'From steering input to wheel angle',categories:['Steering'],description:'A typical steering linkage. Gearbox and rack layouts differ; assisted systems may use hydraulic or electric assistance.',nodes:[node('steering-wheel','Receives the driver’s input.'),node('steering-gearbox','Converts steering input into linkage movement.'),node('inner-tie-rod','Carries movement toward the wheel.'),node('outer-tie-rod','Joins the linkage to the steering knuckle.'),node('wheel-hub','Turns with the knuckle.'),node('power-steering-pump','Supplies a separate hydraulic assistance circuit.')]},
 {id:'electrical',title:'Start, generate & control',categories:['Electrical'],description:'A typical combustion vehicle’s electrical network. These are connected roles, not a single series circuit.',nodes:[node('battery','Stores electrical energy.'),node('starter','Cranks the engine during starting.'),node('alternator','Generates electricity while the engine runs.'),node('engine-control-module','Controls engine functions using sensor inputs.'),node('spark-plug','Ignites the mixture in spark-ignition engines.')]},
 {id:'electric',title:'Electric drive',categories:['Electric drive'],description:'An electric motor converts electrical energy to torque. This catalog does not include a verified traction battery or inverter model.',nodes:[node('electric-motor','Produces drive torque from electricity.'),node('differential','Distributes torque to the driven wheels.'),node('axle-shaft','Carries torque toward a wheel.'),node('tire','Transfers drive force to the road.')]},
 {id:'structure',title:'Structure & visibility',categories:['Body & structure'],description:'The frame carries loads; mirrors give the driver views around the vehicle. These are supporting roles rather than a flow sequence.',nodes:[node('car-frame','Supports mounted systems and transfers loads.'),node('side-mirror','Provides a rearward view along the vehicle sides.'),node('rear-view-mirror','Provides a rearward view through the cabin.')]},
];
const explicit={piston:['crankshaft','cylinder-head','camshaft','engine'],crankshaft:['piston','flywheel','timing-chain','engine'],camshaft:['cylinder-head','rocker-arm','valve-lifter','timing-chain'],engine:['piston','crankshaft','cylinder-head','manual-transmission'],v8:['engine','v12','piston','crankshaft'],v12:['engine','v8','piston','crankshaft'],brakes:['brake-caliper','brake-pad','brake-rotor','master-cylinder'],turbocharger:['exhaust-manifold','intake-manifold','air-filter'],supercharger:['intake-manifold','air-filter','belt-tensioner']};
export function systemFor(category){return systems.find(s=>s.categories.includes(category))??systems[0];}
const relatedClusters=[
 ['serpentine-belt','belt-tensioner','idler-pulley','alternator','power-steering-pump'],
 ['timing-belt','timing-chain','timing-chain-guide','timing-chain-tensioner','timing-chain-clip','camshaft','crankshaft'],
 ['intake-manifold-gasket','intake-manifold','air-filter-housing','air-filter','cylinder-head'],
 ['strut-top-mount','suspension','front-coilover','rear-coilover','shock-absorber'],
 ['ball-bearing','oil-seal','wheel-hub','axle-shaft','differential'],
 ['fuel-hose','fuel-pump','fuel-filter','fuel-tank'],
 ['wiper-blade','washer-reservoir','windscreen'],
 ['cabin-filter','air-filter','air-filter-housing'],
 ['headlight','h1-bulb','h7-bulb','h11-bulb','cartridge-fuse','automotive-relay','battery'],
 ['tail-light','p21w-bulb','py21w-bulb','w5w-bulb','c5w-bulb','automotive-relay'],
 ['bonnet','front-fender','front-bumper','grille','headlight'],
 ['boot-lid','rear-fender','rear-bumper','tail-light','spoiler'],
 ['roof-panel','headlining','front-door','rear-door','side-skirt','car-frame'],
 ['engine','v8','v12','piston','crankshaft','cylinder-head'],
 ['cylinder-head','head-gasket','camshaft','rocker-arm','valve-lifter','piston'],
 ['oil-pump','oil-filter','oil-pan','engine'],
 ['timing-chain','cam-sprocket','crank-sprocket','intermediate-sprocket','camshaft','crankshaft'],
 ['alternator','belt-tensioner','idler-pulley','crankshaft','engine'],
 ['flywheel','clutch-plate','manual-transmission','drive-shaft','differential','axle-shaft'],
 ['automatic-transmission','engine','drive-shaft','differential','axle-shaft'],
 ['transfer-case','front-differential','differential','drive-shaft','axle-shaft'],
 ['radiator','water-pump','thermostat','coolant-reservoir','coolant-hose','fan-shroud'],
 ['fuel-tank','fuel-pump','fuel-filter','fuel-injector','engine-control-module'],
 ['air-filter','intake-manifold','turbocharger','supercharger','engine'],
 ['carburetor','fuel-pump','air-filter','intake-manifold','engine'],
 ['exhaust-manifold','exhaust-assembly','catalytic-converter','resonator','muffler'],
 ['brakes','brake-booster','master-cylinder','brake-hose','brake-caliper','brake-pad','brake-rotor'],
 ['steering-wheel','steering-gearbox','power-steering-pump','inner-tie-rod','outer-tie-rod','steering-rack-boot'],
 ['suspension','shock-absorber','front-coilover','rear-coilover','upper-control-arm','lower-control-arm','control-arm-link'],
 ['stabilizer-link','adjustable-end-link','lower-control-arm','suspension'],
 ['wheel-hub','wheel-rim','tire','axle-shaft'],
 ['battery','starter','alternator','engine-control-module','spark-plug'],
 ['electric-motor','differential','axle-shaft','wheel-hub'],
 ['car-frame','engine-mount','upper-control-arm','lower-control-arm'],
 ['side-mirror','rear-view-mirror','car-frame'],
];
export function relatedIds(asset,assets){
 const system=systemFor(asset.category),ids=system.nodes.map(n=>n.id),index=ids.indexOf(asset.id);
 const neighbors=index<0?[]:ids.filter(id=>id!==asset.id).sort((a,b)=>Math.abs(ids.indexOf(a)-index)-Math.abs(ids.indexOf(b)-index));
 const clusters=relatedClusters.filter(c=>c.includes(asset.id)).flatMap(c=>c.filter(id=>id!==asset.id));
 const candidates=[...(explicit[asset.id]??[]),...clusters,...neighbors,...assets.filter(a=>a.category===asset.category).map(a=>a.id),...ids];
 return [...new Set(candidates)].filter(id=>id!==asset.id&&assets.some(a=>a.id===id)).slice(0,5);
}

// Group only reviewed identities, single-region source assets, or source-authored names.
// Source mesh groups remain geometry groups; they are not asserted to be one physical part.
export function componentGroups(inventory){
 if(!inventory)return [];
 const buckets=new Map();
 for(const part of inventory.parts){
  if(part.confidence==='geometric')continue;
  const source=part.confidence==='source mesh name';
  const label=part.label.replace(/ · region \d+$/,'');
  const key=part.componentId??(source?`${part.sourcePrim}:${label}`:part.id);
  const previous=buckets.get(key);
  if(previous){previous.ids.push(part.id);continue;}
  buckets.set(key,{id:key,label,ids:[part.id],description:part.description,technicalReferences:part.technicalReferences??[],confidence:source?'Source-named geometry':part.confidence==='source package'?'Source asset identity':part.confidence==='human verified'?'Checked by a person':'Visually reviewed identity'});
 }
 const groups=[...buckets.values()];
 // Combine only already-reviewed identities; retain plural labels for paired components.
 const reviewedSets=[
  ['Rotor & hat',['Brake rotor','Rotor hat region']],
  ['Valve covers · both banks',['Valve cover · bank 1','Valve cover · bank 2']],
  ['Intake plenums · both banks',['Intake plenum region · bank 1','Intake plenum region · bank 2']],
  ['Exhaust manifold branches',['Exhaust manifold branch · 1','Exhaust manifold branch · 2']],
  ['Ignition-coil covers · both banks',['Ignition-coil cover · bank 1','Ignition-coil cover · bank 2']],
  ['Alternator housing',['Front housing region','Rear housing region']],
 ];
 const used=new Set(),combined=[];
 for(const [label,labels] of reviewedSets){const members=groups.filter(g=>labels.includes(g.label)&&['Visually reviewed identity','Checked by a person'].includes(g.confidence));if(members.length!==labels.length)continue;members.forEach(g=>used.add(g.id));combined.push({id:'group:'+label,label,ids:members.flatMap(g=>g.ids),description:members.map(g=>g.description).join(' '),technicalReferences:[...new Map(members.flatMap(g=>g.technicalReferences).map(source=>[source.url,source])).values()],confidence:'Visually reviewed identity'});}
 return [...combined,...groups.filter(g=>!used.has(g.id))];
}
export function breakdownSteps(_asset,groups){
 // Explain only identified geometry in this assembly; no mechanism or context chapters.
 return orderedComponents(groups).map(group=>{const teaching=componentTeaching(group.label,groups,group.id);return {title:group.label,body:group.description,insight:group.confidence==='Source-named geometry'?null:teaching.insight,relationships:teaching.relationships,group:group.id,technicalReferences:group.technicalReferences??[],explosion:.22,kind:group.confidence==='Source-named geometry'?'Model section':'Component'};});
}
