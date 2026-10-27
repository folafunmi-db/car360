# Nigerian workshop search names

The shared part search supports Nigerian aliases on both the workbench and parts directory, regardless of the chosen interface language. Country labels record observed usage, not exclusive vocabulary. Sources and ambiguity notes live in `lib/regional-part-names.mjs`.

Added names include Boris, engine seat/seating/sitting, shaft head/cup, auxiliary gear, injector nozzle, Indomie, camber, master brake, packing, salancer and shaft. Existing aliases include brain box, kick starter, top gasket and stabilizer linkage.

- Boris finds the wheel-hub assembly, not a separately modeled wheel bearing.
- Shaft head/cup find the complete axle assembly containing the joints.
- Camber returns both upper and lower control arms. It can also describe an alignment angle.
- Packing returns the available gaskets; salancer returns the muffler and exhaust assembly; shaft returns the axle and propeller shafts among other title matches.
- Canonical model titles remain unchanged.

Do not map unsupported names to mechanically different parts. The current catalog lacks separate subframes, window/wiper motors, clutch master/slave cylinders, side repeaters, instrument clusters, crankshaft bearings, air springs, bump stops, splash shields, throttle bodies and crank/cam sensors. Their workshop names (engine beam, engine glass, engine wiper, upper/lower clutch, fender light, speed clock, engine metal, balloon shocks, cushion, sand protector, turtle and starting sensor) should wait for appropriate models or an explicit non-model reference search.

## Other supported languages

The same sourced alias registry also covers Spanish regional names (Mexico, Spain, Argentina, Uruguay and Paraguay), French catalog vocabulary and Quebec usage, German workshop shorthand, and Brazil/Portugal vocabulary. These include balatas, balero, rulemán, horquilla, cáliper, cofre, llanta, cardan, silencieux, Lima, Anlasser, Kerze, embreagem/embraiagem, freios/travões and bandeja.

Names are indexed globally, with existing accent-insensitive, case-insensitive and plural matching. Llanta returns tyre and rim; balero/rulemán return bearing and hub options; horquilla/bandeja return upper and lower control arms. Assembly/component scope notes document when a nickname refers to a piece within a larger model. Unsupported CV boots, universal joints and separate turn indicators are not mapped to different parts.
