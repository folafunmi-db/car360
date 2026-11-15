import additionalReferences from './additional-component-references.json' with {type:'json'};
import {partLabelsFor} from './part-labels/registry.mjs';
// Technical references explain typical construction. Only explicit selectors below
// connect that knowledge to this catalog's geometry; a reference is not a fitment claim.
export const technicalSources={
 timingbelt:{title:'Gates · Timing belt systems',url:'https://www.gatesaustralia.com.au/~/media/files/gates-au/automotive/brochures/sbds/tb--systems-training-manual.pdf'},
 gasket:{title:'Elring · Intake manifold gasket sets',url:'https://www.elring.com/products/gasket-sets'},
 cabinfilter:{title:'MANN-FILTER · Cabin filter construction',url:'https://www.mann-filter.com/sg-en/catalog/search-results/product.html/cuk26006_mann-filter.html'},
 bearing:{title:'NSK · Bearing components',url:'https://www.nsk.com/tools-resources/introduction-bearings/'},
 seal:{title:'SKF · Radial shaft seals',url:'https://cdn.skfmediahub.skf.com/api/public/0901d1968099986c/pdf_preview_medium/0901d1968099986c_pdf_preview_medium.pdf'},
 fuse:{title:'Littelfuse · Circuit protection',url:'https://www.littelfuse.com/products/fuses-overcurrent-protection/fuses'},
 relay:{title:'HELLA · Relay components',url:'https://www.hella.com/hella-us/assets/media/Relays_Catalogue_2024_EN_LRes.pdf'},
 bulb:{title:'HELLA · Automotive bulbs',url:'https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf'},
 headlight:{title:'HELLA · Vehicle lighting',url:'https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf'},
 washer:{title:'HELLA · Washer reservoirs and pumps',url:'https://www.hella.com/forvia-us/assets/documents/BI_Washer-pumps-and-water-tanks_2026.pdf'},
 wiper:{title:'Bosch · Wiper blade components',url:'https://www.bosch-mobility.com/en/solutions/wipers/windshield-wiper-blades/'},
 glazing:{title:'Pilkington · Automotive glazing',url:'https://www.pilkington.com/en/us/automotive/products'},
 body:{title:'Original body panel models',url:'https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1'},
 engine:{title:'Motorservice · Engine component diagrams',url:'https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf'},
 piston:{title:'Motorservice · Pistons and connecting rods',url:'https://www.ms-motorservice.com/MediaAssets/installation-of-pistons_52228.pdf'},
 rings:{title:'Motorservice · Piston rings',url:'https://www.ms-motorservice.com/MediaAssets/piston-rings-function-design_53056.pdf'},
 electrical:{title:'DENSO · Starter and alternator components',url:'https://assets.denso-am.eu/production/attachments/Starter-Alternator-Manual-English.pdf'},
 plug:{title:'DENSO · Spark plug construction',url:'https://am.denso.com/plug-global/basic/structure/'},
 brake:{title:'Brembo · Caliper components',url:'https://www.bremboparts.com/america/en/products/essential/repair-kit'},
 master:{title:'HELLA · Brake master cylinders',url:'https://www.hella.com/techworld/us/passenger-car-parts/brake-systems/brake-master-cylinders/'},
 booster:{title:'HELLA · Vacuum brake assistance',url:'https://www.hella.com/forvia-us/assets/documents/BI_Vacuum_Pumps_12V_2026.pdf'},
 strut:{title:'Monroe · Strut assembly components',url:'https://www.monroe.com/technical-resources/shocks-101/what-is-a-strut-assembly.html'},
 mount:{title:'Monroe · Mounts, seats and hardware',url:'https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/'},
 chassis:{title:'Delphi · Steering and suspension components',url:'https://www.delphiautoparts.com/products-technologies/braking-steering-suspension'},
 cooling:{title:'HELLA · Engine cooling components',url:'https://www.hella.com/techworld/en/technical/car-cooling-system/engine-cooling/'},
 pump:{title:'HELLA · Coolant pump construction',url:'https://www.hella.com/techworld/uk/ti/coolant-pumps/'},
 tank:{title:'HELLA · Coolant expansion tanks',url:'https://www.hella.com/techworld/en/car-parts/thermal-management/ec-expansion-tanks/'},
 belt:{title:'Gates · Belt drive components',url:'https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html'},
 drive:{title:'Dana · Driveline component terminology',url:'https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf'},
 transmission:{title:'Volkswagen · Transmission shaft diagrams',url:'https://static.nhtsa.gov/odi/tsbs/2014/MC-10074007-2280.pdf'},
 clutch:{title:'SACHS · Clutch components',url:'https://aftermarket.zf.com/en/aftermarket-portal/our-portfolio/passenger-cars/products/clutches/'},
 turbo:{title:'Garrett · Turbocharger component diagram',url:'https://www.garrettmotion.com/de/turbocharger-technology/how-a-turbo-works/basic/'},
 supercharger:{title:'Eaton · Supercharger rotors',url:'https://www.eaton.com/us/en-us/company/news-insights/news-releases/2022/eaton-introduces-new-tvsx3100-supercharger.html'},
 fuel:{title:'Bosch · Fuel injection components',url:'https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/'},
 carb:{title:'Holley · Carburetor components',url:'https://www.holley.com/products/fuel_systems/carburetors/carburetor_components/'},
 filter:{title:'MANN-FILTER · Filter media and seals',url:'https://www.mann-filter.com/content/dam/website/mann-filter/mann-filter-com/en/documents/MF_Guide_Qualitaetsvergleich_A5_EN_final.pdf'},
 exhaust:{title:'Walker · Exhaust component catalog',url:'https://www.walkerexhaust.com/support/tech-tips/Decoding-the-Walker-Exhaust-Part-Numbering-System.html'},
 catalyst:{title:'Walker · Converter construction',url:'https://www.walkerexhaust.com/products/light-vehicle/catalytic-converters.html'},
 ecu:{title:'Bosch · Engine control unit',url:'https://www.bosch-mobility.com/en/solutions/control-units/engine-control-unit/'},
 motor:{title:'Bosch · Electric motors and active parts',url:'https://www.bosch-mobility.com/en/solutions/powertrain/battery-electric/electric-motors-and-active-parts/'},
 battery:{title:'VARTA · Battery construction',url:'https://www.varta-automotive.com/en-gb/knowledge/articles/article-details/how-does-a-car-battery-work-and-how-is-it-constructed'},
 wheel:{title:'Michelin · Wheel and tire terminology',url:'https://www.michelinman.com/auto/assistance/glossary'},
 mirror:{title:'Magna · Mirror construction and visibility',url:'https://www.magna.com/products/exterior-interior/mirrors'},
 frame:{title:'Ford · Frame structure',url:'https://www.ford.com/product/frame-assembly-p4000063999'},
 oilfilter:{title:'HELLA · Oil filtration',url:'https://www.hella.com/forvia-us/assets/documents/BI_Oil_Filters_2026.pdf'},
 fuelfilter:{title:'MANN-FILTER · Fuel filter media',url:'https://www.mann-filter.com/content/dam/website/mann-filter/mann-filter-com/apac/adr/MANN-FILTER-Expanded-Filter-Range-Construction_compressed.pdf'},
 cam:{title:'Motorservice · Camshafts and valve train',url:'https://www.ms-motorservice.com/MediaAssets/671352_bf_50020042-02_web.pdf'},
 timing:{title:'Motorservice · Timing chain components',url:'https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf'},
};
const entry=(label,description,source)=>({label,description,source});
const engine=[entry('Cylinder block','Supports the cylinders and crankshaft.','engine'),entry('Cylinder head','Closes the cylinder tops and houses the valve area.','engine'),entry('Pistons and connecting rods','Transfer combustion force to the crankshaft.','piston'),entry('Crankshaft','Turns piston motion into rotation.','engine'),entry('Camshaft','Coordinates valve opening through its cam profiles.','cam')];
const spring=entry('Coil spring','Stores energy as the suspension compresses.','strut');
const damper=entry('Damper','Resists suspension motion and dissipates energy.','strut');
const upperMount=entry('Upper mount','Transfers suspension loads into the body.','mount');
const springSeat=entry('Spring seats','Locate and support the spring ends.','mount');
const bush=entry('Bushing','Allows compliant movement at a chassis connection.','chassis');
const ball=entry('Ball joint','Permits angular movement while transmitting linkage forces.','chassis');
const link=entry('Link body','Connects the linkage attachment points.','chassis');
const filterMedia=entry('Filter medium','Traps particles while the working fluid passes through.','filter');
const filterSeal=entry('Filter seal','Prevents flow from bypassing the filtering element.','filter');
const shaft=entry('Shaft','Carries rotation between connected drivetrain members.','drive');
const gear=entry('Gear','Transfers rotation through meshing teeth.','drive');
const pulley=entry('Pulley','Transfers force between a belt and its shaft.','belt');
const hose=entry('Hose body','Carries fluid between connected fittings.','cooling');
const coolant=[hose,entry('Hose connections','Join the hose to the cooling circuit.','cooling')];
const strut=[spring,damper,upperMount,springSeat];
const control=[link,bush,ball];
const sprocket=[entry('Sprocket teeth','Engage the timing chain.','timing'),entry('Hub','Locates the sprocket on its mounting shaft.','timing')];
const mirrors=[entry('Mirror element','Reflects the rearward view to the driver.','mirror'),entry('Housing and mount','Support and position the mirror element.','mirror')];

// Reference entries intentionally have no region IDs. Hidden construction can be
// taught here without claiming that the imported model contains those pieces.
export const componentReferences={
 ...additionalReferences,
 engine,v8:engine,v12:engine,
 brakes:[entry('Rotor','Provides the rotating friction surface.','brake'),entry('Caliper','Supports the pads and their hydraulic actuation.','brake'),entry('Brake pads','Press against the rotor to produce braking friction.','brake'),entry('Caliper pistons','Convert fluid pressure into pad force.','brake')],
 suspension:strut,'front-coilover':strut,'rear-coilover':strut,
 alternator:[pulley,entry('Rotor','Produces the rotating magnetic field.','electrical'),entry('Stator','Generates alternating current in its windings.','electrical'),entry('Rectifier','Converts generated current to direct current.','electrical'),entry('Regulator','Controls alternator output voltage.','electrical')],
 piston:[entry('Piston body','Receives combustion pressure.','piston'),entry('Compression rings','Limit combustion gas leakage past the piston.','rings'),entry('Oil control ring','Regulates oil on the cylinder wall.','rings'),entry('Piston pin','Connects the piston to the rod small end.','piston'),entry('Connecting rod','Transfers force between piston and crankshaft.','piston')],
 crankshaft:[entry('Crankshaft','Carries torque generated by the connecting rods.','engine'),entry('Main journals','Support the shaft in its main bearings.','engine'),entry('Crankpins','Provide the connecting rod bearing surfaces.','engine')],
 camshaft:[entry('Cam lobes','Set the lift profile of the valve train.','cam'),entry('Bearing journals','Support the rotating camshaft.','cam'),entry('Drive end','Receives timed rotation from the engine timing drive.','cam')],
 'cylinder-head':[entry('Head casting','Forms the upper cylinder structure.','engine'),entry('Valves','Control intake and exhaust flow.','engine'),entry('Valve springs','Return the valves toward their seats.','engine'),entry('Camshaft','Controls valve-train movement.','engine')],
 flywheel:[entry('Flywheel body','Stores rotational energy and transfers engine torque.','clutch'),entry('Starter ring gear','Engages the starter pinion during cranking.','electrical')],
 'rocker-arm':[entry('Rocker arm','Transfers valve-train motion through a pivot.','engine'),entry('Pivot and contact surfaces','Provide the supported motion and valve contact.','engine')],
 'valve-lifter':[entry('Lifter body','Follows the cam and transfers valve-train motion.','engine')],
 'head-gasket':[entry('Gasket body','Seals the joint between block and cylinder head.','engine'),entry('Cylinder sealing regions','Separate combustion pressure from adjacent passages.','engine')],
 'oil-pump':[gear,entry('Pump housing','Encloses the pumping mechanism and oil passages.','engine')],
 'oil-filter':[entry('Filter element','Removes particles from circulating oil.','oilfilter'),entry('Filter body','Encloses the filtering element and connections.','oilfilter')],
 'oil-pan':[entry('Sump body','Collects oil returning from the engine.','engine'),entry('Mounting flange','Connects the sump to the engine structure.','engine')],
 'spark-plug':[entry('Insulator','Separates the high-voltage conductor from the shell.','plug'),entry('Terminal','Connects to the ignition lead or coil.','plug'),entry('Metal shell','Secures the plug in the cylinder head.','plug'),entry('Electrodes','Form the gap across which ignition sparks occur.','plug')],
 'timing-chain':[entry('Chain links','Transmit timed rotation between sprockets.','timing'),entry('Pins and joints','Allow adjacent links to articulate.','timing')],
 'cam-sprocket':sprocket,'crank-sprocket':sprocket,'intermediate-sprocket':sprocket,
 'belt-tensioner':[pulley,entry('Tensioner arm and base','Support the pulley and its tensioning movement.','belt')],
 'idler-pulley':[pulley,entry('Center bearing','Allows the pulley to rotate on its mounting.','belt')],
 'engine-mount':[entry('Mount body','Transfers engine support loads to the vehicle.','chassis'),entry('Compliant element','Reduces transmitted vibration.','chassis')],
 turbocharger:[entry('Turbine wheel','Extracts energy from exhaust flow.','turbo'),entry('Compressor wheel','Pressurizes incoming air.','turbo'),entry('Center housing','Supports the rotating assembly.','turbo'),entry('Compressor and turbine housings','Route gas flow through their respective wheels.','turbo')],
 supercharger:[entry('Rotors','Move intake air through the supercharger.','supercharger'),pulley,entry('Housing','Encloses the rotors and airflow path.','supercharger')],
 'manual-transmission':[entry('Input shaft','Receives engine rotation through the clutch.','transmission'),entry('Output shaft','Delivers the selected ratio to the driveline.','transmission'),entry('Idler gear','Transfers rotation between gear elements.','transmission'),entry('Transmission housing','Supports and encloses the shaft assembly.','transmission')],
 'automatic-transmission':[entry('Shafts','Carry rotation within and out of the transmission.','transmission'),entry('Transmission housing','Encloses and supports the transmission assembly.','transmission')],
 'clutch-plate':[entry('Friction linings','Transmit torque when clamped between the mating surfaces.','clutch'),entry('Splined hub','Connects the disc to the transmission input shaft.','clutch'),entry('Torsion damper','Reduces transmitted rotational vibration where fitted.','clutch')],
 differential:[gear,entry('Differential carrier','Supports the differential gear mechanism.','drive'),entry('Housing','Supports the rotating assembly.','drive')],
 'front-differential':[gear,entry('Housing','Supports the differential assembly.','drive')],
 'drive-shaft':[entry('Universal joint','Transfers rotation across an angular connection.','drive'),entry('Yokes','Support the universal-joint connections.','drive')],
 'axle-shaft':[shaft,entry('CV joints','Allow torque transfer as the joint angle changes.','drive'),entry('Joint boots','Help retain lubricant and exclude contamination.','drive')],
 'transfer-case':[gear,shaft,entry('Case','Supports and encloses the transfer mechanism.','drive')],
 radiator:[entry('Heat exchanger core','Transfers coolant heat into passing air.','cooling'),entry('Coolant tanks','Distribute coolant through the core.','cooling'),entry('Connections','Join the radiator to the coolant circuit.','cooling')],
 'water-pump':[entry('Impeller','Moves coolant through the circuit.','pump'),entry('Pump body','Contains the coolant flow passages.','pump'),entry('Shaft seal','Limits leakage around the rotating shaft.','pump')],
 thermostat:[entry('Temperature actuator','Moves in response to coolant temperature.','cooling'),entry('Valve','Regulates coolant flow toward the radiator.','cooling')],
 'coolant-reservoir':[entry('Reservoir tank','Accommodates changes in coolant volume.','tank'),entry('Cap','Closes the reservoir filling opening.','tank')],
 'fan-shroud':[entry('Shroud','Channels fan airflow through the radiator.','cooling')],
 'coolant-hose':coolant,
 'fuel-injector':[entry('Injector nozzle','Discharges metered fuel.','fuel'),entry('Control valve','Controls injection flow.','fuel'),entry('Electrical connector','Receives the control signal.','fuel')],
 'fuel-pump':[entry('Electric pump','Supplies fuel at pressure.','fuel'),entry('Fuel connections','Join the pump to the supply circuit.','fuel')],
 'fuel-tank':[entry('Tank body','Stores the fuel supply.','fuel'),entry('Outlet connection','Feeds the fuel supply circuit.','fuel')],
 carburetor:[entry('Float and bowl','Maintain a local fuel supply.','carb'),entry('Metering jets','Meter fuel through calibrated passages.','carb'),entry('Throttle plate','Controls the airflow opening.','carb')],
 'intake-manifold':[entry('Plenum','Distributes intake air toward the runners.','fuel'),entry('Runners','Carry air toward the cylinder intake ports.','fuel')],
 'air-filter':[filterMedia,filterSeal,entry('Support frame','Supports the filtering element.','filter')],
 'fuel-filter':[entry('Filter medium','Captures contaminants carried by the fuel.','fuelfilter'),entry('Filter body','Contains and supports the filtering element.','fuelfilter')],
 'exhaust-assembly':[entry('Exhaust pipes','Route gases toward the vehicle outlet.','exhaust'),entry('Muffler','Reduces exhaust sound.','exhaust'),entry('Hangers and connections','Support and join exhaust sections.','exhaust')],
 'exhaust-manifold':[entry('Branches','Collect gases from the exhaust ports.','exhaust'),entry('Collector','Joins the branch flows into the downstream exhaust.','exhaust')],
 'catalytic-converter':[entry('Catalyst substrate','Supports the catalytic coating.','catalyst'),entry('Outer shell','Contains and protects the catalyst assembly.','catalyst'),entry('Pipe connections','Connect the converter into the exhaust.','catalyst')],
 muffler:[entry('Muffler body','Contains the sound attenuation structure.','exhaust'),entry('Inlet and outlet pipes','Route gases through the muffler.','exhaust')],
 resonator:[entry('Resonator body','Attenuates selected exhaust sound frequencies.','exhaust')],
 'brake-booster':[entry('Booster body','Encloses the brake assistance mechanism.','booster'),entry('Vacuum connection','Connects the booster to its vacuum supply.','booster')],
 'master-cylinder':[entry('Cylinder body','Houses the hydraulic pressure-generating mechanism.','master'),entry('Pistons','Displace brake fluid when the pedal is applied.','master')],
 'brake-caliper':[entry('Caliper body','Supports the pad and piston assembly.','brake'),entry('Pistons','Apply hydraulic force to the pads.','brake'),entry('Seals and dust boots','Retain fluid and protect piston interfaces.','brake')],
 'brake-pad':[entry('Friction material','Acts against the rotor.','brake'),entry('Backing plate','Supports the friction material.','brake')],
 'brake-rotor':[entry('Friction ring','Receives braking friction from the pads.','brake'),entry('Rotor hat','Connects the ring to the hub mounting area.','brake')],
 'brake-hose':[entry('Flexible hose','Transmits brake fluid pressure while allowing movement.','brake'),entry('End fittings','Connect the hose to the hydraulic circuit.','brake')],
 'steering-gearbox':[gear,entry('Housing','Supports the steering gear mechanism.','chassis')],
 'power-steering-pump':[pulley,entry('Pump body','Contains the hydraulic assistance pump.','chassis')],
 'steering-wheel':[entry('Rim and spokes','Transmit the driver’s steering input.','chassis'),entry('Buttons','Provide driver control inputs; assignments vary by vehicle.','ecu'),entry('Paddles','Provide driver control inputs where fitted.','ecu')],
 'inner-tie-rod':[link,ball],'outer-tie-rod':[link,ball],
 'steering-rack-boot':[entry('Protective bellows','Excludes contamination while permitting steering movement.','chassis')],
 'upper-control-arm':control,'lower-control-arm':control,'control-arm-link':[link,bush],
 'shock-absorber':[damper,spring,entry('Mounting eyes','Transfer damper forces at its ends.','mount')],
 'stabilizer-link':[link,bush],'adjustable-end-link':[link,ball],
 'wheel-hub':[entry('Hub flange','Provides the wheel mounting interface.','drive'),entry('Wheel bearing','Supports wheel rotation under vehicle loads.','drive')],
 tire:[entry('Tread','Provides the road contact surface.','wheel'),entry('Sidewall','Connects the tread area to the bead.','wheel'),entry('Bead','Locates the tire against the rim.','wheel')],
 'wheel-rim':[entry('Rim barrel','Supports the tire mounting surfaces.','wheel'),entry('Wheel center','Connects the rim to the hub mounting interface.','wheel')],
 starter:[entry('Starter motor','Generates torque for engine cranking.','electrical'),entry('Drive pinion','Engages the engine starter ring gear.','electrical'),entry('Solenoid','Controls the starting connection and engagement.','electrical')],
 battery:[entry('Battery case','Contains the battery cells.','battery'),entry('Terminals','Connect the battery to the vehicle circuit.','battery'),entry('Plate groups','Store and release energy through electrochemical reactions.','battery'),entry('Separators','Prevent contact between opposing plates.','battery')],
 'engine-control-module':[entry('Control electronics','Manage fuel, ignition and other engine functions.','ecu'),entry('Housing','Protects and supports the control unit.','ecu'),entry('Connectors','Join the unit to the vehicle wiring.','fuel')],
 'electric-motor':[entry('Stator','Provides the stationary electromagnetic structure.','motor'),entry('Rotor','Provides the rotating electromagnetic structure.','motor'),entry('Housing','Supports and encloses the motor.','motor')],
 'car-frame':[entry('Frame structure','Provides structural support for the vehicle.','frame')],
 'side-mirror':mirrors,'rear-view-mirror':mirrors,
};

const visual=(ids,label,description,source)=>({ids,label,description,source,evidence:'visual interpretation'});
const named=(names,label,description,source)=>({names,label,description,source,evidence:'source mesh name'});
const island=(mesh,...indices)=>indices.map(n=>`mesh${String(mesh).padStart(2,'0')}-island${String(n).padStart(4,'0')}`);
// Reviewed against isolated geometry contact sheets, not just the product thumbnail.
const coilover=[
 visual(island(1,10,11),'Coil springs','The two visible helical spring regions store energy under suspension load.','strut'),
 visual(island(1,1),'Damper body and rod','This connected region contains the cylindrical damper exterior and projecting rod. The internal valve mechanism is not separately identified.','strut'),
 visual(island(1,4),'Upper mounting plate','This plate attaches the suspension unit toward the body.','mount'),
 visual(island(1,3),'Lower mounting bracket','This bracket provides the lower suspension attachment.','mount'),
 visual(island(1,7),'Upper spring seat','This circular seat supports the spring at the upper end.','mount'),
 visual(island(1,2,13),'Spring adjustment collars','These ring-shaped collars locate the spring support on the threaded body. No adjustment range is supplied by the model.','mount'),
 visual(island(1,15),'Remote reservoir body','This separate cylindrical reservoir-shaped region is visible beside the damper. It is an exterior interpretation; the internal gas and oil arrangement is not identified.','strut'),
];
export const geometryMatches={
 'timing-chain-guide':[
 visual(island(1,1),'Chain wear surface','The long curved surface supports the moving timing chain.','timing'),
 visual(island(1,2),'Guide support body','The supporting body locates the chain wear surface and its mounting interfaces.','timing'),
 ],
 'timing-chain-tensioner':[
 visual(island(1,1),'Tensioning spring','The formed spring supplies a loading force within the tensioning assembly.','timing'),
 visual(island(1,5),'Tensioner support body','This frame supports the guide arms and their attachment points.','timing'),
 visual(island(1,4,6),'Guide arms','These elongated supports locate the chain contact surfaces.','timing'),
 visual(island(1,7,8),'Chain contact surfaces','The long wear surfaces guide the chain along the tensioning assembly.','timing'),
 visual(island(1,2,3),'Pivot hardware','These cylindrical hardware regions support the guide-arm attachments.','timing'),
 ],
 'ball-bearing':[
 visual(island(1,7),'Inner bearing ring','This inner ring provides the bearing bore and inner raceway region.','bearing'),
 visual(island(1,2,3,4,5,...Array.from({length:14},(_,i)=>i+8)),'Rolling-element regions','These spherical geometry regions represent the rolling elements between the bearing rings.','bearing'),
 visual(island(1,22),'Outer ring and side-cover region','This outer annular region surrounds the rolling elements.','bearing'),
 ],
 'cabin-filter':[
 visual(island(1,6),'Pleated cabin filter medium','The pleated filtering surface captures particles carried by cabin ventilation air.','cabinfilter'),
 visual(island(1,1,2,3,4,5),'Filter frame and edge strips','The perimeter strips support and locate the filter medium.','cabinfilter'),
 ],
 'air-filter-housing':[
 visual(island(1,1),'Air cleaner housing','This connected housing region encloses the engine air filter and routes airflow.','filter'),
 visual(island(1,6),'Housing retaining clip','The formed clip secures the housing closure.','filter'),
 visual(island(1,5),'Housing fastener','The visible threaded fastener secures a housing attachment.','filter'),
 ],
 'washer-reservoir':[
 visual(island(1,1),'Washer fluid tank','The shaped container stores the washer fluid supply.','washer'),
 visual(island(2,1),'Washer filler cap','The cap closes the reservoir filling opening.','washer'),
 visual(island(1,7),'Washer pump exterior','This cylindrical pump-shaped unit is positioned at the reservoir outlet. It supplies the washer circuit.','washer'),
 ],
 'strut-top-mount':[
 visual(island(1,12),'Strut mounting plate','The circular plate provides the upper strut mounting structure.','mount'),
 visual(island(1,1,3,5,7),'Mounting washers','These thin annular regions spread load under the mounting hardware.','mount'),
 visual(island(1,2,4,6,8,9,10,11),'Mounting fasteners','The threaded hardware secures the mount and its adjustment or attachment interfaces.','mount'),
 ],
 'automotive-relay':[
 visual(island(1,1,2,3),'Relay enclosure','The enclosure panels protect and support the relay assembly. Internal switching components are not identified from these exterior pieces.','relay'),
 visual(island(1,13,14),'Relay mounting plates','The slotted plates provide mechanical attachment surfaces.','relay'),
 ],
 'h7-bulb':[
 visual(island(1,8,11),'Filament regions','The coiled wire forms the light-emitting element as current heats it.','bulb'),
 visual(island(2,1,2),'Glass envelope','The glass envelope surrounds the light-emitting element.','bulb'),
 visual(island(1,5),'Lamp mounting flange','The shaped flange locates and retains the bulb in its lamp mounting.','bulb'),
 visual(island(1,1,2,3),'Lamp terminal contacts','These metal tabs provide the electrical connections to the bulb.','bulb'),
 ],
 'p21w-bulb':[
 visual(island(1,6),'Lamp filament','The coiled filament emits light when heated by electrical current.','bulb'),
 visual(island(2,1),'Glass envelope','The curved glass encloses the filament.','bulb'),
 visual(island(1,2),'Metal lamp base','The cylindrical base locates the bulb in its holder.','bulb'),
 visual(island(1,3,4,5,7),'Lead wires and supports','The wire-shaped regions carry current to and support the filament.','bulb'),
 ],
 windscreen:[named(['glass'],'Windscreen glazing','This source-named glass geometry forms the forward cabin viewing surface.','glazing')],
 bonnet:[named(['hood'],'Bonnet panel geometry','The exterior panel closes the engine compartment and provides access when opened.','body')],
 piston:[
 visual(island(1,1),'Piston body','The crown receives combustion pressure; the skirt guides the piston in its bore. Both belong to this connected body region.','piston'),
 visual(island(1,2,3),'Compression rings','These two split rings sit near the crown and limit combustion-gas leakage along the cylinder wall.','rings'),
 visual(island(1,4,5,6),'Oil control ring assembly','The two thin rails and corrugated expander form the visible lower ring assembly, which regulates the oil film.','rings'),
 visual(island(1,7,8,9),'Piston pin region','These coaxial hollow cylindrical regions sit across the piston’s pin bore. The pin connection allows the connecting rod to pivot.','piston'),
 visual(island(2,1),'Connecting rod','This long rod joins the piston pin area to the crankshaft big-end area, transferring force between them.','piston'),
 visual(island(2,2,3),'Connecting rod fasteners','The two visible hex-headed fasteners secure the connecting rod’s lower joint.','piston'),
 ],
 camshaft:[visual(island(1,1),'Camshaft body and lobes','The long shaft carries the visible cam profiles and bearing surfaces. The profiles coordinate valve movement. These surfaces remain one connected geometry region.','engine')],
 'spark-plug':[
 visual(island(1,1),'Terminal and insulator region','The terminal connection and ribbed insulating exterior are joined in this region. The insulator separates high voltage from the shell.','plug'),
 visual(island(1,3,4),'Spark plug shell','The visible hexagonal mounting section and threaded shell secure the plug in the cylinder head.','plug'),
 ],
 'front-coilover':coilover,'rear-coilover':coilover,
 'air-filter':[
 visual(island(1,1,2,3),'Pleated filter medium','The three pleated regions provide the filtering surface that captures airborne particles.','filter'),
 visual(island(1,4),'Perimeter seal','The perimeter ring seals the element against its housing to limit unfiltered bypass air.','filter'),
 visual(island(1,5),'Filter support frame','This frame supports and locates the pleated filtering element.','filter'),
 ],
 battery:[
 visual(island(1,1,2,3,4,5,6),'Cell caps','These six slotted cap-shaped regions close the visible cell access openings. Hidden plates and electrolyte are not separate mapped components.','battery'),
 visual(island(1,7,8),'Battery case and cover','The rectangular enclosure and lid support and contain the cell assembly.','battery'),
 visual(island(1,12,13),'Battery terminals','These two cylindrical posts connect the battery to the vehicle. Polarity is not assigned from geometry alone.','battery'),
 named(['handle'],'Carrying handle','The source-named handle supports carrying the battery.','battery'),
 ],
 'rear-view-mirror':[
 named(['base'],'Mirror mounting base','The source-named base supports the mirror assembly at its vehicle mounting.','mirror'),
 visual(island(2,1),'Mirror support joint','This curved support positions the mirror relative to its base.','mirror'),
 visual(island(2,2),'Mirror element','This thin rectangular region is the reflective element, providing the rearward view.','mirror'),
 visual(island(2,3),'Mirror housing','This shell supports and protects the mirror element.','mirror'),
 ],
 'automatic-transmission':[named(['body'],'Transmission housing geometry','The visible outer body encloses the transmission. Internal gear sets and clutch packs are not identified from this mesh.','transmission')],
 'coolant-reservoir':[named(['tank'],'Reservoir tank','The source-named tank accommodates changes in coolant volume.','tank'),named(['cap'],'Reservoir cap','The source-named cap closes the filling opening. Its pressure rating is not provided.','tank')],
 'belt-tensioner':[named(['base'],'Tensioner base','The source-named base supports the belt tensioning unit.','belt')],
 'steering-wheel':[named(['button'],'Steering wheel buttons','The source-named button regions provide driver inputs. Specific assignments are not established.','ecu'),named(['paddle'],'Steering wheel paddles','The two source-named paddle meshes provide driver inputs. Their assigned controls are not established by the geometry.','ecu')],
 'supercharger':[named(['wheel'],'Supercharger drive wheel','This source-named wheel forms part of the visible drive arrangement. It is not a verified internal rotor.','supercharger')],
 'oil-pump':[named(['body'],'Oil pump housing geometry','The source-named body encloses the oil pumping mechanism.','engine')],
 'power-steering-pump':[named(['body'],'Power steering pump body','The visible housing encloses the hydraulic assistance pump.','chassis')],
 starter:[named(['body'],'Starter body geometry','This source mesh includes the starter exterior. It does not independently distinguish the motor windings from the solenoid internals.','electrical')],
 'manual-transmission':[named(['transmissionBody'],'Transmission housing','The source-named housing supports and encloses the transmission assembly.','transmission')],
};

const normalize=name=>name.replace(/_[ab]?\d+_mesh_\d+$/i,'').replace(/_\d+$/,'').toLowerCase();
export function sourceMeshName(part){return normalize(part.sourcePrim.split('/').at(-1));}
export function matchesFor(assetId,inventory){
 const available=new Set(inventory.parts.map(p=>p.id));
 // A replacement conversion can join or omit old islands. Reuse reviewed labels
 // only for IDs transferred by the importer's spatial/material match.
 // A model with lib/part-labels/<id>.json (loaded via registry.mjs) uses those reviewed
 // groups, which cover every island; otherwise the hand-written selectors below apply.
 const labels=partLabelsFor(assetId);
 const list=labels?labels.components.map(({ids,label,description,source,evidence})=>({ids,label,description,source,evidence})):geometryMatches[assetId]??[];
 return list.map((match,i)=>({...match,id:`research:${assetId}:${i}`,ids:match.ids?(inventory.conversion?match.ids.filter(id=>available.has(id)):match.ids):inventory.parts.filter(p=>match.names.some(name=>sourceMeshName(p)===name.toLowerCase())).map(p=>p.id)})).filter(match=>!inventory.conversion||match.ids.length);
}
export function referencesFor(assetId){
 return [...new Set((componentReferences[assetId]??[]).map(part=>part.source))].map(id=>technicalSources[id]);
}

// Source-authored names can identify a mesh group even when its disconnected
// regions cannot be resolved into service parts. Never infer internals from body.
const sourceRoles={
 camshaft:['Camshaft geometry','The source names this mesh camshaft. Its lobes coordinate valve-train movement.','engine'],
 crankshaft:['Crankshaft geometry','The source names this mesh crankshaft. It transfers connecting-rod forces into rotation.','engine'],
 axleshaft:['Axle shaft geometry','The source names this mesh axle shaft. It carries drive torque toward a wheel.','drive'],
 manifold:['Intake manifold geometry','The source names this mesh manifold. It distributes intake air toward the cylinders.','fuel'],
 radiator:['Radiator geometry','The source names this mesh radiator. It exchanges heat between coolant and passing air.','cooling'],
 thermostat:['Thermostat geometry','The source names this mesh thermostat. It regulates coolant flow with temperature.','cooling'],
 tank:['Tank geometry','This source-named tank stores the working fluid.','fuel'],
 filter:['Fuel filter geometry','This source-named filter captures contaminants in the fuel supply.','fuelfilter'],
 oilfilter:['Oil filter geometry','This source-named filter captures particles in circulating engine oil.','oilfilter'],
 fuelpump:['Fuel pump geometry','The source-named fuel pump supplies fuel to the engine circuit.','fuel'],
 carburetor:['Carburetor geometry','This source-named carburetor meters fuel into the intake airflow.','carb'],
 catalyticconverter:['Catalytic converter geometry','This source-named converter contains the exhaust treatment assembly. Hidden catalyst passages are not separately identified.','catalyst'],
 muffler:['Muffler geometry','This source-named muffler reduces exhaust sound. Its internal acoustic arrangement is not identified.','exhaust'],
 exhaust:['Exhaust geometry','This source-named exhaust mesh routes gases through the exhaust assembly. Individual silencers are not automatically identified.','exhaust'],
 differential:['Differential geometry','This source-named differential assembly allows different driven-wheel speeds. Its hidden gears are not independently identified.','drive'],
 breakbooster:['Brake booster geometry','The source-named booster assists brake application. Its exterior does not establish individual diaphragm geometry.','booster'],
 brakecylinder:['Master cylinder geometry','This source-named cylinder converts pedal input into hydraulic displacement.','master'],
 absorber:['Shock absorber geometry','This source-named absorber controls suspension motion. Internal damper valves are not separately identified.','strut'],
 wheelrim:['Wheel rim geometry','The source-named rim supports the tire and connects to the wheel mounting area.','wheel'],
 enginemount:['Engine mount geometry','This source-named mount supports the engine and transfers loads to the vehicle structure.','chassis'],
 transfercase:['Transfer case geometry','This source-named case supports the mechanism distributing drive to multiple axle paths.','drive'],
 chain:['Timing chain geometry','The source-named chain coordinates rotation between timing sprockets. Its islands are not automatically individual links.','engine'],
};
const sourceReferences={inputshaft:'transmission',outputshaft:'transmission',idlegear:'transmission',transmissionbody:'transmission',gear:'drive',frontgear:'drive',sidegear:'drive',turbine:'turbo',pulley:'belt',crossjoint:'drive',yoke:'drive',shaft:'drive',caliper:'brake',disc:'brake',rotor:'brake',brakepad:'brake',camsprocket:'engine',cranksprocket:'engine',intersprocket:'engine',tensioner:'belt',clutchplate:'clutch',sparkplug:'plug',injector:'fuel',rockerarm:'engine',valvelifter:'engine'};
export function applyComponentResearch(inventory,assetId){
 const matches=matchesFor(assetId,inventory),byId=new Map();
 for(const match of matches){
  if(!match.ids.length)throw new Error(`Empty geometry match ${match.id}`);
  for(const id of match.ids){
   if(byId.has(id))throw new Error(`Overlapping research matches for ${assetId}/${id}`);
   if(!inventory.parts.some(part=>part.id===id))throw new Error(`Missing geometry ${assetId}/${id}`);
   byId.set(id,match);
  }
 }
 return {...inventory,technicalReferences:referencesFor(assetId),parts:inventory.parts.map(part=>{
  const match=byId.get(part.id),name=sourceMeshName(part),role=sourceRoles[name];
  if(match)return {...part,label:match.label,description:match.description,confidence:match.evidence,componentId:match.id,technicalReferences:[technicalSources[match.source]]};
  if(name==='turbine')return {...part,label:`Source-named rotating group · region ${String(part.sourceIsland).padStart(3,'0')}`,description:'The source calls this mesh turbine. A turbocharger has both turbine and compressor wheels; this generic name does not establish which wheel each region belongs to.',confidence:'source mesh name',technicalReferences:[technicalSources.turbo]};
  if(part.confidence==='geometric'&&role){const [label,description,source]=role;return {...part,label:`${label} · region ${String(part.sourceIsland).padStart(3,'0')}`,description:`${description} This is source-named geometry, not a verified separately removable part.`,confidence:'source mesh name',technicalReferences:[technicalSources[source]]};}
  const source=assetId==='oil-pump'&&name==='gear'?'engine':/sprocket|chain/i.test(name)?'timing':/camshaft|rockerarm|valvelifter/i.test(name)?'cam':/belt/i.test(part.label)?'belt':/coil cover/i.test(part.label)?'fuel':sourceReferences[name];
  return {...part,technicalReferences:part.confidence==='geometric'?[]:source?[technicalSources[source]]:referencesFor(assetId)};
 })};
}
