// Typical functional relationships, never a claim of vehicle-specific fitment.
const rule=(pattern,order,insight,relationships)=>({pattern,order,insight,relationships});
const rules=[
 rule(/caliper/i,10,'The caliper wraps around the disc so opposing pads can clamp its faces.',[['Acts on','Brake pads',/pad/i],['Reacts against','Rotor',/rotor|disc(?: geometry)?/i]]),
 rule(/rotor|disc(?: geometry)?/i,30,'The broad annular faces provide a friction track; the center locates the disc at the hub.',[['Receives friction from','Brake pads',/pad/i],['Rotates with','Wheel hub',/hub/i]]),
 rule(/brake pad/i,20,'A broad friction face spreads contact pressure against the rotor.',[['Receives force from','Caliper',/caliper/i],['Acts on','Rotor',/rotor|disc(?: geometry)?/i]]),
 rule(/piston body/i,10,'The crown faces combustion pressure; the cylindrical skirt guides travel in the bore.',[['Transfers force through','Piston pin',/piston pin/i],['Sealed by','Compression rings',/compression ring/i]]),
 rule(/compression ring/i,20,'A split circular shape fits the cylinder wall while allowing the ring to expand.',[['Fits around','Piston body',/piston body/i],['Seals against','Cylinder wall',/cylinder wall/i]]),
 rule(/oil control ring/i,25,'Thin rails and an expander control the oil film around the piston.',[['Fits around','Piston body',/piston body/i],['Acts on','Cylinder wall',/cylinder wall/i]]),
 rule(/piston pin/i,30,'The cylindrical pin makes a pivot across the piston and rod small end.',[['Connects','Piston body',/piston body/i],['Connects','Connecting rod',/^connecting rod$/i]]),
 rule(/^connecting rod$/i,40,'The long shank links two bearing ends, transferring force between piston and crankshaft.',[['Receives force through','Piston pin',/piston pin/i],['Drives','Crankshaft',/crankshaft/i]]),
 rule(/connecting rod fastener/i,45,'Paired fasteners clamp the rod joint around its bearing area.',[['Secures','Connecting rod',/^connecting rod$/i]]),
 rule(/crankshaft/i,50,'Offset crankpins let connecting-rod forces produce torque about the main shaft axis.',[['Receives force from','Connecting rods',/^connecting rod$/i],['Drives','Flywheel',/flywheel/i]]),
 rule(/camshaft/i,10,'Raised cam profiles vary the follower position as the shaft turns.',[['Receives timed rotation from','Timing drive',/chain|sprocket|belt/i],['Acts through','Valve followers',/lifter|rocker/i]]),
 rule(/rocker|lifter/i,20,'Contact surfaces transfer cam motion through the valve train.',[['Receives motion from','Camshaft',/camshaft/i],['Acts on','Valves',/^valve(?: geometry)?/i]]),
 rule(/coil spring/i,10,'The helix deflects under axial load, storing elastic energy.',[['Acts through','Spring seats',/spring seat/i],['Works alongside','Damper',/damper|strut body/i]]),
 rule(/spring seat|spring adjustment/i,20,'The circular support locates the spring end and carries its load.',[['Supports','Coil spring',/coil spring/i],['Transfers load to','Suspension body',/strut body|damper body/i]]),
 rule(/damper|strut body|shock absorber/i,30,'A long tube accommodates axial suspension travel; internal flow resists motion.',[['Controls motion alongside','Coil spring',/coil spring/i],['Transfers load through','Mounts',/mount|bracket/i]]),
 rule(/mounting plate|mounting bracket|mounting eye|spring seat \/ mount/i,40,'A plate, bracket or eye provides a load-carrying attachment interface.',[['Supports','Suspension unit',/damper|strut body/i]]),
 rule(/belt pulley|pulley/i,10,'A circular rim carries the belt around a rotating shaft.',[['Receives motion from','Drive belt',/drive belt/i],['Drives','Rotating shaft',/shaft|rotor/i]]),
 rule(/drive belt/i,10,'A flexible loop links pulleys while following their curved paths.',[['Transfers motion to','Pulleys',/pulley/i]]),
 rule(/stator/i,20,'The stationary ring surrounds the rotor so a changing magnetic field can induce current.',[['Interacts with','Rotor',/^rotor$/i],['Supplies AC to','Rectifier',/rectifier/i]]),
 rule(/alternator housing|housing region/i,40,'Ventilated castings support the rotating assembly and admit cooling air.',[['Supports','Alternator internals',/stator/i]]),
 rule(/filter medium|filter media|pleated filter/i,10,'Pleats provide a large filtering surface within a compact package.',[['Supported by','Filter frame',/support frame/i],['Sealed by','Perimeter seal',/perimeter seal/i]]),
 rule(/perimeter seal/i,20,'A continuous perimeter closes the path around the filtering element.',[['Surrounds','Filter medium',/filter medium|pleated filter/i]]),
 rule(/filter support frame/i,30,'The frame locates the pleated element in its housing.',[['Supports','Filter medium',/filter medium|pleated filter/i]]),
 rule(/battery terminal/i,10,'Posts provide contact surfaces for the vehicle’s cable clamps.',[['Connects to','Vehicle electrical circuit',/electrical circuit/i]]),
 rule(/battery case|cell caps/i,20,'The enclosure and closures contain the cell assembly.',[['Contains','Battery cells',/battery cells/i]]),
 rule(/mirror element/i,10,'A broad reflective surface provides a rearward field of view.',[['Supported by','Mirror housing',/mirror housing/i]]),
 rule(/mirror housing|mirror support joint|mirror mounting base/i,20,'The support structure holds the reflective element in its viewing position.',[['Positions','Mirror element',/mirror element/i]]),
 rule(/input shaft/i,10,'Shaft interfaces transmit torque while bearings support rotation.',[['Receives rotation from','Clutch',/clutch/i],['Transfers rotation to','Gear train',/gear/i]]),
 rule(/output shaft/i,30,'The output shaft carries the transmission’s selected rotation toward the driveline.',[['Receives rotation from','Gear train',/gear/i],['Drives','Driveline',/drive shaft/i]]),
 rule(/gear|sprocket/i,20,'Teeth transmit force through engagement with another gear or chain.',[['Engages','Mating gear or chain',/gear|chain/i]]),
 rule(/yoke|cross joint/i,20,'A fork and cross connection permits an angle between rotating shaft sections.',[['Connects','Drive shaft sections',/shaft/i]]),
];
/** @param {string} label @param {{id:string,label:string}[]} groups @param {string|null} selfId */
export function componentTeaching(label,groups=[],selfId=null){
 const match=rules.find(rule=>rule.pattern.test(label));
 if(!match)return {order:100,insight:null,relationships:[]};
 return {...match,relationships:match.relationships.map(([verb,target,pattern])=>{
  const group=groups.find(group=>group.id!==selfId&&pattern.test(group.label));
  return {verb,target:group?.label??target,group:group?.id??null};
 })};
}
export function orderedComponents(groups){
 return groups.map((group,index)=>({group,index,order:componentTeaching(group.label).order})).sort((a,b)=>a.order-b.order||a.index-b.index).map(item=>item.group);
}
