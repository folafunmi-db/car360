# Naming brief: label every piece of a model

You name the pieces of one or more 3D car-part models by looking at rendered contact sheets. A script then turns your names into `lib/part-labels/<model>.json`, which the app shows when someone clicks a piece.

## What you have, per model `<id>`

- `artifacts/part-labels/<id>/renders/overview.png`: the whole model from six views.
- `artifacts/part-labels/<id>/renders/g-01.png`, `g-02.png`, …: one row per **group** of pieces. Each row has:
  - a header: group key (`S001` / `C001`), title, `n=` piece count, size in mm, materials
  - two close-ups of the group alone
  - three whole-model views with the group in **orange**, and in **blue** where it is hidden behind other parts
- `artifacts/part-labels/<id>/groups.json`: the same groups with their piece ids. Read it if you need ids, sizes or positions (`center` is in mm).
- The model's title is in `public/models/<id>/inventory.json` (`title`).

Group keys:
- **`S###` seeded**: the app already names this group, and the header shows `existing: <name>`. Write no row to keep it as is. Write a row to rename or fix it, for example a generic "Timing chain geometry", or a wrong guess.
- **`C###` cluster**: unnamed pieces grouped by script.
  - `family` = identical repeated pieces (bolts, coils). Name them together, in plural.
  - `part` = one piece, or a piece plus small fragments stuck to it.
  - **Every C group needs a row.**

## Output

Write `artifacts/part-labels/<id>/names.txt` with one line per group:

```
KEY|label|category|source|confidence|description
```

Example:

```
C004|Caliper bracket|braking|brake|0.6|This cast bracket holds the caliper beside the rotor. It bolts to the steering knuckle and takes the braking load. Its name follows its visible shape and position; the source model does not name it.
```

Lines that don't start with `S` or `C` plus digits are ignored, so you can add `#` comments.

## Rules

1. **Name only what you can see.** Use the shape, position, material and relation to neighbouring parts. If unsure, describe it plainly, such as "Mounting bracket · lower" or "Cover plate · rear", rather than guessing a specific part.
2. **Never name hidden internals the model doesn't show.** Don't add rotor windings, magnets, battery cells or plates, valves inside a head, or gears inside a closed case unless they are visibly modelled as separate pieces.
3. **One real part = one label.** Give several groups the exact same label (same category and source) and they merge into one component. Example: the five pieces of one alternator.
4. **Repeated parts** get a plural label ("Wheel bolts", "Ignition coils"). For mirrored pairs, add a side suffix where it's clear: `· left` / `· right`, `· front` / `· rear`, `· upper` / `· lower`, `· inner` / `· outer`. If you can't tell which side is which, use `· 1` / `· 2`. Don't invent vehicle-left or vehicle-right.
5. **No raw axes.** Never write "+X", "-Z side" and the like in labels or descriptions; use plain words (end, side, upper, near the hose).
6. **Labels** are 3–60 characters, sentence case. Never use "Island", "Piece", "Part", "Region", "Model piece" or a bare number. Use a middle dot with spaces (` · `) before a position suffix.
7. **Descriptions** are 40–420 characters, 1–3 plain sentences:
   - what it looks like and where it sits
   - what that kind of part usually does
   - no part numbers, torque values, fitment or hidden internals
   - end with an honesty clause when unsure, such as "Its name follows its visible shape and position; the source model does not name it."
8. **Confidence** is a number from 0 to 1:
   - 0.8–0.95: unmistakable (a tyre, a brake rotor, a spring)
   - 0.5–0.7: likely
   - 0.3–0.45: plausible guess
   - below 0.3: use category `unidentified`
9. **Keep `unidentified` under 5%** of the model's pieces. Even unidentified groups need a descriptive label, such as "Unidentified bracket · rear".
10. **Small fasteners, clips and washers**: name them by area ("Bolts · cover flange") and use category `fasteners`.
11. **Single-piece models:** if the whole model is one group, name it after the part (usually the model title).

## Categories (pick the closest)

`block-and-heads` `valve-train-covers` `intake` `exhaust` `ignition` `fuel` `accessory-drive` `cooling` `lubrication` `electrical-and-wiring` `output-side` `mounting-and-brackets` `fasteners` `hoses-and-lines` `stand-or-display-base` `braking` `steering` `suspension` `wheels-and-tyres` `drivetrain` `transmission` `forced-induction` `electric-drive` `body-panels` `structure-and-frame` `lighting` `glazing-and-mirrors` `interior-and-controls` `seals-and-gaskets` `bearings-and-bushings` `housings-and-casings` `sensors-and-control` `unidentified`

## Sources (the background reading the app links)

| Key | Use for |
| --- | --- |
| `engine` | general engine parts |
| `piston`, `rings` | pistons, connecting rods, piston rings |
| `cam`, `timing`, `timingbelt` | camshafts, timing chains, timing belts |
| `gasket`, `seal`, `bearing` | gaskets, seals, bearings |
| `belt`, `pump` | accessory belts and pulleys, coolant and other pumps |
| `cooling` | radiators, coolant parts |
| `oilfilter`, `fuelfilter`, `filter`, `cabinfilter` | oil, fuel, air and cabin filters |
| `fuel`, `carb` | fuel system, carburettors |
| `exhaust`, `catalyst` | exhaust, catalytic converters |
| `turbo`, `supercharger` | turbochargers, superchargers |
| `plug` | spark plugs, ignition coils |
| `electrical`, `fuse`, `relay`, `battery`, `ecu`, `motor` | alternators, starters, wiring; fuses; relays; batteries; control modules; electric motors |
| `brake`, `master`, `booster` | brakes, master cylinders, brake boosters |
| `strut`, `mount`, `chassis` | struts and shocks, mounts and brackets, steering and suspension links |
| `drive`, `transmission`, `clutch` | driveshafts, axles, differentials; gearboxes; clutches and flywheels |
| `wheel` | wheels and tyres |
| `body`, `frame`, `glazing`, `mirror` | body panels, frames, glass, mirrors |
| `headlight`, `bulb` | lamps, bulbs |
| `wiper`, `washer` | wipers, washer systems |

## When you are done with a model

Run:

```bash
python3 scripts/part-labels/build_labels.py <id>
```

It must print `<n>/<n> ids` and finish without error. If it reports groups not yet named, or a row with the wrong shape, fix `names.txt` and run it again.
