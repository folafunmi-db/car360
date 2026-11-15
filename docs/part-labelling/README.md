# Part labelling

Every catalog model has `lib/part-labels/<model>.json`, which groups each selectable piece into a named component. The V6 was done first, and the spec below describes it. The same pipeline now runs for every model:

```bash
PY=<python with numpy and Pillow> scripts/part-labels/prepare.sh <model>    # facts, seeded groups, clusters, render sheets
# name every group in artifacts/part-labels/<model>/names.txt (see naming-brief.md)
python3 scripts/part-labels/build_labels.py <model>                          # writes the labels file and lib/part-labels/index.mjs
```

- Names the app already showed (hand-written research selectors, source mesh names) are seeded as `S###` groups and kept unless a row renames them.
- Labels load per model on demand (`lib/part-labels/registry.mjs`), so they are not in the main bundle.
- Review and edit any model at `/dev/labels?asset=<model>` in development.

# V6 part labelling: spec

Goal: every selectable piece of the V6 engine (`public/models/engine/`) gets a name a learner can understand. Each name is either drafted from renders and marked as such, or approved by a person.

The files in this folder:

| File | What it is |
| --- | --- |
| `README.md` | This spec: background, design, steps, acceptance checks |
| `codex-prompt.md` | The prompt to paste into Codex |
| `labels.schema.json` | JSON Schema for the labels file Codex will create |
| `engine.seed.json` | The 5 V6 labels the app already has, converted to that schema. This is the starting point |
| `v6-vocabulary.md` | Preferred part names and categories, plus naming rules |

## Background: why labels are missing

- `public/models/engine/inventory.json` lists **810 selectable pieces**. Only 5 have a real name. The other 805 have `confidence: "geometric"` and labels like `Island 012` or `Model piece 6`.
- The source GLB (NVIDIA SimReady via codepawl, revision `e52172290393dde80e8d383861db94b8d0e92ec3`) holds just **two meshes**, `engine_01_mesh_00` (597 pieces) and `engine_02_mesh_00` (213 pieces). The source contains no part names.
- `scripts/import-codepawl.mjs` splits each mesh into connected islands. **An island is not a part.** One island can be a bracket fused to a housing, one real part can span several islands, and dozens of islands are single bolts.
- So labels can't be read from the data. They have to be worked out from the shapes, and that is what this task does.

## Design: where labels live

Use the grouping system the app already has, and don't edit `inventory.json` by hand.

- `lib/component-research.mjs` exports `geometryMatches[assetId]`: a list of `{ids, label, description, source, evidence}` entries. `applyComponentResearch()` applies them over the inventory and gives every member piece the same `componentId`. `componentGroups()` in `lib/learning-map.mjs` then shows each one as a single selectable component. Look at `'timing-chain-guide'` or the suspension entries for the existing pattern (`visual(island(...), ...)`).
- The V6 has **no** `geometryMatches.engine` entry yet.
- Create **`lib/part-labels/engine.json`**, starting from `engine.seed.json` and following `labels.schema.json`. In `component-research.mjs`, import it and set `geometryMatches.engine` from its `components` (map `evidence` → `evidence`, `source` → `source`, `ids` → `ids`). Keep the data in JSON, not inline JS, because the review page has to write to it.
- `applyComponentResearch` already throws on overlapping or missing ids. Keep that behaviour.
- Note that `matchesFor` quietly drops ids missing from the inventory when `inventory.conversion` is set. The new test must check ids against the raw `inventory.json` so a stale id fails loudly.
- `componentGroups()` currently maps every reviewed component to the text "Visually reviewed identity". Add a separate user-facing wording for `evidence: "human verified"`, for example "Checked by a person", and keep "visual interpretation" wording honest. Translations live in `lib/locales/`, so add the new string there in the same way as existing strings.
- Re-running `import-codepawl.mjs` can renumber islands. That is why the labels file records `inventoryRevision` and `partCount`, and the test fails if either no longer matches.

## Steps

### 0. Housekeeping
`artifacts/` is tracked in git (it holds the OG preview images). Add `/artifacts/part-labels/engine/` to `.gitignore` before writing renders there.

Translations: `lib/locales/parts.json` covers catalog titles only (es, fr, de, pt), and component labels fall back to English. Translating the new labels is **out of scope**. Don't add them to `parts.json`.

### 1. Geometry facts (script, no guessing)
Write `scripts/part-labels/extract.mjs`. It decodes `public/models/engine/model.glb` with `lib/meshopt-decoder.mjs` (as `tests/assets.test.mjs` does) and writes `artifacts/part-labels/engine/islands.json` (git-ignored) with, for each part:
- id, sourcePrim, materials, face count, centre, bounds, size
- **neighbours**: other islands whose vertices come within a small distance (start around 1 mm and adjust). Use a spatial grid, not an all-pairs check across 2.6M triangles.
- simple shape hints: longest/shortest extent ratio (rod vs plate vs block), and whether it is ring-shaped (hole through the centre).

### 2. Renders to look at
Write `scripts/part-labels/render.mjs`, or Python if that's easier. Note that the old `scripts/render_review.py` reads uncompressed GLBs and won't work on the current meshopt-compressed file without decoding first. For each island, or each proposed group, render a PNG with:
- the whole engine in light grey and the target highlighted in a strong colour
- the same three fixed views every time (front-left ¾, top, rear-right ¾) in one image, plus a close-up crop
- the target's id and size written on the image

Save to `artifacts/part-labels/engine/renders/`. Also make a contact sheet per proposed group so you can scan quickly. Draw small fasteners in batches rather than one image per bolt.

### 3. Group islands into components
Propose groups using the facts from step 1, then confirm them on the renders:
- islands that touch, share a material and together form one recognisable shape → one component
- identical small pieces (same face count ±2%, same material, similar size) → one fastener or clip component per area
- tiny fragments enclosed by a larger part → join that part

Expect roughly 40–120 components, not 810. Record grouping decisions that weren't obvious in each entry's `note`.

### 4. Name each component
Look at its render and give it `label`, `category`, `description`, `source`, `confidence` and `evidence: "visual interpretation"`, `reviewed: false`. Follow `v6-vocabulary.md`. Rules:
- Name only what the shape and position show. If unsure, describe it ("Bracket · front of bank 1") instead of guessing a specific part.
- Descriptions are 1–3 sentences: what it looks like, where it is, what such a part typically does. Never claim hidden internals, part numbers, torque values or vehicle fitment. The app's existing tone ("This label follows the visible shape and position; …") is a good model.
- Keep the 5 existing names from the seed file.
- `unidentified` must stay **under 5% of the 810 pieces**, counted by island, and every one still needs a descriptive label.

### 5. Review page for a person (dev only)
Add a page that exists only in `next dev`. It must be absent or 404 in `next build` / production. Read the Next.js docs in `node_modules/next/dist/docs/` first, because this Next version differs from older ones (see `AGENTS.md`). The page should:
- load the V6 in the existing viewer and list components, lowest `confidence` first, with a filter for unreviewed ones
- highlight the selected component's islands in the 3D view (reuse the existing selection outline)
- allow: accept, rename, edit description, change category, move islands between components, split a component, merge two components
- on save, write `lib/part-labels/engine.json` through a dev-only route handler that refuses to run when `NODE_ENV !== 'development'`, validates against the schema and keeps the file sorted and pretty-printed. Accepting sets `reviewed: true, evidence: "human verified"`.
- show progress: "N of M components reviewed".

### 6. Tests
Add `tests/part-labels.test.mjs`:
- `lib/part-labels/engine.json` validates against `docs/part-labelling/labels.schema.json`. Write a small checker if you don't want to add a dependency. Only add one if the team agrees.
- `inventoryRevision` and `partCount` match `public/models/engine/inventory.json`
- **every one of the 810 part ids appears in exactly one component**, and no id is unknown
- component ids are unique, and no label matches `Island`, `Model piece`, `region \d+` or a bare number
- the `unidentified` share is under 5%
- `applyComponentResearch(inventory, 'engine')` leaves zero parts with `confidence === 'geometric'`
- `componentGroups()` returns one group per component and shows the human-verified wording for reviewed ones

Existing tests that list research components or group counts may need their expected values updated. Change them only where the V6 output legitimately changed, and say which ones in the final report.

## Acceptance

- `npm test`, `npm run typecheck` and `npm run build` pass. The review page and its route are not in the production build.
- In the app, clicking anywhere on the V6 selects a named component. The parts list and search show the new names.
- `artifacts/part-labels/engine/` holds the renders and contact sheets used. They stay out of git.
- Final report lists: component count, island coverage (must be 810/810), unidentified count, the 10 lowest-confidence components, and any test expectations that were changed.
- Nothing outside the V6 changes in behaviour. V8, V12 and the other models keep their labels.

## Decisions (fill in while working)

- Orientation (display space, metres): front (belt and pulleys) is −X, rear (drive plate) is +X, up is +Y.
- Bank 1 is the +Z bank (it carries the starter side and the existing "Ignition-coil cover · bank 1"); bank 2 is −Z (alternator side). In `build_labels.py`, ` ~bank` splits a cluster by the sign of each island's centre Z.
- Neighbour distance used: 1.5 mm (`GAP` in `extract.mjs`). 777 of 810 islands touch another one, so contact alone could not separate parts; grouping came from repeated-shape families, small same-material fragments, axis alignment with named rotating units, and containment inside named units, all confirmed on renders.
- Display base: not part of the engine; labelled "Display base" (`stand-or-display-base`).
- Result: 191 components, 810/810 islands, 0 unidentified. This is more than the 40–120 estimate because hoses, pipes and fittings are named by location rather than merged into one vague group.
- Grouping rules can misfile a piece: 116 copper islands were assigned as "Alternator stator windings" because they sit inside the alternator's bounds, and 64 islands make up "Accessory unit · lower bank 1 side", whose identity (A/C compressor or pump) the model doesn't settle. Check these first in review.
- Pipeline: `node scripts/part-labels/extract.mjs` → `python3 scripts/part-labels/cluster.py` → `render.py sheets …` (needs numpy and Pillow) → names in `artifacts/part-labels/engine/names.txt` → `python3 scripts/part-labels/build_labels.py`. A rebuild keeps entries already marked `reviewed`.
