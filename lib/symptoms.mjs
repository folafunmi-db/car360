// Educational system-level examples. These are not model-derived fault diagnoses.
export const symptomSources={
 lighting:{title:'HELLA · Automotive lighting components',url:'https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf'},
 relay:{title:'HELLA · Relay switching circuits',url:'https://www.hella.com/hella-us/assets/media/Relays_Catalogue_2024_EN_LRes.pdf'},
 fuse:{title:'Littelfuse · Overcurrent protection',url:'https://www.littelfuse.com/products/fuses-overcurrent-protection/fuses'},
 washer:{title:'HELLA · Washer pumps and reservoirs',url:'https://www.hella.com/forvia-us/assets/documents/BI_Washer-pumps-and-water-tanks_2026.pdf'},
 wiper:{title:'Bosch · Wiper blade construction',url:'https://www.bosch-mobility.com/en/solutions/wipers/windshield-wiper-blades/'},
 cabin:{title:'MANN-FILTER · Cabin air filtration',url:'https://www.mann-filter.com/sg-en/catalog/search-results/product.html/cuk26006_mann-filter.html'},
 brakes:{title:'Brembo · Brake noise and vibration',url:'https://www.bremboparts.com/europe/en/support/car/maintenance/noises-and-vibrations-113941'},
 ignition:{title:'NGK · Spark plug basics',url:'https://ngksparkplugs.com/en/resources/spark-plug-basics'},
 charging:{title:'DENSO · Alternator fault finding',url:'https://www.denso-am.eu/products/rotating-electrics/alternator'},
 starting:{title:'DENSO · Starter troubleshooting',url:'https://www.denso-am.eu/news/starter-troubleshooting'},
 cooling:{title:'Gates · Cooling system diagnosis',url:'https://www.gatestechzone.com/gb/en/technical-section/cooling-guide.html'},
 waterPump:{title:'Gates · Water pump seal leakage',url:'https://www.gatestechzone.com/gb/en/articles/preventing-water-pump-installation-problems.html'},
 damping:{title:'Monroe · Worn shocks and struts',url:'https://www.monroe.com/technical-resources/shocks-101/symptoms-worn-shock-struts.html'},
 steering:{title:'Delphi · Steering and suspension symptoms',url:'https://www.delphiautoparts.com/products-technologies/braking-steering-suspension/steering-suspension/chassis/ball-joints/symptoms-of-bad-steering-and-suspension'},
 wheels:{title:'Michelin · Tire wear patterns',url:'https://www.michelinman.com/auto/auto-tips-and-advice/tire-damage/wear-problems'},
 hub:{title:'SKF · Hub and wheel-bearing noise',url:'https://cdn.skfmediahub.skf.com/api/public/0901d1968019eb1e/pdf_preview_medium/0901d1968019eb1e_pdf_preview_medium.pdf'},
 clutch:{title:'ZF · Understanding clutch noise',url:'https://aftermarket.zf.com/en/aftermarket-portal/knowledge-hub/clutch-noise/'},
 transmission:{title:'ZF · Transmission diagnosis',url:'https://press.zf.com/press/en/releases/release_3748.html'},
 turbo:{title:'Garrett · Turbo system diagnostics',url:'https://www.garrettmotion.com/turbo-replacement/turbo-diagnostics/'},
 exhaust:{title:'Walker · Signs of an exhaust leak',url:'https://www.walkerexhaust.com/support/exhaust-101/signs-of-an-exhaust-leak.html'},
 catalyst:{title:'Walker · Converter fault causes',url:'https://www.walkerexhaust.com/support/tech-tips/finding-exhaust-system-leaks.html'},
 fuel:{title:'Delphi · Fuel contamination symptoms',url:'https://www.delphiautoparts.com/resource-center/article/spring-cleaning-your-vehicle-clean-the-fuel-tank'},
 injector:{title:'Delphi · Common rail injector symptoms',url:'https://www.delphiautoparts.com/resource-center/article/best-practice-advice-for-servicing-common-rail-injectors'},
 rings:{title:'Motorservice · Piston ring damage and sealing',url:'https://www.ms-motorservice.com/MediaAssets/piston-rings-function-design_53056.pdf'},
 head:{title:'Motorservice · Cooling system contamination',url:'https://www.ms-motorservice.com/MediaAssets/2221384_pg_bf_50003701-02_web.pdf'},
 timing:{title:'Motorservice · Valve timing and damage',url:'https://www.ms-motorservice.com/int/en/technipedia/valve-breakage-at-skirt-end?sType=LinkedIn'},
 belt:{title:'Gates · Tensioner failure diagnosis',url:'https://www.gates.com/content/dam/documents-library/tech-tips-bulletins/tt004-15.pdf'},
 electric:{title:'Ford · Electric-drive warning indicators (example vehicle)',url:'https://www.fordservicecontent.com/Ford_Content/catalog/owner_guides/ENUSA_CG3601_Focus_og_201305.pdf'},
};
const cause=(text,part)=>({text,part});
const symptom=(title,observation,causes,sources)=>({title,observation,causes,sources});
const profiles={
 lighting:{scope:'Lighting circuit · general observations',items:[
  symptom('A lamp does not illuminate','The lamp and its supply circuit both contribute to operation.',[cause('A failed bulb or damaged lamp connection.','headlight'),cause('An interruption in the fuse, relay, wiring or power supply.','cartridge-fuse')],['lighting','fuse']),
 ]},
 circuit:{scope:'Electrical switching and protection',items:[
  symptom('An electrical load does not operate','A relay or fuse is one element in a larger circuit.',[cause('An open fuse or an interrupted supply path.','cartridge-fuse'),cause('A missing control signal or a switching-contact fault.','automotive-relay')],['relay','fuse']),
 ]},
 visibility:{scope:'Wipers and washer system',items:[
  symptom('Streaking or poor cleaning','Blade contact and washer fluid delivery work together.',[cause('A damaged or worn wiping edge, or contamination on the glass.','wiper-blade'),cause('Low washer fluid or an interruption in pump, hose or nozzle delivery.','washer-reservoir')],['wiper','washer']),
 ]},
 cabin:{scope:'Cabin ventilation filter',items:[
  symptom('Restricted ventilation airflow','The filter is part of the cabin air path.',[cause('A loaded or obstructed filter element.','cabin-filter'),cause('A restriction elsewhere in the ventilation intake or ducting.')],['cabin']),
 ]},
 braking:{scope:'Braking system',items:[
  symptom('Noise or vibration while braking','A squeal or pedal vibration can involve several parts at the wheel.',[cause('Uneven disc wear or a contaminated mounting surface.','brake-rotor'),cause('Pad contact, worn hardware or sticking caliper slides.','brake-caliper')],['brakes']),
  symptom('Uneven pad wear','One pad or one wheel may wear faster than another.',[cause('Caliper pistons or sliding parts not moving freely.','brake-caliper'),cause('Wear or contact problems between the pads and disc.','brake-pad')],['brakes']),
 ]},
 ignition:{scope:'Combustion & ignition',items:[
  symptom('Rough idle or misfiring','Uneven combustion may be felt as shaking or interrupted power.',[cause('Fouling, excessive gap or damage at the spark plug.','spark-plug'),cause('An ignition coil, wiring or supply-voltage problem.')],['ignition']),
  symptom('Misfire under load','A fault can become more apparent when the engine is working harder.',[cause('Worn ignition parts or a spark gap requiring too much voltage.','spark-plug'),cause('Fuel delivery or cylinder sealing can produce similar behavior.','fuel-injector')],['ignition','injector']),
 ]},
 piston:{scope:'Piston, rings & cylinder sealing',items:[
  symptom('Increased oil consumption','Oil can pass into the combustion chamber when sealing deteriorates.',[cause('Worn, stuck or damaged piston rings.','piston'),cause('Wear or damage on the cylinder surface.')],['rings']),
  symptom('Loss of compression or power','Poor sealing can reduce the force available during combustion.',[cause('Ring wear or damage to the piston and bore.','piston'),cause('Valve timing or sealing problems elsewhere in the engine.','cylinder-head')],['rings','timing']),
 ]},
 head:{scope:'Cylinder head & cooling circuit',items:[
  symptom('Oily or discolored coolant','Appearance alone cannot confirm a head-gasket failure.',[cause('A leaking head gasket can allow fluids or gases to cross.','head-gasket'),cause('Mixed, unsuitable or overdue coolant can also discolor the system.','coolant-reservoir')],['head']),
 ]},
 timing:{scope:'Valve timing system',items:[
  symptom('Valve timing no longer matches crankshaft position','A timing fault can affect combustion and, in some engines, cause internal contact.',[cause('A stretched timing chain or a failed camshaft adjuster.','timing-chain'),cause('Valvetrain wear, damage or incorrect clearance.','rocker-arm')],['timing']),
 ]},
 oil:{scope:'Engine lubrication & oil control',items:[
  symptom('Engine uses more oil','Distinguish oil burned inside the engine from oil lost through leaks.',[cause('Ring and cylinder wear can allow oil past the sealing surfaces.','piston'),cause('Lubrication problems and contamination can accelerate wear.','oil-filter')],['rings']),
 ]},
 charging:{scope:'Charging system',items:[
  symptom('Charging light or repeatedly discharged battery','A warning does not isolate the alternator as the cause.',[cause('Drive-belt or charging-unit problems.','alternator'),cause('Battery condition, connections or wiring faults.','battery')],['charging']),
  symptom('Dim or flickering lights','The electrical supply may be inconsistent.',[cause('Intermittent charging or poor electrical connections.','alternator'),cause('A weak battery or other charging-circuit fault.','battery')],['charging']),
 ]},
 starting:{scope:'Starting circuit',items:[
  symptom('Engine does not crank, or cranks slowly','The starter depends on both electrical supply and mechanical load.',[cause('Low battery charge or corroded cable connections.','battery'),cause('A control-circuit or starter fault.','starter')],['starting']),
  symptom('Starter spins but the engine does not turn','The motor may not be transmitting rotation to the engine.',[cause('Damaged ring-gear teeth.','flywheel'),cause('A fault in the starter drive.','starter')],['starting']),
 ]},
 belt:{scope:'Accessory belt drive',items:[
  symptom('Belt squeal or bearing noise','The tensioner and pulley bearings influence belt operation.',[cause('Weak belt tension from a worn tensioner.','belt-tensioner'),cause('A worn pulley bearing.','idler-pulley')],['belt']),
 ]},
 cooling:{scope:'Cooling system',items:[
  symptom('Engine runs too hot','The whole cooling circuit must absorb, move and release heat.',[cause('A circulation problem at the pump or thermostat.','water-pump'),cause('Heat transfer or flow problems at the radiator and hoses.','radiator')],['cooling']),
  symptom('Continuing coolant loss near the pump','Persistent leakage can indicate a damaged mechanical seal.',[cause('Seal-face damage caused by contamination.','water-pump'),cause('Incorrect installation or unsuitable coolant affecting the seal.','coolant-reservoir')],['waterPump']),
 ]},
 damping:{scope:'Shocks, springs & struts',items:[
  symptom('Continued bouncing after a bump','The body should settle rather than keep oscillating.',[cause('Worn damping components.','shock-absorber'),cause('Wear in the strut or its mounts.','suspension')],['damping']),
  symptom('Clunks or excessive fluid leakage','Sounds over bumps and heavy leakage can indicate wear.',[cause('Worn mountings or the damper reaching its travel limit.','suspension'),cause('Failed damper seals allowing working fluid to escape.','shock-absorber')],['damping']),
 ]},
 linkage:{scope:'Suspension links & joints',items:[
  symptom('Knocking over bumps','A knock may come from a joint or mounting rather than the spring.',[cause('Worn control-arm joints or bushings.','lower-control-arm'),cause('Wear in steering-linkage joints.','outer-tie-rod')],['steering']),
  symptom('Vehicle pulls or wanders','Several alignment and chassis issues can feel similar.',[cause('Worn joints or bushings.','upper-control-arm'),cause('Uneven tire pressure or alignment.','tire')],['steering']),
 ]},
 steering:{scope:'Steering system',items:[
  symptom('Loose steering or wandering','Excessive play can come from several connections.',[cause('Tie-rod or steering-gear wear.','outer-tie-rod'),cause('Worn chassis joints or bushings.','lower-control-arm')],['steering']),
  symptom('Steering becomes harder to turn','This is a system symptom rather than proof of a failed steering wheel.',[cause('Low hydraulic fluid or a pump fault in an assisted system.','power-steering-pump'),cause('A drive-belt or steering-gear problem.','steering-gearbox')],['steering']),
 ]},
 wheels:{scope:'Tires & wheel balance',items:[
  symptom('Uneven tread wear','Different patterns suggest different conditions.',[cause('Incorrect pressure can change center or shoulder wear.','tire'),cause('Alignment, balance or suspension wear can produce irregular patterns.','suspension')],['wheels']),
 ]},
 hub:{scope:'Wheel hub & bearing',items:[
  symptom('Growling noise or excessive play','Bearing noise can appear to come from the wrong side of the vehicle.',[cause('Wear in the hub bearing.','wheel-hub'),cause('Damage or looseness elsewhere at the wheel end.')],['hub']),
  symptom('ABS warning at a wheel','The hub assembly may include a wheel-speed sensor.',[cause('Sensor, wiring or connector faults.','wheel-hub'),cause('A fault elsewhere in the ABS circuit; codes need interpretation.')],['hub']),
 ]},
 clutch:{scope:'Clutch & flywheel interfaces',items:[
  symptom('Whistling or rattling with clutch operation','When the sound occurs is important to diagnosis.',[cause('A release or pilot-bearing issue, or shaft misalignment.','manual-transmission'),cause('Damper wear or incorrect clutch installation.','clutch-plate')],['clutch']),
 ]},
 drivetrain:{scope:'Transmission & driveline',items:[
  symptom('Rattle or vibration when shifting','The gearbox and connected components can produce similar symptoms.',[cause('Worn bearings, synchronizing parts or an incorrect oil level.','manual-transmission'),cause('A clutch, flywheel or interacting engine component.','flywheel')],['transmission']),
 ]},
 induction:{scope:'Air, fuel & boost system',items:[
  symptom('Reduced power','A boost complaint can originate outside the turbocharger.',[cause('Restricted filters or damaged intake hoses.','air-filter'),cause('Fuel delivery or exhaust restrictions.','fuel-injector')],['turbo']),
  symptom('Unusual noise or excessive smoke','These symptoms require a system-level investigation.',[cause('Leaking pipework or loose supports.','intake-manifold'),cause('Lubrication or air-supply problems.','turbocharger')],['turbo']),
 ]},
 fuel:{scope:'Fuel supply',items:[
  symptom('Hard starting, hesitation or stalling','Fuel quality and delivery can disturb combustion.',[cause('Contamination in the tank, filter or fuel circuit.','fuel-filter'),cause('Unstable or restricted fuel delivery.','fuel-pump')],['fuel','injector']),
 ]},
 injector:{scope:'Fuel injection',items:[
  symptom('Rough idle, misfire or surging','Irregular fuel delivery can make cylinder output uneven.',[cause('Restricted delivery or too much fuel from an injector.','fuel-injector'),cause('Fuel contamination elsewhere in the circuit.','fuel-filter')],['injector','fuel']),
  symptom('Fuel visible around an injector','The leakage point must be identified before attributing the fault.',[cause('Damage to the injector body.','fuel-injector'),cause('A worn injector seal.')],['injector']),
 ]},
 exhaust:{scope:'Exhaust system',items:[
  symptom('Louder exhaust, popping or hissing','A leak can change the sound and engine operation.',[cause('Corrosion, a crack or a weakened exhaust joint.','exhaust-assembly'),cause('Worn hangers allowing excessive movement.','muffler')],['exhaust']),
 ]},
 catalyst:{scope:'Exhaust treatment',items:[
  symptom('Converter efficiency fault or restriction','A converter problem can be the result of another engine fault.',[cause('Misfiring or an incorrect air-fuel mixture overheating the substrate.','spark-plug'),cause('Oil, coolant contamination or physical damage.','catalytic-converter')],['catalyst']),
 ]},
 electric:{scope:'Electric drive · vehicle-specific examples',items:[
  symptom('Reduced-power or temperature warning','Warning meanings depend on the vehicle. Ford’s example distinguishes battery, motor-coolant and powertrain warnings.',[cause('A motor-cooling condition.','electric-motor'),cause('A battery or powertrain-system condition; the warning alone does not identify the failed part.')],['electric']),
 ]},
 mirrors:{scope:'Mirror visibility · general observations',items:[symptom('Blurred, obstructed or unstable view','Look at the mirror surface and how securely its housing is held.',[cause('Damaged or displaced mirror glass.'),cause('A loose housing or mounting point.')],[])]},
 visual:{scope:'Visible condition · general observations',items:[
  symptom('Damage, movement or an obstructed view','Visible condition and mounting integrity matter for structural supports.',[cause('Cracks, impact damage or a loose mounting.'),cause('Corrosion or distortion around a mounting area.')],[]),
 ]},
};
const byId={
 'serpentine-belt':'belt','timing-belt':'timing','timing-chain-guide':'timing','timing-chain-tensioner':'timing','timing-chain-clip':'timing',
 'intake-manifold-gasket':'induction','air-filter-housing':'induction','strut-top-mount':'visual','ball-bearing':'visual','oil-seal':'visual',
 'cabin-filter':'cabin','washer-reservoir':'visibility','wiper-blade':'visibility',
 'automotive-relay':'circuit','cartridge-fuse':'circuit','headlight':'lighting','tail-light':'lighting',
 'h1-bulb':'lighting','h7-bulb':'lighting','h11-bulb':'lighting','p21w-bulb':'lighting','py21w-bulb':'lighting','w5w-bulb':'lighting','c5w-bulb':'lighting',
 'piston':'piston','crankshaft':'piston','cylinder-head':'head','head-gasket':'head',
 'camshaft':'timing','rocker-arm':'timing','valve-lifter':'timing','timing-chain':'timing','cam-sprocket':'timing','crank-sprocket':'timing','intermediate-sprocket':'timing',
 'oil-pump':'oil','oil-pan':'oil','oil-filter':'oil','spark-plug':'ignition','belt-tensioner':'belt','idler-pulley':'belt','engine-mount':'visual',
 'alternator':'charging','battery':'starting','starter':'starting','engine-control-module':'ignition',
 'side-mirror':'mirrors','rear-view-mirror':'mirrors','clutch-plate':'clutch','flywheel':'clutch','wheel-hub':'hub','fuel-injector':'injector','air-filter':'induction','intake-manifold':'induction','catalytic-converter':'catalyst',
 'suspension':'damping','shock-absorber':'damping','front-coilover':'damping','rear-coilover':'damping',
};
const byCategory={'Powertrain':'ignition','Engine internals':'piston','Engine accessories':'belt','Braking':'braking','Suspension':'linkage','Electrical':'charging','Drivetrain':'drivetrain','Cooling':'cooling','Fuel & intake':'fuel','Forced induction':'induction','Exhaust':'exhaust','Steering':'steering','Wheels':'wheels','Body & structure':'visual','Electric drive':'electric'};
export function symptomsFor(asset){const key=byId[asset.id]??byCategory[asset.category]??'visual';return {...profiles[key],key};}
