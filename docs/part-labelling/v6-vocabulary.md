# V6 label vocabulary

Use these names when a component matches. This keeps labels consistent and makes them searchable. **This is a list of candidates, not a claim that the model contains them.** Only use a name when the renders show that shape in that position. If nothing fits, write a plain description of what you see, such as "Pipe bracket · front left".

Paired or repeated parts get a suffix: `· bank 1` / `· bank 2`, `· front` / `· rear`, `· left` / `· right`, or `· 1`, `· 2`, `· 3`. Decide which bank is "bank 1" once (for example, the bank whose cylinder sits closest to the drive belt), write the rule in the README's decisions section, and use it every time.

## Already labelled in the app (keep these names)

- Ignition-coil cover · bank 1 / bank 2 (red covers)
- Drive belt
- Toothed ring gear
- Drive plate region

## Block and heads (`block-and-heads`)
Cylinder block · Cylinder head · bank 1/2 · Head gasket edge (only if it is visible as its own piece) · Block casting rib / boss

## Valve-train covers (`valve-train-covers`)
Valve cover · bank 1/2 · Oil filler cap · Timing cover · Front cover

## Intake (`intake`)
Intake manifold · Intake plenum · Intake runner · Throttle body · Air intake duct · PCV pipe

## Exhaust (`exhaust`)
Exhaust manifold · bank 1/2 · Exhaust heat shield · Exhaust outlet flange

## Ignition (`ignition`)
Ignition coil · 1–6 · Coil connector · Spark plug boot (only if visible)

## Fuel (`fuel`)
Fuel rail · Fuel injector · Fuel line · Fuel pressure regulator

## Accessory drive (`accessory-drive`)
Crankshaft pulley / harmonic balancer · Idler pulley · Belt tensioner · Tensioner arm · Alternator · Alternator pulley · Power-steering pump · A/C compressor · Pulley bracket

## Cooling (`cooling`)
Water pump · Water-pump pulley · Thermostat housing · Coolant outlet · Coolant pipe · Coolant hose

## Lubrication (`lubrication`)
Oil pan · Oil filter · Oil filter housing · Dipstick · Dipstick tube · Oil drain plug

## Electrical and wiring (`electrical-and-wiring`)
Wiring harness · Harness connector · Sensor (state the position, such as "Sensor · front of block", unless the type is obvious) · Starter motor · Ground strap · Harness clip

The polished-copper material appears on 116 pieces. Copper is common on wiring terminals, connector pins and harness parts. Check the renders before assuming.

## Output side (`output-side`)
Flywheel / Drive plate · Toothed ring gear · Bellhousing flange · Crankshaft rear flange

## Mounting and brackets (`mounting-and-brackets`)
Engine mount bracket · Lifting eye · Accessory bracket · Support brace

## Fasteners (`fasteners`)
Bolt · Nut · Stud · Washer · Hose clamp · Clip

Group identical small fasteners by location rather than labelling each one separately, for example "Valve-cover bolts · bank 1" (one component, many ids). If the location can't be told apart, use "Fasteners · <area>".

## Hoses and lines (`hoses-and-lines`)
Vacuum hose · Breather hose · Coolant hose · Fuel line · Hard pipe

## Stand or display base (`stand-or-display-base`)
The flat grey plate under the engine in `preview.png` may be a display or skid base rather than part of the engine. If so, label it "Display base" and say in the description that it is not an engine component.

## Unidentified (`unidentified`)
Use this only after checking the renders, and say what you can see, for example "Unidentified bracket · rear of bank 2". Never use "Island", "Model piece", "Part 12" or a bare number. The fewer pieces in this category the better. The README sets the limit.
