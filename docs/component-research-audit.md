# Component research audit

Reviewed 2026-10-24. 122 catalog models, 295 reference anatomy entries, 172 selectable named groups, 36 models with component guides.

Technical references describe typical construction and function, not exact vehicle fitment. A catalog title identifies a complete asset; it does not identify every disconnected island inside it. Source-named groups are geometry groups, not a service bill of materials. Only explicit source names or isolated-geometry reviews receive new matches. Anonymous and hidden components remain reference-only.

No model geometry, materials, textures, transforms, triangle counts, or stable IDs are changed by this enrichment. Runtime mapping lives in [component-research.mjs](../lib/component-research.mjs). Re-run with `node scripts/audit-component-research.mjs`.

## Catalog coverage

| Model | Named groups | Unresolved regions | Reference components |
| --- | ---: | ---: | --- |
| adjustable-end-link | 0 | 13 / 13 | Link body; Ball joint |
| air-filter | 3 | 0 / 5 | Filter medium; Filter seal; Support frame |
| air-filter-housing | 4 | 0 / 6 | Housing; Connections |
| alternator | 3 | 275 / 279 | Pulley; Rotor; Stator; Rectifier; Regulator |
| automatic-transmission | 2 | 1 / 90 | Shafts; Transmission housing |
| automotive-relay | 2 | 12 / 17 | Control circuit; Load contacts |
| axle-shaft | 1 | 0 / 12 | Shaft; CV joints; Joint boots |
| ball-bearing | 3 | 2 / 22 | Inner and outer rings; Balls; Cage |
| battery | 4 | 9 / 20 | Battery case; Terminals; Plate groups; Separators |
| belt-tensioner | 2 | 0 / 7 | Pulley; Tensioner arm and base |
| bonnet | 1 | 0 / 7 | Panel body; Attachment interfaces |
| boot-lid | 1 | 0 / 1 | Panel body; Attachment interfaces |
| brake-booster | 1 | 0 / 30 | Booster body; Vacuum connection |
| brake-caliper | 1 | 0 / 47 | Caliper body; Pistons; Seals and dust boots |
| brake-hose | 0 | 14 / 14 | Flexible hose; End fittings |
| brake-pad | 1 | 0 / 3 | Friction material; Backing plate |
| brake-rotor | 1 | 0 / 22 | Friction ring; Rotor hat |
| brakes | 2 | 55 / 58 | Rotor; Caliper; Brake pads; Caliper pistons |
| c5w-bulb | 0 | 8 / 8 | Filament; Base and contacts |
| cabin-filter | 2 | 0 / 6 | Filter medium; Frame and seal |
| cam-sprocket | 1 | 0 / 2 | Sprocket teeth; Hub |
| camshaft | 2 | 0 / 4 | Cam lobes; Bearing journals; Drive end |
| car-frame | 0 | 161 / 161 | Frame structure |
| carburetor | 1 | 0 / 70 | Float and bowl; Metering jets; Throttle plate |
| cartridge-fuse | 0 | 5 / 5 | Fuse element; Terminals |
| catalytic-converter | 1 | 0 / 10 | Catalyst substrate; Outer shell; Pipe connections |
| clutch-plate | 1 | 0 / 71 | Friction linings; Splined hub; Torsion damper |
| control-arm-link | 0 | 8 / 8 | Link body; Bushing |
| coolant-hose | 0 | 5 / 5 | Hose body; Hose connections |
| coolant-reservoir | 2 | 3 / 13 | Reservoir tank; Cap |
| crank-sprocket | 1 | 0 / 2 | Sprocket teeth; Hub |
| crankshaft | 1 | 0 / 1 | Crankshaft; Main journals; Crankpins |
| cylinder-head | 0 | 123 / 123 | Head casting; Valves; Valve springs; Camshaft |
| differential | 1 | 0 / 11 | Gear; Differential carrier; Housing |
| drive-shaft | 2 | 0 / 24 | Universal joint; Yokes |
| electric-motor | 0 | 94 / 94 | Stator; Rotor; Housing |
| engine | 4 | 833 / 838 | Cylinder block; Cylinder head; Pistons and connecting rods; Crankshaft; Camshaft |
| engine-control-module | 0 | 195 / 195 | Control electronics; Housing; Connectors |
| engine-mount | 1 | 0 / 17 | Mount body; Compliant element |
| exhaust-assembly | 1 | 0 / 79 | Exhaust pipes; Muffler; Hangers and connections |
| exhaust-manifold | 0 | 2 / 2 | Branches; Collector |
| fan-shroud | 1 | 0 / 1 | Shroud |
| flywheel | 0 | 2 / 2 | Flywheel body; Starter ring gear |
| front-bumper | 0 | 6 / 6 | Panel body; Attachment interfaces |
| front-coilover | 7 | 26 / 35 | Coil spring; Damper; Upper mount; Spring seats |
| front-differential | 1 | 36 / 39 | Gear; Housing |
| front-door | 0 | 8 / 8 | Panel body; Attachment interfaces |
| front-fender | 1 | 0 / 1 | Panel body; Attachment interfaces |
| fuel-filter | 1 | 0 / 11 | Filter medium; Filter body |
| fuel-hose | 0 | 7 / 7 | Hose body; End connections |
| fuel-injector | 1 | 0 / 14 | Injector nozzle; Control valve; Electrical connector |
| fuel-pump | 1 | 0 / 30 | Electric pump; Fuel connections |
| fuel-tank | 1 | 0 / 5 | Tank body; Outlet connection |
| grille | 0 | 224 / 224 | Panel body; Attachment interfaces |
| h1-bulb | 0 | 11 / 11 | Filament; Base and contacts |
| h11-bulb | 0 | 17 / 17 | Filament; Base and contacts |
| h7-bulb | 4 | 9 / 17 | Filament; Base and contacts |
| head-gasket | 0 | 3 / 3 | Gasket body; Cylinder sealing regions |
| headlight | 0 | 58 / 58 | Lens and optics; Housing |
| headlining | 1 | 0 / 1 | Panel body; Attachment interfaces |
| idler-pulley | 1 | 0 / 3 | Pulley; Center bearing |
| inner-tie-rod | 0 | 2 / 2 | Link body; Ball joint |
| intake-manifold | 1 | 0 / 4 | Plenum; Runners |
| intake-manifold-gasket | 0 | 13 / 13 | Sealing contour |
| intermediate-sprocket | 1 | 0 / 1 | Sprocket teeth; Hub |
| lower-control-arm | 0 | 8 / 8 | Link body; Bushing; Ball joint |
| manual-transmission | 4 | 0 / 99 | Input shaft; Output shaft; Idler gear; Transmission housing |
| master-cylinder | 1 | 0 / 11 | Cylinder body; Pistons |
| muffler | 1 | 0 / 4 | Muffler body; Inlet and outlet pipes |
| oil-filter | 1 | 0 / 8 | Filter element; Filter body |
| oil-pan | 0 | 2 / 2 | Sump body; Mounting flange |
| oil-pump | 2 | 0 / 274 | Gear; Pump housing |
| oil-seal | 0 | 2 / 2 | Sealing lip; Seal body |
| outer-tie-rod | 0 | 7 / 7 | Link body; Ball joint |
| p21w-bulb | 4 | 1 / 8 | Filament; Base and contacts |
| piston | 6 | 2 / 14 | Piston body; Compression rings; Oil control ring; Piston pin; Connecting rod |
| power-steering-pump | 2 | 0 / 22 | Pulley; Pump body |
| py21w-bulb | 0 | 8 / 8 | Filament; Base and contacts |
| radiator | 1 | 0 / 99 | Heat exchanger core; Coolant tanks; Connections |
| rear-bumper | 1 | 0 / 1 | Panel body; Attachment interfaces |
| rear-coilover | 7 | 26 / 35 | Coil spring; Damper; Upper mount; Spring seats |
| rear-door | 0 | 3 / 3 | Panel body; Attachment interfaces |
| rear-fender | 1 | 0 / 1 | Panel body; Attachment interfaces |
| rear-view-mirror | 4 | 2 / 6 | Mirror element; Housing and mount |
| resonator | 1 | 0 / 1 | Resonator body |
| rocker-arm | 1 | 0 / 2 | Rocker arm; Pivot and contact surfaces |
| roof-panel | 0 | 68 / 68 | Panel body; Attachment interfaces |
| serpentine-belt | 1 | 0 / 1 | Belt ribs; Belt body |
| shock-absorber | 1 | 0 / 17 | Damper; Coil spring; Mounting eyes |
| side-mirror | 0 | 13 / 13 | Mirror element; Housing and mount |
| side-skirt | 1 | 0 / 1 | Panel body; Attachment interfaces |
| spark-plug | 3 | 0 / 5 | Insulator; Terminal; Metal shell; Electrodes |
| spoiler | 0 | 92 / 92 | Panel body; Attachment interfaces |
| stabilizer-link | 0 | 13 / 13 | Link body; Bushing |
| starter | 2 | 0 / 38 | Starter motor; Drive pinion; Solenoid |
| steering-gearbox | 2 | 17 / 34 | Gear; Housing |
| steering-rack-boot | 1 | 0 / 1 | Protective bellows |
| steering-wheel | 2 | 134 / 156 | Rim and spokes; Buttons; Paddles |
| strut-top-mount | 3 | 0 / 12 | Mounting plate; Central support |
| supercharger | 1 | 181 / 188 | Rotors; Pulley; Housing |
| suspension | 15 | 0 / 15 | Coil spring; Damper; Upper mount; Spring seats |
| tail-light | 0 | 57 / 57 | Lens; Housing |
| thermostat | 1 | 0 / 14 | Temperature actuator; Valve |
| timing-belt | 1 | 0 / 1 | Belt teeth; Belt body |
| timing-chain | 1 | 0 / 312 | Chain links; Pins and joints |
| timing-chain-clip | 1 | 0 / 1 | Clip body; Mounting holes |
| timing-chain-guide | 2 | 0 / 2 | Guide surface; Mounting structure |
| timing-chain-tensioner | 5 | 0 / 8 | Tensioner body; Loading mechanism |
| tire | 1 | 0 / 1 | Tread; Sidewall; Bead |
| transfer-case | 2 | 5 / 42 | Gear; Shaft; Case |
| turbocharger | 2 | 31 / 37 | Turbine wheel; Compressor wheel; Center housing; Compressor and turbine housings |
| upper-control-arm | 0 | 7 / 7 | Link body; Bushing; Ball joint |
| v12 | 4 | 1050 / 1057 | Cylinder block; Cylinder head; Pistons and connecting rods; Crankshaft; Camshaft |
| v8 | 2 | 305 / 308 | Cylinder block; Cylinder head; Pistons and connecting rods; Crankshaft; Camshaft |
| valve-lifter | 1 | 0 / 3 | Lifter body |
| w5w-bulb | 0 | 7 / 7 | Filament; Base and contacts |
| washer-reservoir | 3 | 33 / 36 | Reservoir; Filler neck and cap |
| water-pump | 0 | 40 / 40 | Impeller; Pump body; Shaft seal |
| wheel-hub | 0 | 34 / 34 | Hub flange; Wheel bearing |
| wheel-rim | 1 | 0 / 2 | Rim barrel; Wheel center |
| windscreen | 1 | 9 / 10 | Glazing; Perimeter joint |
| wiper-blade | 0 | 28 / 28 | Wiping element; Blade support |

## Evidence and technical references

### adjustable-end-link

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### air-filter

- **Pleated filter medium** — Visually reviewed identity; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.
- **Perimeter seal** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0004`.
- **Filter support frame** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0005`.

- [MANN-FILTER · Filter media and seals](https://www.mann-filter.com/content/dam/website/mann-filter/mann-filter-com/en/documents/MF_Guide_Qualitaetsvergleich_A5_EN_final.pdf)

### air-filter-housing

- **Air cleaner housing** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Fuel filter geometry** — Source-named geometry; 3 region(s). IDs: `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`.
- **Housing fastener** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0005`.
- **Housing retaining clip** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0006`.

- [MANN-FILTER · Filter media and seals](https://www.mann-filter.com/content/dam/website/mann-filter/mann-filter-com/en/documents/MF_Guide_Qualitaetsvergleich_A5_EN_final.pdf)

### alternator

- **Alternator housing** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0003`.
- **Stator core region** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0004`.
- **Belt pulley** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0178`.

- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)
- [DENSO · Starter and alternator components](https://assets.denso-am.eu/production/attachments/Starter-Alternator-Manual-English.pdf)

### automatic-transmission

- **Transmission housing geometry** — Source-named geometry; 88 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`, `mesh01-island0071`, `mesh01-island0072`, `mesh01-island0073`, `mesh01-island0074`, `mesh01-island0075`, `mesh01-island0076`, `mesh01-island0077`, `mesh01-island0078`, `mesh01-island0079`, `mesh01-island0080`, `mesh01-island0081`, `mesh01-island0082`, `mesh01-island0083`, `mesh01-island0084`, `mesh01-island0085`, `mesh01-island0086`, `mesh01-island0087`, `mesh01-island0088`.
- **Shaft** — Source-named geometry; 1 region(s). IDs: `mesh02-island0001`.

- [Volkswagen · Transmission shaft diagrams](https://static.nhtsa.gov/odi/tsbs/2014/MC-10074007-2280.pdf)

### automotive-relay

- **Relay enclosure** — Visually reviewed identity; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.
- **Relay mounting plates** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0013`, `mesh01-island0014`.

- [HELLA · Relay components](https://www.hella.com/hella-us/assets/media/Relays_Catalogue_2024_EN_LRes.pdf)

### axle-shaft

- **Axle shaft geometry** — Source-named geometry; 12 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### ball-bearing

- **Rolling-element regions** — Visually reviewed identity; 18 region(s). IDs: `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`.
- **Inner bearing ring** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0007`.
- **Outer ring and side-cover region** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0022`.

- [NSK · Bearing components](https://www.nsk.com/tools-resources/introduction-bearings/)

### battery

- **Cell caps** — Visually reviewed identity; 6 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`.
- **Battery case and cover** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0007`, `mesh01-island0008`.
- **Battery terminals** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0012`, `mesh01-island0013`.
- **Carrying handle** — Source-named geometry; 1 region(s). IDs: `mesh02-island0001`.

- [VARTA · Battery construction](https://www.varta-automotive.com/en-gb/knowledge/articles/article-details/how-does-a-car-battery-work-and-how-is-it-constructed)

### belt-tensioner

- **Tensioner geometry** — Source-named geometry; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.
- **Tensioner base** — Source-named geometry; 4 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`, `mesh02-island0004`.

- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)

### bonnet

- **Bonnet panel geometry** — Source-named geometry; 7 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### boot-lid

- **Boot lid / trunk lid** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### brake-booster

- **Brake booster geometry** — Source-named geometry; 30 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`.

- [HELLA · Vacuum brake assistance](https://www.hella.com/forvia-us/assets/documents/BI_Vacuum_Pumps_12V_2026.pdf)

### brake-caliper

- **Caliper geometry** — Source-named geometry; 47 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`.

- [Brembo · Caliper components](https://www.bremboparts.com/america/en/products/essential/repair-kit)

### brake-hose

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Brembo · Caliper components](https://www.bremboparts.com/america/en/products/essential/repair-kit)

### brake-pad

- **Brake pad geometry** — Source-named geometry; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.

- [Brembo · Caliper components](https://www.bremboparts.com/america/en/products/essential/repair-kit)

### brake-rotor

- **Brake rotor geometry** — Source-named geometry; 22 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`.

- [Brembo · Caliper components](https://www.bremboparts.com/america/en/products/essential/repair-kit)

### brakes

- **Rotor & hat** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0019`.
- **Caliper body** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0012`.

- [Brembo · Caliper components](https://www.bremboparts.com/america/en/products/essential/repair-kit)

### c5w-bulb

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### cabin-filter

- **Filter frame and edge strips** — Visually reviewed identity; 5 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`.
- **Pleated cabin filter medium** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0006`.

- [MANN-FILTER · Cabin filter construction](https://www.mann-filter.com/sg-en/catalog/search-results/product.html/cuk26006_mann-filter.html)

### cam-sprocket

- **Camshaft sprocket** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### camshaft

- **Camshaft body and lobes** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Camshaft geometry** — Source-named geometry; 3 region(s). IDs: `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`.

- [Motorservice · Camshafts and valve train](https://www.ms-motorservice.com/MediaAssets/671352_bf_50020042-02_web.pdf)

### car-frame

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Ford · Frame structure](https://www.ford.com/product/frame-assembly-p4000063999)

### carburetor

- **Carburetor geometry** — Source-named geometry; 70 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`.

- [Holley · Carburetor components](https://www.holley.com/products/fuel_systems/carburetors/carburetor_components/)

### cartridge-fuse

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Littelfuse · Circuit protection](https://www.littelfuse.com/products/fuses-overcurrent-protection/fuses)

### catalytic-converter

- **Catalytic converter geometry** — Source-named geometry; 10 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`.

- [Walker · Converter construction](https://www.walkerexhaust.com/products/light-vehicle/catalytic-converters.html)

### clutch-plate

- **Clutch plate geometry** — Source-named geometry; 71 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`, `mesh01-island0071`.

- [SACHS · Clutch components](https://aftermarket.zf.com/en/aftermarket-portal/our-portfolio/passenger-cars/products/clutches/)

### control-arm-link

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### coolant-hose

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Engine cooling components](https://www.hella.com/techworld/en/technical/car-cooling-system/engine-cooling/)

### coolant-reservoir

- **Reservoir tank** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.
- **Reservoir cap** — Source-named geometry; 8 region(s). IDs: `mesh03-island0001`, `mesh03-island0002`, `mesh03-island0003`, `mesh03-island0004`, `mesh03-island0005`, `mesh03-island0006`, `mesh03-island0007`, `mesh03-island0008`.

- [HELLA · Coolant expansion tanks](https://www.hella.com/techworld/en/car-parts/thermal-management/ec-expansion-tanks/)

### crank-sprocket

- **Crankshaft sprocket** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### crankshaft

- **Crankshaft** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### cylinder-head

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### differential

- **Differential geometry** — Source-named geometry; 11 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### drive-shaft

- **Cross joint** — Source-named geometry; 18 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`.
- **Drive shaft yoke** — Source-named geometry; 6 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`, `mesh02-island0004`, `mesh02-island0005`, `mesh02-island0006`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### electric-motor

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Bosch · Electric motors and active parts](https://www.bosch-mobility.com/en/solutions/powertrain/battery-electric/electric-motors-and-active-parts/)

### engine

- **Ignition-coil covers · both banks** — Visually reviewed identity; 2 region(s). IDs: `mesh02-island0030`, `mesh02-island0031`.
- **Drive belt** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0495`.
- **Toothed ring gear** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0052`.
- **Drive plate region** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0053`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)
- [Motorservice · Pistons and connecting rods](https://www.ms-motorservice.com/MediaAssets/installation-of-pistons_52228.pdf)
- [Motorservice · Camshafts and valve train](https://www.ms-motorservice.com/MediaAssets/671352_bf_50020042-02_web.pdf)

### engine-control-module

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Bosch · Engine control unit](https://www.bosch-mobility.com/en/solutions/control-units/engine-control-unit/)
- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### engine-mount

- **Engine mount geometry** — Source-named geometry; 17 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### exhaust-assembly

- **Exhaust geometry** — Source-named geometry; 79 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`, `mesh01-island0071`, `mesh01-island0072`, `mesh01-island0073`, `mesh01-island0074`, `mesh01-island0075`, `mesh01-island0076`, `mesh01-island0077`, `mesh01-island0078`, `mesh01-island0079`.

- [Walker · Exhaust component catalog](https://www.walkerexhaust.com/support/tech-tips/Decoding-the-Walker-Exhaust-Part-Numbering-System.html)

### exhaust-manifold

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Walker · Exhaust component catalog](https://www.walkerexhaust.com/support/tech-tips/Decoding-the-Walker-Exhaust-Part-Numbering-System.html)

### fan-shroud

- **Fan shroud** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [HELLA · Engine cooling components](https://www.hella.com/techworld/en/technical/car-cooling-system/engine-cooling/)

### flywheel

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [SACHS · Clutch components](https://aftermarket.zf.com/en/aftermarket-portal/our-portfolio/passenger-cars/products/clutches/)
- [DENSO · Starter and alternator components](https://assets.denso-am.eu/production/attachments/Starter-Alternator-Manual-English.pdf)

### front-bumper

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### front-coilover

- **Damper body and rod** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Spring adjustment collars** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0002`, `mesh01-island0013`.
- **Lower mounting bracket** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0003`.
- **Upper mounting plate** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0004`.
- **Upper spring seat** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0007`.
- **Coil springs** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0010`, `mesh01-island0011`.
- **Remote reservoir body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0015`.

- [Monroe · Strut assembly components](https://www.monroe.com/technical-resources/shocks-101/what-is-a-strut-assembly.html)
- [Monroe · Mounts, seats and hardware](https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/)

### front-differential

- **Front gear** — Source-named geometry; 3 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### front-door

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### front-fender

- **Front wing / fender** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### fuel-filter

- **Fuel filter geometry** — Source-named geometry; 11 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`.

- [MANN-FILTER · Fuel filter media](https://www.mann-filter.com/content/dam/website/mann-filter/mann-filter-com/apac/adr/MANN-FILTER-Expanded-Filter-Range-Construction_compressed.pdf)

### fuel-hose

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### fuel-injector

- **Injector geometry** — Source-named geometry; 14 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`.

- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### fuel-pump

- **Fuel pump geometry** — Source-named geometry; 30 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`.

- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### fuel-tank

- **Tank geometry** — Source-named geometry; 5 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`.

- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### grille

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### h1-bulb

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### h11-bulb

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### h7-bulb

- **Lamp terminal contacts** — Visually reviewed identity; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.
- **Lamp mounting flange** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0005`.
- **Filament regions** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0008`, `mesh01-island0011`.
- **Glass envelope** — Visually reviewed identity; 2 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### head-gasket

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### headlight

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Vehicle lighting](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### headlining

- **Interior roof panel / headlining** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### idler-pulley

- **Pulley** — Source-named geometry; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.

- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)

### inner-tie-rod

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### intake-manifold

- **Intake manifold geometry** — Source-named geometry; 4 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`.

- [Bosch · Fuel injection components](https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-port-fuel-injection/)

### intake-manifold-gasket

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Elring · Intake manifold gasket sets](https://www.elring.com/products/gasket-sets)

### intermediate-sprocket

- **Intermediate timing sprocket** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### lower-control-arm

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### manual-transmission

- **Output shaft** — Source-named geometry; 18 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`.
- **Input shaft** — Source-named geometry; 1 region(s). IDs: `mesh02-island0001`.
- **Transmission housing** — Source-named geometry; 77 region(s). IDs: `mesh03-island0001`, `mesh03-island0002`, `mesh03-island0003`, `mesh03-island0004`, `mesh03-island0005`, `mesh03-island0006`, `mesh03-island0007`, `mesh03-island0008`, `mesh03-island0009`, `mesh03-island0010`, `mesh03-island0011`, `mesh03-island0012`, `mesh03-island0013`, `mesh03-island0014`, `mesh03-island0015`, `mesh03-island0016`, `mesh03-island0017`, `mesh03-island0018`, `mesh03-island0019`, `mesh03-island0020`, `mesh03-island0021`, `mesh03-island0022`, `mesh03-island0023`, `mesh03-island0024`, `mesh03-island0025`, `mesh03-island0026`, `mesh03-island0027`, `mesh03-island0028`, `mesh03-island0029`, `mesh03-island0030`, `mesh03-island0031`, `mesh03-island0032`, `mesh03-island0033`, `mesh03-island0034`, `mesh03-island0035`, `mesh03-island0036`, `mesh03-island0037`, `mesh03-island0038`, `mesh03-island0039`, `mesh03-island0040`, `mesh03-island0041`, `mesh03-island0042`, `mesh03-island0043`, `mesh03-island0044`, `mesh03-island0045`, `mesh03-island0046`, `mesh03-island0047`, `mesh03-island0048`, `mesh03-island0049`, `mesh03-island0050`, `mesh03-island0051`, `mesh03-island0052`, `mesh03-island0053`, `mesh03-island0054`, `mesh03-island0055`, `mesh03-island0056`, `mesh03-island0057`, `mesh03-island0058`, `mesh03-island0059`, `mesh03-island0060`, `mesh03-island0061`, `mesh03-island0062`, `mesh03-island0063`, `mesh03-island0064`, `mesh03-island0065`, `mesh03-island0066`, `mesh03-island0067`, `mesh03-island0068`, `mesh03-island0069`, `mesh03-island0070`, `mesh03-island0071`, `mesh03-island0072`, `mesh03-island0073`, `mesh03-island0074`, `mesh03-island0075`, `mesh03-island0076`, `mesh03-island0077`.
- **Idler gear** — Source-named geometry; 3 region(s). IDs: `mesh04-island0001`, `mesh04-island0002`, `mesh04-island0003`.

- [Volkswagen · Transmission shaft diagrams](https://static.nhtsa.gov/odi/tsbs/2014/MC-10074007-2280.pdf)

### master-cylinder

- **Master cylinder geometry** — Source-named geometry; 11 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`.

- [HELLA · Brake master cylinders](https://www.hella.com/techworld/us/passenger-car-parts/brake-systems/brake-master-cylinders/)

### muffler

- **Muffler geometry** — Source-named geometry; 4 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`.

- [Walker · Exhaust component catalog](https://www.walkerexhaust.com/support/tech-tips/Decoding-the-Walker-Exhaust-Part-Numbering-System.html)

### oil-filter

- **Oil filter geometry** — Source-named geometry; 8 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`.

- [HELLA · Oil filtration](https://www.hella.com/forvia-us/assets/documents/BI_Oil_Filters_2026.pdf)

### oil-pan

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### oil-pump

- **Gear** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.
- **Oil pump housing geometry** — Source-named geometry; 272 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`, `mesh02-island0004`, `mesh02-island0005`, `mesh02-island0006`, `mesh02-island0007`, `mesh02-island0008`, `mesh02-island0009`, `mesh02-island0010`, `mesh02-island0011`, `mesh02-island0012`, `mesh02-island0013`, `mesh02-island0014`, `mesh02-island0015`, `mesh02-island0016`, `mesh02-island0017`, `mesh02-island0018`, `mesh02-island0019`, `mesh02-island0020`, `mesh02-island0021`, `mesh02-island0022`, `mesh02-island0023`, `mesh02-island0024`, `mesh02-island0025`, `mesh02-island0026`, `mesh02-island0027`, `mesh02-island0028`, `mesh02-island0029`, `mesh02-island0030`, `mesh02-island0031`, `mesh02-island0032`, `mesh02-island0033`, `mesh02-island0034`, `mesh02-island0035`, `mesh02-island0036`, `mesh02-island0037`, `mesh02-island0038`, `mesh02-island0039`, `mesh02-island0040`, `mesh02-island0041`, `mesh02-island0042`, `mesh02-island0043`, `mesh02-island0044`, `mesh02-island0045`, `mesh02-island0046`, `mesh02-island0047`, `mesh02-island0048`, `mesh02-island0049`, `mesh02-island0050`, `mesh02-island0051`, `mesh02-island0052`, `mesh02-island0053`, `mesh02-island0054`, `mesh02-island0055`, `mesh02-island0056`, `mesh02-island0057`, `mesh02-island0058`, `mesh02-island0059`, `mesh02-island0060`, `mesh02-island0061`, `mesh02-island0062`, `mesh02-island0063`, `mesh02-island0064`, `mesh02-island0065`, `mesh02-island0066`, `mesh02-island0067`, `mesh02-island0068`, `mesh02-island0069`, `mesh02-island0070`, `mesh02-island0071`, `mesh02-island0072`, `mesh02-island0073`, `mesh02-island0074`, `mesh02-island0075`, `mesh02-island0076`, `mesh02-island0077`, `mesh02-island0078`, `mesh02-island0079`, `mesh02-island0080`, `mesh02-island0081`, `mesh02-island0082`, `mesh02-island0083`, `mesh02-island0084`, `mesh02-island0085`, `mesh02-island0086`, `mesh02-island0087`, `mesh02-island0088`, `mesh02-island0089`, `mesh02-island0090`, `mesh02-island0091`, `mesh02-island0092`, `mesh02-island0093`, `mesh02-island0094`, `mesh02-island0095`, `mesh02-island0096`, `mesh02-island0097`, `mesh02-island0098`, `mesh02-island0099`, `mesh02-island0100`, `mesh02-island0101`, `mesh02-island0102`, `mesh02-island0103`, `mesh02-island0104`, `mesh02-island0105`, `mesh02-island0106`, `mesh02-island0107`, `mesh02-island0108`, `mesh02-island0109`, `mesh02-island0110`, `mesh02-island0111`, `mesh02-island0112`, `mesh02-island0113`, `mesh02-island0114`, `mesh02-island0115`, `mesh02-island0116`, `mesh02-island0117`, `mesh02-island0118`, `mesh02-island0119`, `mesh02-island0120`, `mesh02-island0121`, `mesh02-island0122`, `mesh02-island0123`, `mesh02-island0124`, `mesh02-island0125`, `mesh02-island0126`, `mesh02-island0127`, `mesh02-island0128`, `mesh02-island0129`, `mesh02-island0130`, `mesh02-island0131`, `mesh02-island0132`, `mesh02-island0133`, `mesh02-island0134`, `mesh02-island0135`, `mesh02-island0136`, `mesh02-island0137`, `mesh02-island0138`, `mesh02-island0139`, `mesh02-island0140`, `mesh02-island0141`, `mesh02-island0142`, `mesh02-island0143`, `mesh02-island0144`, `mesh02-island0145`, `mesh02-island0146`, `mesh02-island0147`, `mesh02-island0148`, `mesh02-island0149`, `mesh02-island0150`, `mesh02-island0151`, `mesh02-island0152`, `mesh02-island0153`, `mesh02-island0154`, `mesh02-island0155`, `mesh02-island0156`, `mesh02-island0157`, `mesh02-island0158`, `mesh02-island0159`, `mesh02-island0160`, `mesh02-island0161`, `mesh02-island0162`, `mesh02-island0163`, `mesh02-island0164`, `mesh02-island0165`, `mesh02-island0166`, `mesh02-island0167`, `mesh02-island0168`, `mesh02-island0169`, `mesh02-island0170`, `mesh02-island0171`, `mesh02-island0172`, `mesh02-island0173`, `mesh02-island0174`, `mesh02-island0175`, `mesh02-island0176`, `mesh02-island0177`, `mesh02-island0178`, `mesh02-island0179`, `mesh02-island0180`, `mesh02-island0181`, `mesh02-island0182`, `mesh02-island0183`, `mesh02-island0184`, `mesh02-island0185`, `mesh02-island0186`, `mesh02-island0187`, `mesh02-island0188`, `mesh02-island0189`, `mesh02-island0190`, `mesh02-island0191`, `mesh02-island0192`, `mesh02-island0193`, `mesh02-island0194`, `mesh02-island0195`, `mesh02-island0196`, `mesh02-island0197`, `mesh02-island0198`, `mesh02-island0199`, `mesh02-island0200`, `mesh02-island0201`, `mesh02-island0202`, `mesh02-island0203`, `mesh02-island0204`, `mesh02-island0205`, `mesh02-island0206`, `mesh02-island0207`, `mesh02-island0208`, `mesh02-island0209`, `mesh02-island0210`, `mesh02-island0211`, `mesh02-island0212`, `mesh02-island0213`, `mesh02-island0214`, `mesh02-island0215`, `mesh02-island0216`, `mesh02-island0217`, `mesh02-island0218`, `mesh02-island0219`, `mesh02-island0220`, `mesh02-island0221`, `mesh02-island0222`, `mesh02-island0223`, `mesh02-island0224`, `mesh02-island0225`, `mesh02-island0226`, `mesh02-island0227`, `mesh02-island0228`, `mesh02-island0229`, `mesh02-island0230`, `mesh02-island0231`, `mesh02-island0232`, `mesh02-island0233`, `mesh02-island0234`, `mesh02-island0235`, `mesh02-island0236`, `mesh02-island0237`, `mesh02-island0238`, `mesh02-island0239`, `mesh02-island0240`, `mesh02-island0241`, `mesh02-island0242`, `mesh02-island0243`, `mesh02-island0244`, `mesh02-island0245`, `mesh02-island0246`, `mesh02-island0247`, `mesh02-island0248`, `mesh02-island0249`, `mesh02-island0250`, `mesh02-island0251`, `mesh02-island0252`, `mesh02-island0253`, `mesh02-island0254`, `mesh02-island0255`, `mesh02-island0256`, `mesh02-island0257`, `mesh02-island0258`, `mesh02-island0259`, `mesh02-island0260`, `mesh02-island0261`, `mesh02-island0262`, `mesh02-island0263`, `mesh02-island0264`, `mesh02-island0265`, `mesh02-island0266`, `mesh02-island0267`, `mesh02-island0268`, `mesh02-island0269`, `mesh02-island0270`, `mesh02-island0271`, `mesh02-island0272`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)
- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### oil-seal

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [SKF · Radial shaft seals](https://cdn.skfmediahub.skf.com/api/public/0901d1968099986c/pdf_preview_medium/0901d1968099986c_pdf_preview_medium.pdf)

### outer-tie-rod

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### p21w-bulb

- **Metal lamp base** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0002`.
- **Lead wires and supports** — Visually reviewed identity; 4 region(s). IDs: `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0007`.
- **Lamp filament** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0006`.
- **Glass envelope** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0001`.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### piston

- **Piston body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Compression rings** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0002`, `mesh01-island0003`.
- **Oil control ring assembly** — Visually reviewed identity; 3 region(s). IDs: `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`.
- **Piston pin region** — Visually reviewed identity; 3 region(s). IDs: `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`.
- **Connecting rod** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0001`.
- **Connecting rod fasteners** — Visually reviewed identity; 2 region(s). IDs: `mesh02-island0002`, `mesh02-island0003`.

- [Motorservice · Pistons and connecting rods](https://www.ms-motorservice.com/MediaAssets/installation-of-pistons_52228.pdf)
- [Motorservice · Piston rings](https://www.ms-motorservice.com/MediaAssets/piston-rings-function-design_53056.pdf)

### power-steering-pump

- **Power steering pump body** — Source-named geometry; 19 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`.
- **Pulley** — Source-named geometry; 3 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`.

- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)
- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### py21w-bulb

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### radiator

- **Radiator geometry** — Source-named geometry; 99 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`, `mesh01-island0071`, `mesh01-island0072`, `mesh01-island0073`, `mesh01-island0074`, `mesh01-island0075`, `mesh01-island0076`, `mesh01-island0077`, `mesh01-island0078`, `mesh01-island0079`, `mesh01-island0080`, `mesh01-island0081`, `mesh01-island0082`, `mesh01-island0083`, `mesh01-island0084`, `mesh01-island0085`, `mesh01-island0086`, `mesh01-island0087`, `mesh01-island0088`, `mesh01-island0089`, `mesh01-island0090`, `mesh01-island0091`, `mesh01-island0092`, `mesh01-island0093`, `mesh01-island0094`, `mesh01-island0095`, `mesh01-island0096`, `mesh01-island0097`, `mesh01-island0098`, `mesh01-island0099`.

- [HELLA · Engine cooling components](https://www.hella.com/techworld/en/technical/car-cooling-system/engine-cooling/)

### rear-bumper

- **Rear bumper cover** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### rear-coilover

- **Damper body and rod** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Spring adjustment collars** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0002`, `mesh01-island0013`.
- **Lower mounting bracket** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0003`.
- **Upper mounting plate** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0004`.
- **Upper spring seat** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0007`.
- **Coil springs** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0010`, `mesh01-island0011`.
- **Remote reservoir body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0015`.

- [Monroe · Strut assembly components](https://www.monroe.com/technical-resources/shocks-101/what-is-a-strut-assembly.html)
- [Monroe · Mounts, seats and hardware](https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/)

### rear-door

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### rear-fender

- **Rear wing / fender** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### rear-view-mirror

- **Mirror mounting base** — Source-named geometry; 1 region(s). IDs: `mesh01-island0001`.
- **Mirror support joint** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0001`.
- **Mirror element** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0002`.
- **Mirror housing** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0003`.

- [Magna · Mirror construction and visibility](https://www.magna.com/products/exterior-interior/mirrors)

### resonator

- **Exhaust resonator** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Walker · Exhaust component catalog](https://www.walkerexhaust.com/support/tech-tips/Decoding-the-Walker-Exhaust-Part-Numbering-System.html)

### rocker-arm

- **Rocker arm geometry** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### roof-panel

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### serpentine-belt

- **Serpentine belt** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)

### shock-absorber

- **Shock absorber geometry** — Source-named geometry; 17 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`.

- [Monroe · Strut assembly components](https://www.monroe.com/technical-resources/shocks-101/what-is-a-strut-assembly.html)
- [Monroe · Mounts, seats and hardware](https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/)

### side-mirror

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Magna · Mirror construction and visibility](https://www.magna.com/products/exterior-interior/mirrors)

### side-skirt

- **Side skirt** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### spark-plug

- **Terminal and insulator region** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Spark plug geometry** — Source-named geometry; 2 region(s). IDs: `mesh01-island0002`, `mesh01-island0005`.
- **Spark plug shell** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0003`, `mesh01-island0004`.

- [DENSO · Spark plug construction](https://am.denso.com/plug-global/basic/structure/)

### spoiler

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Original body panel models](https://huggingface.co/datasets/nvidia/simready-assets/tree/524747d9b5e1f21b5b18b56041788c01d745f1a1)

### stabilizer-link

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### starter

- **Starter body geometry** — Source-named geometry; 32 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`.
- **Gear** — Source-named geometry; 6 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`, `mesh02-island0004`, `mesh02-island0005`, `mesh02-island0006`.

- [DENSO · Starter and alternator components](https://assets.denso-am.eu/production/attachments/Starter-Alternator-Manual-English.pdf)

### steering-gearbox

- **Side gear** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.
- **Front gear** — Source-named geometry; 15 region(s). IDs: `mesh03-island0001`, `mesh03-island0002`, `mesh03-island0003`, `mesh03-island0004`, `mesh03-island0005`, `mesh03-island0006`, `mesh03-island0007`, `mesh03-island0008`, `mesh03-island0009`, `mesh03-island0010`, `mesh03-island0011`, `mesh03-island0012`, `mesh03-island0013`, `mesh03-island0014`, `mesh03-island0015`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)
- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### steering-rack-boot

- **Steering rack boot** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### steering-wheel

- **Steering wheel buttons** — Source-named geometry; 20 region(s). IDs: `mesh01-island0001`, `mesh02-island0001`, `mesh03-island0001`, `mesh04-island0001`, `mesh04-island0002`, `mesh04-island0003`, `mesh04-island0004`, `mesh06-island0001`, `mesh06-island0002`, `mesh07-island0001`, `mesh07-island0002`, `mesh08-island0001`, `mesh08-island0002`, `mesh10-island0001`, `mesh10-island0002`, `mesh10-island0003`, `mesh10-island0004`, `mesh12-island0001`, `mesh12-island0002`, `mesh12-island0003`.
- **Steering wheel paddles** — Source-named geometry; 2 region(s). IDs: `mesh05-island0001`, `mesh09-island0001`.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)
- [Bosch · Engine control unit](https://www.bosch-mobility.com/en/solutions/control-units/engine-control-unit/)

### strut-top-mount

- **Mounting washers** — Visually reviewed identity; 4 region(s). IDs: `mesh01-island0001`, `mesh01-island0003`, `mesh01-island0005`, `mesh01-island0007`.
- **Mounting fasteners** — Visually reviewed identity; 7 region(s). IDs: `mesh01-island0002`, `mesh01-island0004`, `mesh01-island0006`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`.
- **Strut mounting plate** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0012`.

- [Monroe · Mounts, seats and hardware](https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/)

### supercharger

- **Supercharger drive wheel** — Source-named geometry; 7 region(s). IDs: `mesh02-island0001`, `mesh02-island0002`, `mesh02-island0003`, `mesh02-island0004`, `mesh02-island0005`, `mesh02-island0006`, `mesh02-island0007`.

- [Eaton · Supercharger rotors](https://www.eaton.com/us/en-us/company/news-insights/news-releases/2022/eaton-introduces-new-tvsx3100-supercharger.html)
- [Gates · Belt drive components](https://www.gatestechzone.com/gb/en/technical-section/problem-diagnosis-overview.html)

### suspension

- **Lower mounting eye** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Damper tube region** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0002`.
- **Upper strut body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0003`.
- **Upper spring seat / mount** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0004`.
- **Lower spring seat** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0005`.
- **Coil spring** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0006`.
- **Central washer region** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0007`.
- **Threaded fastener · 8** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0008`.
- **Flanged nut · 9** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0009`.
- **Threaded fastener · 10** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0010`.
- **Flanged nut · 11** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0011`.
- **Threaded fastener · 12** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0012`.
- **Flanged nut · 13** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0013`.
- **Threaded fastener · 14** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0014`.
- **Flanged nut · 15** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0015`.

- [Monroe · Strut assembly components](https://www.monroe.com/technical-resources/shocks-101/what-is-a-strut-assembly.html)
- [Monroe · Mounts, seats and hardware](https://www.monroecatalog.com/en-US/products/accessories/strut-mate-mounting-kits/)

### tail-light

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### thermostat

- **Thermostat geometry** — Source-named geometry; 14 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`.

- [HELLA · Engine cooling components](https://www.hella.com/techworld/en/technical/car-cooling-system/engine-cooling/)

### timing-belt

- **Timing belt** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Gates · Timing belt systems](https://www.gatesaustralia.com.au/~/media/files/gates-au/automotive/brochures/sbds/tb--systems-training-manual.pdf)

### timing-chain

- **Timing chain geometry** — Source-named geometry; 312 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`, `mesh01-island0004`, `mesh01-island0005`, `mesh01-island0006`, `mesh01-island0007`, `mesh01-island0008`, `mesh01-island0009`, `mesh01-island0010`, `mesh01-island0011`, `mesh01-island0012`, `mesh01-island0013`, `mesh01-island0014`, `mesh01-island0015`, `mesh01-island0016`, `mesh01-island0017`, `mesh01-island0018`, `mesh01-island0019`, `mesh01-island0020`, `mesh01-island0021`, `mesh01-island0022`, `mesh01-island0023`, `mesh01-island0024`, `mesh01-island0025`, `mesh01-island0026`, `mesh01-island0027`, `mesh01-island0028`, `mesh01-island0029`, `mesh01-island0030`, `mesh01-island0031`, `mesh01-island0032`, `mesh01-island0033`, `mesh01-island0034`, `mesh01-island0035`, `mesh01-island0036`, `mesh01-island0037`, `mesh01-island0038`, `mesh01-island0039`, `mesh01-island0040`, `mesh01-island0041`, `mesh01-island0042`, `mesh01-island0043`, `mesh01-island0044`, `mesh01-island0045`, `mesh01-island0046`, `mesh01-island0047`, `mesh01-island0048`, `mesh01-island0049`, `mesh01-island0050`, `mesh01-island0051`, `mesh01-island0052`, `mesh01-island0053`, `mesh01-island0054`, `mesh01-island0055`, `mesh01-island0056`, `mesh01-island0057`, `mesh01-island0058`, `mesh01-island0059`, `mesh01-island0060`, `mesh01-island0061`, `mesh01-island0062`, `mesh01-island0063`, `mesh01-island0064`, `mesh01-island0065`, `mesh01-island0066`, `mesh01-island0067`, `mesh01-island0068`, `mesh01-island0069`, `mesh01-island0070`, `mesh01-island0071`, `mesh01-island0072`, `mesh01-island0073`, `mesh01-island0074`, `mesh01-island0075`, `mesh01-island0076`, `mesh01-island0077`, `mesh01-island0078`, `mesh01-island0079`, `mesh01-island0080`, `mesh01-island0081`, `mesh01-island0082`, `mesh01-island0083`, `mesh01-island0084`, `mesh01-island0085`, `mesh01-island0086`, `mesh01-island0087`, `mesh01-island0088`, `mesh01-island0089`, `mesh01-island0090`, `mesh01-island0091`, `mesh01-island0092`, `mesh01-island0093`, `mesh01-island0094`, `mesh01-island0095`, `mesh01-island0096`, `mesh01-island0097`, `mesh01-island0098`, `mesh01-island0099`, `mesh01-island0100`, `mesh01-island0101`, `mesh01-island0102`, `mesh01-island0103`, `mesh01-island0104`, `mesh01-island0105`, `mesh01-island0106`, `mesh01-island0107`, `mesh01-island0108`, `mesh01-island0109`, `mesh01-island0110`, `mesh01-island0111`, `mesh01-island0112`, `mesh01-island0113`, `mesh01-island0114`, `mesh01-island0115`, `mesh01-island0116`, `mesh01-island0117`, `mesh01-island0118`, `mesh01-island0119`, `mesh01-island0120`, `mesh01-island0121`, `mesh01-island0122`, `mesh01-island0123`, `mesh01-island0124`, `mesh01-island0125`, `mesh01-island0126`, `mesh01-island0127`, `mesh01-island0128`, `mesh01-island0129`, `mesh01-island0130`, `mesh01-island0131`, `mesh01-island0132`, `mesh01-island0133`, `mesh01-island0134`, `mesh01-island0135`, `mesh01-island0136`, `mesh01-island0137`, `mesh01-island0138`, `mesh01-island0139`, `mesh01-island0140`, `mesh01-island0141`, `mesh01-island0142`, `mesh01-island0143`, `mesh01-island0144`, `mesh01-island0145`, `mesh01-island0146`, `mesh01-island0147`, `mesh01-island0148`, `mesh01-island0149`, `mesh01-island0150`, `mesh01-island0151`, `mesh01-island0152`, `mesh01-island0153`, `mesh01-island0154`, `mesh01-island0155`, `mesh01-island0156`, `mesh01-island0157`, `mesh01-island0158`, `mesh01-island0159`, `mesh01-island0160`, `mesh01-island0161`, `mesh01-island0162`, `mesh01-island0163`, `mesh01-island0164`, `mesh01-island0165`, `mesh01-island0166`, `mesh01-island0167`, `mesh01-island0168`, `mesh01-island0169`, `mesh01-island0170`, `mesh01-island0171`, `mesh01-island0172`, `mesh01-island0173`, `mesh01-island0174`, `mesh01-island0175`, `mesh01-island0176`, `mesh01-island0177`, `mesh01-island0178`, `mesh01-island0179`, `mesh01-island0180`, `mesh01-island0181`, `mesh01-island0182`, `mesh01-island0183`, `mesh01-island0184`, `mesh01-island0185`, `mesh01-island0186`, `mesh01-island0187`, `mesh01-island0188`, `mesh01-island0189`, `mesh01-island0190`, `mesh01-island0191`, `mesh01-island0192`, `mesh01-island0193`, `mesh01-island0194`, `mesh01-island0195`, `mesh01-island0196`, `mesh01-island0197`, `mesh01-island0198`, `mesh01-island0199`, `mesh01-island0200`, `mesh01-island0201`, `mesh01-island0202`, `mesh01-island0203`, `mesh01-island0204`, `mesh01-island0205`, `mesh01-island0206`, `mesh01-island0207`, `mesh01-island0208`, `mesh01-island0209`, `mesh01-island0210`, `mesh01-island0211`, `mesh01-island0212`, `mesh01-island0213`, `mesh01-island0214`, `mesh01-island0215`, `mesh01-island0216`, `mesh01-island0217`, `mesh01-island0218`, `mesh01-island0219`, `mesh01-island0220`, `mesh01-island0221`, `mesh01-island0222`, `mesh01-island0223`, `mesh01-island0224`, `mesh01-island0225`, `mesh01-island0226`, `mesh01-island0227`, `mesh01-island0228`, `mesh01-island0229`, `mesh01-island0230`, `mesh01-island0231`, `mesh01-island0232`, `mesh01-island0233`, `mesh01-island0234`, `mesh01-island0235`, `mesh01-island0236`, `mesh01-island0237`, `mesh01-island0238`, `mesh01-island0239`, `mesh01-island0240`, `mesh01-island0241`, `mesh01-island0242`, `mesh01-island0243`, `mesh01-island0244`, `mesh01-island0245`, `mesh01-island0246`, `mesh01-island0247`, `mesh01-island0248`, `mesh01-island0249`, `mesh01-island0250`, `mesh01-island0251`, `mesh01-island0252`, `mesh01-island0253`, `mesh01-island0254`, `mesh01-island0255`, `mesh01-island0256`, `mesh01-island0257`, `mesh01-island0258`, `mesh01-island0259`, `mesh01-island0260`, `mesh01-island0261`, `mesh01-island0262`, `mesh01-island0263`, `mesh01-island0264`, `mesh01-island0265`, `mesh01-island0266`, `mesh01-island0267`, `mesh01-island0268`, `mesh01-island0269`, `mesh01-island0270`, `mesh01-island0271`, `mesh01-island0272`, `mesh01-island0273`, `mesh01-island0274`, `mesh01-island0275`, `mesh01-island0276`, `mesh01-island0277`, `mesh01-island0278`, `mesh01-island0279`, `mesh01-island0280`, `mesh01-island0281`, `mesh01-island0282`, `mesh01-island0283`, `mesh01-island0284`, `mesh01-island0285`, `mesh01-island0286`, `mesh01-island0287`, `mesh01-island0288`, `mesh01-island0289`, `mesh01-island0290`, `mesh01-island0291`, `mesh01-island0292`, `mesh01-island0293`, `mesh01-island0294`, `mesh01-island0295`, `mesh01-island0296`, `mesh01-island0297`, `mesh01-island0298`, `mesh01-island0299`, `mesh01-island0300`, `mesh01-island0301`, `mesh01-island0302`, `mesh01-island0303`, `mesh01-island0304`, `mesh01-island0305`, `mesh01-island0306`, `mesh01-island0307`, `mesh01-island0308`, `mesh01-island0309`, `mesh01-island0310`, `mesh01-island0311`, `mesh01-island0312`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### timing-chain-clip

- **Timing drive retaining clip** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### timing-chain-guide

- **Chain wear surface** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Guide support body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0002`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### timing-chain-tensioner

- **Tensioning spring** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Pivot hardware** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0002`, `mesh01-island0003`.
- **Guide arms** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0004`, `mesh01-island0006`.
- **Tensioner support body** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0005`.
- **Chain contact surfaces** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0007`, `mesh01-island0008`.

- [Motorservice · Timing chain components](https://www.ms-motorservice.com/MediaAssets/timing-chain-kits-precision-and-stability-for-safety-and-performance_2172653.pdf)

### tire

- **Tire** — Source asset identity; 1 region(s). IDs: `mesh01-island0001`.

- [Michelin · Wheel and tire terminology](https://www.michelinman.com/auto/assistance/glossary)

### transfer-case

- **Transfer case geometry** — Source-named geometry; 35 region(s). IDs: `mesh03-island0001`, `mesh03-island0002`, `mesh03-island0003`, `mesh03-island0004`, `mesh03-island0005`, `mesh03-island0006`, `mesh03-island0007`, `mesh03-island0008`, `mesh03-island0009`, `mesh03-island0010`, `mesh03-island0011`, `mesh03-island0012`, `mesh03-island0013`, `mesh03-island0014`, `mesh03-island0015`, `mesh03-island0016`, `mesh03-island0017`, `mesh03-island0018`, `mesh03-island0019`, `mesh03-island0020`, `mesh03-island0021`, `mesh03-island0022`, `mesh03-island0023`, `mesh03-island0024`, `mesh03-island0025`, `mesh03-island0026`, `mesh03-island0027`, `mesh03-island0028`, `mesh03-island0029`, `mesh03-island0030`, `mesh03-island0031`, `mesh03-island0032`, `mesh03-island0033`, `mesh03-island0034`, `mesh03-island0035`.
- **Gear** — Source-named geometry; 2 region(s). IDs: `mesh04-island0001`, `mesh04-island0002`.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### turbocharger

- **Source-named rotating group** — Source-named geometry; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.
- **Source-named rotating group** — Source-named geometry; 3 region(s). IDs: `mesh03-island0001`, `mesh03-island0002`, `mesh03-island0003`.

- [Garrett · Turbocharger component diagram](https://www.garrettmotion.com/de/turbocharger-technology/how-a-turbo-works/basic/)

### upper-control-arm

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Delphi · Steering and suspension components](https://www.delphiautoparts.com/products-technologies/braking-steering-suspension)

### v12

- **Valve covers · both banks** — Visually reviewed identity; 2 region(s). IDs: `mesh02-island0059`, `mesh02-island0060`.
- **Intake plenums · both banks** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0027`, `mesh01-island0028`.
- **Exhaust manifold branches** — Visually reviewed identity; 2 region(s). IDs: `mesh01-island0101`, `mesh01-island0111`.
- **Drive belt** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0191`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)
- [Motorservice · Pistons and connecting rods](https://www.ms-motorservice.com/MediaAssets/installation-of-pistons_52228.pdf)
- [Motorservice · Camshafts and valve train](https://www.ms-motorservice.com/MediaAssets/671352_bf_50020042-02_web.pdf)

### v8

- **Valve covers · both banks** — Visually reviewed identity; 2 region(s). IDs: `mesh03-island0224`, `mesh03-island0225`.
- **Drive belt** — Visually reviewed identity; 1 region(s). IDs: `mesh11-island0001`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)
- [Motorservice · Pistons and connecting rods](https://www.ms-motorservice.com/MediaAssets/installation-of-pistons_52228.pdf)
- [Motorservice · Camshafts and valve train](https://www.ms-motorservice.com/MediaAssets/671352_bf_50020042-02_web.pdf)

### valve-lifter

- **Valve lifter geometry** — Source-named geometry; 3 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`, `mesh01-island0003`.

- [Motorservice · Engine component diagrams](https://www.ms-motorservice.com/MediaAssets/bf-high-performance-spare-parts-for-high-load-oil-pumps-and-water-pumps-for-scania-and-volvo-trucks_2146970.pdf)

### w5w-bulb

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Automotive bulbs](https://www.hella.com/forvia-us/assets/documents/HELLA_Bulbs_Catalogue_2024-2025_EN_LRes.pdf)

### washer-reservoir

- **Washer fluid tank** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0001`.
- **Washer pump exterior** — Visually reviewed identity; 1 region(s). IDs: `mesh01-island0007`.
- **Washer filler cap** — Visually reviewed identity; 1 region(s). IDs: `mesh02-island0001`.

- [HELLA · Washer reservoirs and pumps](https://www.hella.com/forvia-us/assets/documents/BI_Washer-pumps-and-water-tanks_2026.pdf)

### water-pump

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [HELLA · Coolant pump construction](https://www.hella.com/techworld/uk/ti/coolant-pumps/)

### wheel-hub

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Dana · Driveline component terminology](https://www.dana.com.au/wp/wp-content/uploads/2025/02/DA1220006-Service-Parts-Maintenance-Information-Book.pdf)

### wheel-rim

- **Wheel rim geometry** — Source-named geometry; 2 region(s). IDs: `mesh01-island0001`, `mesh01-island0002`.

- [Michelin · Wheel and tire terminology](https://www.michelinman.com/auto/assistance/glossary)

### windscreen

- **Windscreen glazing** — Source-named geometry; 1 region(s). IDs: `mesh02-island0001`.

- [Pilkington · Automotive glazing](https://www.pilkington.com/en/us/automotive/products)

### wiper-blade

No independently supported internal geometry matches. Reference anatomy is available without invented highlights.

- [Bosch · Wiper blade components](https://www.bosch-mobility.com/en/solutions/wipers/windshield-wiper-blades/)
