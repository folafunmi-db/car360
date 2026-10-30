# Browser model migration to codepawl/simready-glb

All 122 catalog entries use matching files from the requested dataset, pinned at `e52172290393dde80e8d383861db94b8d0e92ec3`. Original authorship remains NVIDIA / CC BY 4.0; converter attribution is included in About and model credits.

Dataset: https://huggingface.co/datasets/codepawl/simready-glb

## Surfaces and quality

The source GLBs already use quantized attributes, octahedral normal encoding and textures limited to 1024 px. This migration cannot claim lossless equivalence to the original NVIDIA USD. It adds no further quantization, resizing, simplification or material editing. Material JSON, all embedded image bytes (including normal maps), UV channels and texture transforms are retained from the pinned conversion.

The V8 orange finish includes its supplied normal map, which our previous USD conversion omitted. The stock lighting is retained. The new finish was visually checked locally; the orange cover is more consistent without changing its base colour.

## Selectable adapter

A raw GLB swap would remove Car360's component IDs. `scripts/import-codepawl.mjs` separates connected sections within each original source mesh, keeps their world transforms on child meshes, and creates identity parent nodes for selection and explosion. It compacts referenced vertices while preserving raw decoded attributes and index order within each primitive. The new Meshopt encoding is checked by decoding and comparing every stream. Embedded image bytes are copied intact. Unused source physics metadata and joint helpers are omitted; the walkthrough still uses its existing illustrative motion.

Reviewed labels transfer only when source mesh name, material identity and bounds agree within a small tolerance. UDIM material suffixes are normalized only for identity matching, not edited in the actual materials. The two V8 valve-cover envelopes were visually checked: this conversion joins their touching steel fasteners, so the cover labels are retained for the combined sections. Changed or unmatched sections get new IDs. Old research selectors filter out missing IDs rather than label an unrelated piece. Some formerly separate coilover sections are joined, so fewer independently matched guided components are available.

The GLB grows somewhat relative to the stock dataset because the selectable structure is retained. It remains smaller than the former model-plus-texture downloads:

| Example | Previous GLB + unique WebP textures | Adapted replacement GLB |
| --- | ---: | ---: |
| V6 | 51,849,640 B | 26,217,864 B |
| V8 | 28,993,778 B | 9,784,696 B |
| V12 | 46,682,160 B | 25,261,604 B |
| Disc brake assembly | 14,081,262 B | 3,662,248 B |

These are payload comparisons, not measured network-load or FPS benchmarks. Prior payloads include the lossless repack staged earlier in this task. The replacement GLBs total 307,152,932 bytes and contain their own textures. The prior KTX2 model mapping is disabled because the replacement uses embedded WebP; old texture files remain available for rollback and archived validation. Existing versioning, browser caching, offline downloads and loading progress regenerate around the new file sizes.

## Reproduction and checks

Download the pinned `glb/<package>.glb` files to an external folder as `<catalog-id>.glb`, then run:

```sh
node scripts/import-codepawl.mjs /private/tmp/car360-codepawl
npm test
npm run build
```

Inputs and previous shipped models/inventories are backed up outside the repository under the supplied folder's `previous/` directory. `docs/benchmarks/codepawl-models.json` records source/output hashes, embedded image hashes, material hashes and every decoded adapted stream hash. The importer verifies that all source triangles are retained. Regression tests check payloads, source surfaces, all 122 model inventories, bounds using actual transformed vertices, reversible explosion and research selectors. The older V6-only lossless report is historical and no longer describes the active model.

Validation: 784 tests and production build passed. Local browser checks cover the V8's supplied finish, its two valve-cover selections, full explosion and reset. The brake assembly also passed explosion/reset checks, and the V12 reached its assembled view with four guided groups. No console errors were reported during the V8 check.
