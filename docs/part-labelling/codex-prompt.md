# Codex prompt: label every V6 part

Copy everything below the line into Codex, run from the repository root. For a large job like this, use a high reasoning setting.

---

Label every selectable piece of the V6 engine in this repo so a learner sees a real part name wherever they click. Work only on the V6 (asset id `engine`, files in `public/models/engine/`).

**Read these first, in order:**
1. `AGENTS.md`. This Next.js version differs from what you know, so read the relevant guide in `node_modules/next/dist/docs/` before writing any Next.js code (pages, route handlers, dev-only behaviour).
2. `docs/part-labelling/README.md`: the full spec, design and acceptance checks. Follow it. Where this prompt and the README differ, the README wins.
3. `docs/part-labelling/labels.schema.json`: the format of the file you will create.
4. `docs/part-labelling/engine.seed.json`: the 5 labels that already exist. Start from these.
5. `docs/part-labelling/v6-vocabulary.md`: preferred names, categories and naming rules.
6. `lib/component-research.mjs` (`geometryMatches`, `applyComponentResearch`, `matchesFor`) and `lib/learning-map.mjs` (`componentGroups`). This is the grouping system you will plug into.

**The core problem:** the source model has only 2 meshes and no part names. The importer split them into 810 connected "islands", 805 of which are unnamed. Islands are not parts: one part can span several islands, and one island can join two parts. You have to group islands into real components and name them from what the geometry shows.

**What to do (details in the README):**
0. Add `/artifacts/part-labels/engine/` to `.gitignore`.
1. `scripts/part-labels/extract.mjs`: decode the GLB with `lib/meshopt-decoder.mjs` and write per-island facts (materials, size, centre, bounds, shape hints, touching neighbours via a spatial grid) to `artifacts/part-labels/engine/islands.json`.
2. A render script that draws the whole engine in grey with the target highlighted, from three fixed views plus a close-up, labelled with the id. Write the images to `artifacts/part-labels/engine/renders/`, plus contact sheets per group.
3. Group islands into components (expect about 40–120) using touching, material and repeated-shape evidence. **Open and look at the renders** to confirm each group. Don't group or name from numbers alone.
4. Name every component in `lib/part-labels/engine.json` (following the schema): label, category, description, source, confidence, `evidence: "visual interpretation"`, `reviewed: false`. Name only what the shape and position show. If unsure, describe it plainly ("Bracket · front of bank 1") rather than guess. Never claim hidden internals, part numbers, torque values or fitment. Keep under 5% of islands in `unidentified`, and even those need descriptive labels.
5. Wire it in: import the JSON in `lib/component-research.mjs` as `geometryMatches.engine`, and add distinct user-facing wording for `evidence: "human verified"` in `componentGroups()`.
6. A dev-only review page and route handler so a person can accept, rename, re-describe, recategorise, move islands, split and merge components, and save back to `lib/part-labels/engine.json`. Accepting sets `reviewed: true, evidence: "human verified"`. It must not exist in production builds, and the route must refuse to write outside `NODE_ENV === 'development'`.
7. `tests/part-labels.test.mjs` with the checks listed in the README, above all: **all 810 part ids appear in exactly one component, and no unknown ids**.

**Hard rules:**
- Don't edit `public/models/engine/model.glb` or hand-edit `inventory.json`. Don't re-run `scripts/import-codepawl.mjs`.
- Don't change labels or behaviour for any other model.
- Don't add npm dependencies without asking me first.
- Keep using the 5 existing V6 names from the seed file.
- Work in steps 0→7 and check progress as you go: after step 4, print coverage (labelled islands / 810), component count and unidentified count before building the review page.
- If something in the spec turns out to be wrong for this codebase, stop and tell me rather than working around it quietly.

**Done means:** `npm test`, `npm run typecheck` and `npm run build` pass. Coverage is 810/810. Clicking anywhere on the V6 in `npm run dev` selects a named component. The review page works in dev and is absent from the build. Fill in the "Decisions" section at the end of `docs/part-labelling/README.md`. Your final reply lists: component count, coverage, unidentified count, the 10 lowest-confidence components (id, label, why unsure), and any existing test expectations you changed and why.
