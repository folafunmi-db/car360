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

