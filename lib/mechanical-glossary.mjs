export const glossary=[
 ['Torque','A turning effect produced by force acting at a distance from an axis.','A connecting rod produces torque about the crankshaft axis.'],
 ['Hydraulic pressure','Force per unit area carried by a liquid.','Brake fluid pressure acts on a caliper piston to produce a clamping force.'],
 ['Damping','Resistance to motion that dissipates energy, usually as heat.','A suspension damper controls how quickly the suspension moves.'],
 ['Damper','A device that resists motion and reduces repeated oscillation.','It works with the spring rather than replacing its load-supporting role.'],
 ['Journal','A shaft surface supported by a bearing.','Main journals support a crankshaft as it rotates.'],
 ['Crankpin','An offset crankshaft bearing surface connected to a connecting rod.','Its offset lets piston force turn the crankshaft.'],
 ['Bearing','A support that allows relative movement while carrying load.','A wheel bearing lets the hub rotate while supporting vehicle loads.'],
 ['Bushing','A sleeve or compliant insert used at a supported connection.','A suspension bushing allows controlled movement and reduces transmitted vibration.'],
 ['Friction','A force that opposes relative sliding between contacting surfaces.','Brake pads create friction against the rotor.'],
 ['Rotor','The rotating member of a machine, or the rotating disc in a disc brake.','An alternator rotor and a brake rotor have different functions.'],
 ['Stator','The stationary electromagnetic part of a motor or generator.','Alternator stator windings generate alternating current.'],
 ['Rectifier','An electrical device that converts alternating current to direct current.','An alternator uses rectifier diodes to supply the vehicle circuit.'],
 ['Combustion','A chemical reaction that releases heat as fuel reacts with oxygen.','Expanding combustion gases push on a piston.'],
 ['Compression','A reduction in volume under load or pressure.','A piston compresses the cylinder charge before combustion.'],
 ['Cylinder','The bore in which a piston moves.','Its wall guides the piston and provides a sealing surface for its rings.'],
 ['Valve','A component that opens, closes or regulates a flow path.','An intake valve controls entry into an engine cylinder.'],
 ['Camshaft','A shaft with shaped lobes that coordinate valve-train movement.','Cam profiles determine follower lift as the shaft rotates.'],
 ['Crankshaft','A shaft with offset crankpins that converts piston forces into torque.','Connecting rods join pistons to its crankpins.'],
 ['Connecting rod','A link that transfers force between a piston and crankshaft.','Its small end joins the piston pin; its big end surrounds a crankpin.'],
 ['Piston pin','The pivot connecting a piston to the connecting rod small end.','It allows the rod angle to change as the crankshaft rotates.'],
 ['Plenum','A shared chamber that distributes a gas flow.','An intake plenum supplies air to multiple runners.'],
 ['Manifold','A passage assembly that distributes or collects flow.','An exhaust manifold collects gases from cylinder exhaust ports.'],
 ['Impeller','A rotating part that transfers energy to a fluid.','A coolant pump impeller circulates coolant.'],
 ['Pulley','A wheel that guides a belt or transfers force between a belt and shaft.','The engine belt turns an alternator pulley.'],
 ['Sprocket','A toothed wheel designed to engage a chain.','A camshaft sprocket receives motion from a timing chain.'],
 ['Spline','A set of matching ridges and grooves that transmits torque between parts.','A clutch hub can engage a transmission shaft through splines.'],
 ['Clutch','A mechanism that connects or disconnects a rotating drive.','A manual-transmission clutch couples engine rotation to the input shaft.'],
 ['Differential','A mechanism that allows driven wheels to turn at different speeds.','The outer wheel travels farther than the inner wheel during a turn.'],
 ['Spring rate','The change in spring force for a given change in deflection.','A higher linear spring rate requires more force for the same compression.'],
 ['Preload','Load applied before additional operating movement occurs.','An installed coil spring may already carry compression.'],
 ['Gasket','A seal placed between mating surfaces.','A head gasket seals the block-to-head joint.'],
 ['Clearance','A designed gap between parts.','Brake running clearance allows the released rotor to turn with little drag.'],
 ['Coil spring','A helical spring that stores energy when deflected.','It supports suspension load while the damper controls movement speed.'],
 ['Caliper','The brake assembly that supports the pads and applies their clamping force.','Hydraulic pistons press the pads against the disc.'],
].map(([term,definition,example])=>({term,definition,example}));
const plurals=new Set(['Damper','Journal','Crankpin','Bearing','Bushing','Rotor','Stator','Rectifier','Cylinder','Valve','Camshaft','Crankshaft','Connecting rod','Piston pin','Plenum','Manifold','Impeller','Pulley','Sprocket','Spline','Clutch','Differential','Gasket','Coil spring','Caliper']);
const aliases=glossary.flatMap(entry=>[{text:entry.term,entry},...(plurals.has(entry.term)?[{text:entry.term+(entry.term==='Clutch'?'es':'s'),entry}]:[])]);
const escaped=aliases.map(({text})=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length);
const pattern=new RegExp(`\\b(${escaped.join('|')})\\b`,'gi');
const byTerm=new Map(aliases.map(({text,entry})=>[text.toLowerCase(),entry]));
/** @param {string} text */
export function glossarySegments(text){
 return text.split(pattern).filter(Boolean).map(text=>({text,entry:byTerm.get(text.toLowerCase())??null}));
}
/** @param {string} query */
export function searchGlossary(query){const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);return glossary.filter(entry=>terms.every(term=>entry.term.toLowerCase().includes(term)));}
