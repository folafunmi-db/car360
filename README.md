# Car360

An independent automotive learning workbench built with Next.js App Router, React, TypeScript, and Three.js. Intended production domain: https://car360.folafunmi.com.

## Run

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
```

122 real NVIDIA SimReady parts and assemblies are included: the original V6, V8, V12, brake, strut, and alternator models, plus 116 additional assets across engine internals, accessories, forced induction, drivetrain, cooling, fuel/intake, exhaust, braking, steering, suspension, wheels, electrical, electric drive, and body/structure. One representative source model is included for each listed part; style variants are not duplicated. Select a model, orbit/zoom, and select a region to inspect it. The explosion slider adds radial inspection offsets to source coordinates. Per-region Restore and global Reset are available. Isolate, surrounding transparency, source details, a searchable geometry index, lesson steps and light/dark themes are included. The renderer draws on changes and suspends offscreen and hidden views. No CDN is required for the primary 3D runtime.

## Source & conversion

Original assets: NVIDIA, CC BY 4.0, https://huggingface.co/datasets/nvidia/simready-assets . Immutable revision: `524747d9b5e1f21b5b18b56041788c01d745f1a1`. Each public/models/* directory retains the original LICENSE.txt, pinned source URL, original mesh paths, stable geometry IDs, material identities, units, and conversion notes in inventory.json.

The Assembly Explainer skill at `/Users/mac/.codex/skills/assembly-explainer/SKILL.md` supplied the pinned reference fetcher, baseline converter, and manipulation conventions. Sample invocation: “Use $assembly-explainer with the NVIDIA engine. Preserve its real geometry; let me select, isolate, explode, and manipulate regions; distinguish verified geometry from functional interpretations.” The independent standalone skill viewer is available at `/models/engine/index.html` (CDN runtime; minimal meshopt decoder addition).

`prepare_usd.py` extends the skill converter with projected ear-clipping triangulation and retention of authored face-varying corner normals. All non-degenerate source triangles are retained. The V8 source contains 24 collapsed zero-area polygons with repeated positions; their omission is explicitly recorded in its inventory topologyCleanup entries. Meshopt compression uses `gltfpack -cc -noq -kn -km -ke`, with quantization disabled, named nodes/materials and extras retained. Original USD files remain in the local conversion cache; authored USD Preview Surface base colors, UV mappings, and color/roughness/metallic texture maps are exported. Shared source-derived textures are resized to 1024 pixels per UDIM tile and encoded as lossless WebP after resizing. Normal maps, physics, joints and source simulation metadata are omitted; portable PBR shading does not reproduce every NVIDIA renderer feature. Selecting geometry adds a thick orange silhouette, with obscured edges visible through neighboring parts, without changing its source color. The outline composites in both light and dark themes and renders only when the view changes.

Dependencies for regenerating assets:

```sh
python3 -m venv /tmp/car360-convert-env
/tmp/car360-convert-env/bin/pip install usd-core numpy scipy fast-simplification mapbox-earcut
python scripts/fetch_reference.py --out /tmp/new-engine-source
python scripts/fetch_assets.py
# Run prepare_usd.py for each downloaded USD; then lossless gltfpack compression.
python scripts/enrich_inventory.py
```

`fetch_assets.py` defaults to `/private/tmp/car360-sources`. `render_review.py` creates local contact sheets from uncompressed GLBs to aid visual review. Reviewed labels are conservative interpretations, not authored engineering metadata. A disconnected island is not necessarily one mechanical part. Many regions retain neutral labels; the lessons explain typical mechanisms without asserting absent internals. Explosions and free manipulation are illustrative, not collision-free disassembly or service instructions.

## Checks

`npm test` decodes all 122 compressed GLBs and checks inventory agreement, retained face totals, finite/unit normals, source-to-display bounds, material coverage, and centre-pivot/restoration invariants. Material checks verify authored colors, texture references, UV coverage and preservation of source appearance during selection/context fading. External source links and licenses remain available.

## Deploy

```sh
npx vercel --prod
npx vercel domains add car360.folafunmi.com car360
```

Deploy the repository root with the Next.js preset. Public models are static files; no server-side conversion or secrets are required. Use the existing Vercel project identity under .vercel locally; do not commit credentials or the .vercel directory.

## Vehicle location context

The viewer starts in Part detail, framing the assembly with the car schematic hidden. **In the car** frames the vehicle and model together; **Part detail** hides the schematic and frames the source assembly. The schematic stays fixed during explosion and manual edits, and is hidden during isolation. Focus still moves the camera to the selected source region. Model coordinates, geometry IDs, and authored normals remain unchanged.

`lib/car-locations.mjs` defines illustrative locations for a generic front-engine passenger car. These are approximate teaching anchors, not verified fitment coordinates or authored mounting points. The engine/alternator sit in the engine bay; the brake/strut sit at a front wheel. `lib/car-schematic.mjs` builds the original low-opacity car outline; it does not use an additional third-party car model. Tests verify metre-based proportions, anchor alignment, wheel-axis alignment, finite geometry, lightweight vertex counts, and theme-invariant placement.

The V8 and V12 use the same pinned NVIDIA dataset revision and independent source packages (`engineAssembly_v8_engine_a01`, `engineAssembly_v12_engine_a01`). Each has its own model, license, inventory, preview, and lessons. No V6 geometry or region labels are reused for them. Reviewed V8/V12 landmarks include the drive belts, valve covers, and visible V12 intake/exhaust regions. These are visual interpretations with explanations; other opaque source regions remain unverified. Their orange/blue finishes use the authored source colors and texture maps.

## Expanded automotive catalog

`lib/additional-assets.json` lists the 116 additional source packages, original educational copy, and approximate vehicle anchors. The catalog and vehicle schematic consume this same manifest. Small individual parts have three lesson steps; the original assemblies keep four. Models, inventories, original NVIDIA previews, and original licenses live under their stable `public/models/<id>/` paths. Only the selected model is fetched; the parts library uses text-only cards and filters cover every system.

To regenerate the extension using the conversion environment:

```sh
python scripts/import_catalog.py --phase download --workers 4
python scripts/import_catalog.py --phase convert --workers 2
python scripts/enrich_catalog.py
python scripts/render_catalog_review.py
python tests/test_conversion.py
npm test
```

Set `CAR360_GLTFPACK` to a local gltfpack CLI path when it is not at the cached development path. Source color and surface-finish textures are exported; authored physics and animation rigs are omitted. The thermostat remains uncompressed because gltfpack would omit two degenerate source triangles; retaining the small original GLB preserves its complete triangle count. Warped or non-simple projected quads are tessellated using their authored corner order, with explicit records; unsupported polygons still fail conversion. No internal components are fabricated. A single-region model can be selected and inspected as a complete source asset; multi-region identities remain conservative unless reviewed. These parts are not a verified, mutually compatible vehicle bill of materials.

## Transparent library previews

Retained `preview.png` assets are made directly from the original converted GLB geometry with Blender and a transparent film. The parts library displays text-only cards and does not request these previews. The original NVIDIA `thumbnail.png` previews remain intact beside the licenses. Generate previews with:

```sh
blender --background --python scripts/render_transparent_previews.py
```

The script requires the local uncompressed conversion cache. It reuses the viewer’s authored material colors and UV texture maps with subtle neutral geometry-based shading and does not remove backgrounds from or modify the original source preview images.

## Restore authored source materials

After downloading/converting the source catalog, rebuild all 122 models using:

```sh
# Requires usd-core in the conversion Python and Pillow with WebP support in python3.
/private/tmp/car360-convert-env/bin/python scripts/scan_source_materials.py
python3 scripts/fetch_source_textures.py
python3 scripts/compact_source_textures.py
python3 scripts/prepare_source_orm.py
/private/tmp/car360-convert-env/bin/python scripts/rebuild_source_materials.py --publish
blender --background --python scripts/render_transparent_previews.py
npm test
npm run build
```

The material manifest and texture cache live under `/private/tmp/car360-source-materials` and `/private/tmp/car360-source-textures`. Source PNG downloads are checked against the pinned dataset LFS hashes. Public shared textures and provenance live in `public/textures/color/`. Rebuilds first stage under `/private/tmp/car360-authored`, preserving triangle counts, geometric bounds, selection IDs, and reviewed component explanations before publication. Remove a model’s staging `ready.json` to deliberately rebuild it after changing conversion settings. Legacy estimated-finish refresh is disabled to prevent overwriting the source colors.

## Browser asset caching

Production models, previews, inventories and textures use content-versioned URLs with `Cache-Control: public, max-age=31536000, immutable`. Unversioned requests revalidate; development requests use `no-store`. A prebuild/predev/pretest hook hashes the actual asset bytes into `lib/asset-versions.json`. Changing one asset changes only that file's URL. The GLTF loading manager also versions external texture requests, so a changed texture does not depend on manually updating a model revision. Inventory fetches allow the browser to reuse the matching version.

Browser caching reduces repeat transfers while entries remain cached; first downloads and cache evictions still require network traffic. CDN hits sent to visitors still count as Vercel data transfer. There is no blanket predownload of all 122 models. Keep the version generator included in Vercel source uploads.

### Connected learning tools

- **Related by function** links related catalog assets by function; these are not a matched vehicle kit.
- **Components → Named groups** highlights reviewed identities and source-named geometry together. Unverified islands remain in the geometry index.
- **Guided breakdown** below the explode slider explains each identified component group in the selected assembly, with no mechanism or related-model chapters. Use Jump to a step to browse the components. Models need at least two identified groups to enable the guide. These are inspection steps, not service instructions.
- **Glossary** offers title search, clickable definitions, and desktop hover tooltips for technical terms.
- **Component reference** provides typical anatomy and technical links across all 122 models; only supported geometry matches are selectable. See [the component research audit](docs/component-research-audit.md).
- **System** shows typical connected roles and opens linked parts while keeping the system view visible.
- **Share current view** copies a URL containing the asset, selected region/group, camera, explosion, vehicle context and isolation settings. Clipboard fallback exposes a selectable link.
- **Offline downloads** saves the current model, external textures, inventory, license and workbench files. It provides sizes, progress, cancel/update/remove controls, and a saved-model list. Storage is browser-local and may be evicted. `prebuild` derives model dependencies from the GLB JSON; Next’s production compile hook adds runtime chunks before Vercel snapshots public assets; `postbuild` refreshes the complete local list. Service workers require HTTPS or localhost.

Verify offline use with a production build: `npm run build`, `npm start`, load a model, download it, then disconnect and reload. Open it from Offline downloads. Models not explicitly downloaded still require a connection.

### Cross-sections and symptom explanations

The scissors button in the viewport opens the cross-section controls: X/Y/Z axis, slice position, side flip and a plane guide. Clipping affects only source model surfaces; the car schematic stays intact. The viewer temporarily shows back faces and preserves the source material settings when the section is disabled. Selected geometry receives clipped orange edges, and removed surfaces cannot intercept picking. The cut is open: it does not add caps or invent missing internals. Reset and asset changes clear the cut; shared links retain it.

Overview now includes **Common symptoms & causes** with functional links and manufacturer references. Coverage is labeled by system, rather than asserting that a symptom uniquely identifies the selected part. Structural and mirror entries are explicitly general visual observations. These are educational relationships, not diagnoses or repair procedures; the source links are included alongside each sourced explanation.
