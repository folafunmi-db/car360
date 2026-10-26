# In-car placement

The car uses **+X front, +Y up and +Z toward the displayed outer wheel**. It represents a generic front-engine longitudinal layout, not one vehicle's matched component kit.

`lib/car-placement.mjs` records source axes for installation. Axes were inspected using six orthographic views of the original converted meshes, source part names/materials, and inventory positions. Rotations are proper quaternions; no reflection, rescaling, mesh rewriting or material changes are used. Models already upright retain their source orientation unless an installation rule is specified. Flexible hoses and vehicle-dependent mounts remain illustrative rather than exact fitment.

Examples:

- Brake assembly and wheel rim: source +X face toward outer +Z.
- Standalone brake rotor: source +Y face toward outer +Z.
- Wheel hub: studs extend along source -Y, which faces outer +Z.
- Alternator: source +Y pulley end toward the front. V6 and V12 drive belts are at source -X, while the V8 belt is at +X.
- Oil pan: source +Y sump points downward, source +Z length aligns with the engine, and the anchor is under the engine.
- Flat sprockets, flywheel and belt layouts rotate into a vertical plane perpendicular to the longitudinal crankshaft.
- Doors retain up +Y while their exterior source +X side faces outer +Z. Fender source +Y panels rotate upright.
- Headlight retains the upright Part detail frame, with source +X facing forward, tail-light source +X lens faces rearward, and side-mirror source +X glass faces back toward the driver.
- Windscreen and wiper incline with the front cabin; the steering wheel faces rearward and slightly upward.

The wrapper transforms around the source assembly centre only in **In the car** mode. The schematic stays upright. **Part detail** restores the wrapper to identity. Child part transforms, handles, explosion offsets, source IDs, shared cached buffers and textures remain untouched. Selection, framing, section planes and raycasts operate in world space.

`carLocations` supplies anchor points. Wheel hubs/bearings, tie rods, control arms, doors, mirrors, flywheel and windscreen have specific anchors instead of broad category defaults. Legacy yaw fields in catalog metadata are no longer applied to the schematic.

References for mechanical relationships (these do not establish OEM coordinates for the source models):

- [Brembo disc replacement guide](https://www.bremboparts.com/en/media/page/documents/8b6fd884-e07b-4e99-96b2-16c493862e44): brake disc mounts on the hub.
- [DENSO starter and alternator manual](https://assets.denso-am.eu/production/attachments/Starter-Alternator-Manual-English.pdf): alternator pulley is driven from the engine crankshaft pulley by a belt.
- [Monroe strut installation guide](https://www.monroe.com/technical-resources/installation-guides/quick-strut-installation-instructions.html): upper mount at the tower, lower mounting at the knuckle; orientation varies with the vehicle.

Tests cover signed outward/front/up directions, finite unit rotations, unchanged anchors, no accumulation over repeated mode switches, and preservation of user part transforms for all 122 models.

## Schematic proportions

`car-context-fit.mjs` measures the assembled source bounds after the installation rotation. The viewer passes those bounds once when building the schematic; explosion and selection never change its size. Wheels/rims, body panels and complete engines have named reference envelopes. Tiny accessories do not determine vehicle size. These reference proportions are authored illustration choices, not assertions of matched vehicle dimensions.

Only schematic vertices change: source mesh coordinates, materials, textures, units, part pivots and the installation wrapper stay at scale 1. Cabin height, body width and length can respond independently; long roof panels stretch the cabin section without doubling the bonnet and boot. Wheels and wheel arches are built separately as true circles, and their centres, ground clearance, axle lines, locator and fitted anchor move together. Dimensions have bounded fallback values. Front/rear doors use the centres of their respective door openings.

Tests use all 122 inventories to check finite fitted coordinates and anchors, and exercise rim/tyre diameters, roof span, door height, unchanged small-part proportions and circular wheels.
