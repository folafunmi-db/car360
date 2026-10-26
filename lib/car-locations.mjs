import additionalAssets from './additional-assets.json' with { type: 'json' };
const additionalLocations = Object.fromEntries(additionalAssets.map(asset => [asset.id, asset.location]));
// Illustrative packaging for a generic front-engine passenger car, in metres.
// These are teaching anchors, not source-authored vehicle fitment coordinates.
export const carLocations = {
 ...additionalLocations,
 engine: { point: [1.22, .62, 0], yaw: 0, label: 'Front engine bay', detail: 'The engine sits ahead of the passenger cabin in this typical front-engine layout.' },
 v8: { point: [1.22, .62, 0], yaw: 0, label: 'Front engine bay', detail: 'A typical front-engine location; this schematic is not verified vehicle fitment.' },
 v12: { point: [1.22, .62, 0], yaw: 0, label: 'Front engine bay', detail: 'A typical front-engine location; actual V12 packaging varies by vehicle.' },
 alternator: { point: [1.62, .70, .26], yaw: 0, label: 'Engine accessory drive', detail: 'The alternator mounts beside the engine, where a belt can drive its pulley.' },
 brakes: { point: [1.35, .36, .86], yaw: Math.PI / 2, label: 'Front wheel · disc brake', detail: 'The brake disc turns with the wheel hub, with the caliper mounted around its edge.' },
 suspension: { point: [1.35, .74, .72], yaw: 0, label: 'Front wheel · suspension tower', detail: 'The strut sits above the wheel, linking the wheel assembly to the vehicle body.' },
};


// More specific anchors for the chosen generic front-engine, longitudinal layout.
const anchors={
 'oil-pan':[1.22,.25,0],
 'wheel-hub':[1.35,.36,.82], 'brake-pad':[1.35,.50,.86], 'brake-caliper':[1.35,.51,.86],
 'ball-bearing':[1.35,.36,.82], 'axle-shaft':[1.35,.36,.43],
 'upper-control-arm':[1.35,.57,.60], 'lower-control-arm':[1.35,.30,.60], 'control-arm-link':[1.35,.34,.56],
 'inner-tie-rod':[1.15,.40,.45], 'outer-tie-rod':[1.15,.40,.73], 'steering-rack-boot':[1.15,.40,.27],
 'side-mirror':[.55,1.12,.98], 'front-door':[.33,.90,.88], 'rear-door':[-.765,.90,.88],
 'windscreen':[.70,1.28,0], 'wiper-blade':[.94,1.04,.27],
 'roof-panel':[-.265,1.46,0], 'headlining':[-.265,1.34,0], 'bonnet':[1.645,1.015,0],
 'flywheel':[.78,.48,0], 'clutch-plate':[.74,.48,0],
};
for(const [id,point] of Object.entries(anchors))carLocations[id]={...carLocations[id],point};
