# Font optimization audit — 30 October 2026

## Result

The committed default passes 36 exact RGB comparisons: five real pages and four typography/coverage fixtures, each in light/dark themes at 1100×900 and 390×844. There is no tolerance and no accepted font-rendering regression. Current pages load **47,032 → 45,540 font bytes**, saving **1,492 bytes (3.17%)**. The external Google Fonts stylesheet request (795 compressed bytes in the baseline capture) and its discovery dependency are removed. No claimed millisecond improvement: timing under a controlled network was not measured.

The full set of declared font binaries shrinks **120,688 → 83,856 bytes (30.52%)**. This is storage/coverage, not a 30% page-transfer saving: most baseline subsets were already lazy.

## Baseline inventory

The original Google CSS requested DM Sans weights 400/450/500/550/600/650/700 and IBM Plex Mono 400/450/500 with `display=swap`. The response uses one DM Sans variable Latin file and one variable Latin Extended file, reused by the seven descriptors. IBM provides static 400 and 500 files; 450 resolves through its existing matching behavior. No font was preloaded. All files are WOFF2.

| Original file | Family | Bytes | Glyphs | Characters | Axes | GSUB / GPOS | Hinting |
|---|---|---:|---:|---:|---|---|---|
| `rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu6-K6z9mXgjU0.woff2` | DM Sans 9pt | 18,192 | 216 | 149 | wght 100.0..1000.0 (default 400.0) | ccmp, locl / kern, mark, mkmk | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K6z9mXg.woff2` | DM Sans 9pt | 36,980 | 270 | 222 | wght 100.0..1000.0 (default 400.0) | calt, ccmp, dnom, frac, liga, locl, numr / kern, mark, mkmk | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F63fjptAgt5VM-kVkqdyU8n1iIq131nj-otFQ.woff2` | IBM Plex Mono | 4,348 | 109 | 75 | none | none / none | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F63fjptAgt5VM-kVkqdyU8n1isq131nj-otFQ.woff2` | IBM Plex Mono | 5,476 | 142 | 108 | none | none / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F63fjptAgt5VM-kVkqdyU8n1iAq131nj-otFQ.woff2` | IBM Plex Mono | 4,000 | 167 | 116 | none | ccmp / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F63fjptAgt5VM-kVkqdyU8n1iEq131nj-otFQ.woff2` | IBM Plex Mono | 8,860 | 285 | 210 | none | ccmp / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F63fjptAgt5VM-kVkqdyU8n1i8q131nj-o.woff2` | IBM Plex Mono | 10,052 | 280 | 229 | none | ccmp, dnom, frac, numr / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F6qfjptAgt5VM-kVkqdyU8n3twJwl1FgsAXHNlYzg.woff2` | IBM Plex Mono Medium | 4,336 | 109 | 75 | none | none / none | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F6qfjptAgt5VM-kVkqdyU8n3twJwlRFgsAXHNlYzg.woff2` | IBM Plex Mono Medium | 5,500 | 142 | 108 | none | none / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F6qfjptAgt5VM-kVkqdyU8n3twJwl9FgsAXHNlYzg.woff2` | IBM Plex Mono Medium | 4,036 | 167 | 116 | none | ccmp / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F6qfjptAgt5VM-kVkqdyU8n3twJwl5FgsAXHNlYzg.woff2` | IBM Plex Mono Medium | 8,848 | 285 | 210 | none | ccmp / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |
| `-F6qfjptAgt5VM-kVkqdyU8n3twJwlBFgsAXHNk.woff2` | IBM Plex Mono Medium | 10,060 | 280 | 229 | none | ccmp, dnom, frac, numr / mark | {'tables': ['gasp'], 'glyphInstructions': 0} |

All original glyph instruction programs total zero bytes. The only hinting table is `gasp`; it is removed. Exact source URLs, SHA-256, versions, immutable source revision and licenses are in `scripts/fonts/sources.json`. IBM Plex has the OFL Reserved Font Name “Plex”; modified fonts have internal family/PostScript names changed to **Car360 Mono**. CSS keeps the original family alias. DM Sans has no RFN.

## Committed output

| Face | File split | Bytes before (matching original subset) | Bytes after | Glyphs | Characters |
|---|---|---:|---:|---:|---:|
| sans | core | 36,980 | 36,628 | 270 | 222 |
| sans | extended | 18,192 | 18,068 | 216 | 149 |
| mono-400 | core | 10,052 | 8,912 | 240 | 213 |
| mono-400 | extended | 8,860 | 5,600 | 192 | 128 |
| mono-500 | core | 10,060 | 8,972 | 240 | 213 |
| mono-500 | extended | 8,848 | 5,676 | 192 | 128 |

Family totals across all original subsets: DM Sans **55,172 → 54,696**; IBM 400 **32,736 → 14,512**; IBM 500 **32,780 → 14,648**. Unused Cyrillic/Greek/Vietnamese IBM subsets are no longer declared; the supported app languages use Latin. No CJK faces are introduced.

## Actual use audit

- Scanned all `.tsx`, `.ts`, `.mjs`, `.css`, `.json` under `app`, `components`, `lib`; complete file list and local character census are in `font-metrics.json`. Source analysis stays local. The input font fetches contain no project text. Retention conservatively includes source strings, lower/upper case, canonical decomposition, Latin-1 and Latin Extended-A wherever supported by the original faces. Existing unsupported characters retain fallback behavior.
- All application stylesheets are in `app/globals.css`. Inline component styles were checked: no additional client font family/weight/style/variation/feature overrides were found. The separate server-rendered OG image uses Geist and is unchanged.
- DM Sans uses 400/450/500/550/600/650, with native headings/strong reaching 700. The source contains no custom optical-size or variation settings. The served DM source is already optically instantiated (one `wght` axis); it is used directly instead of re-instancing an official two-axis source.
- IBM 400 is used on the measured routes. IBM 500 remains lazy to preserve weight matching, including the bold-inside-italic fixture. Synthesized italics and existing sans-serif/monospace fallback chains are unchanged.
- No explicit OpenType feature switches were found. One tabular-numeral CSS setting exists; it is retained. Standard shaping/ligatures/kerning/mark positioning are retained; unused fraction/numerator/denominator features are removed. Actual output feature tags are recorded in `font-metrics.json`.
- No `hyphens:auto` is currently enabled by app CSS. The proof nevertheless includes German automatic hyphenation, U+2010, nonbreaking U+2011, decomposed accents and uppercase accents.

## Per-page font payload and preloads

Cold payload is computed from unique requested font URLs and pinned file lengths. Cached resource-timing entries may correctly report zero encoded bytes; those zeros are not treated as font sizes. All actual pages preload only Sans core + Mono 400 core, both anonymous CORS. Mono 500 and both extended files stay lazy.

| Page / fixture | Before | After | Saved |
|---|---:|---:|---:|
| home | 47,032 | 45,540 | 1,492 |
| parts | 47,032 | 45,540 | 1,492 |
| v8 | 47,032 | 45,540 | 1,492 |
| about | 47,032 | 45,540 | 1,492 |
| walkthrough | 47,032 | 45,540 | 1,492 |
| core-only | 47,032 | 45,540 | 1,492 |
| extended | 74,084 | 69,208 | 4,876 |
| cjk | 36,980 | 45,540 | -8,560 |
| specimens | 75,284 | 72,580 | 2,704 |

The five real routes are `/`, `/parts`, `/parts/v8`, `/about`, `/walkthrough`. They originally preload no font and load two font files. The live V8 capture confirms two font preloads and only those core files requested after integration; see `live-v8-network.json`. Extended files are requested by the extended-character fixture, and not by core-only or CJK fixtures. Accents within Latin-1 intentionally stay in core for rendering compatibility. A synthetic CJK-only page pays for the unconditional Mono core preload even though its text does not use it; this costs 8,560 extra font bytes versus that baseline fixture. Current real pages all use Mono.

## Pixel proof

`docs/benchmarks/fonts/pixel-proofs.zip` contains all 72 before/after PNGs, with hashes and sizes in `pixel-results.json`. Sample PNGs and black (zero-difference) maps are alongside it. Frozen DOM/CSS are identical on both sides; WebGL canvases are frozen as the same image, animations/transitions/carets disabled on both sides, and each capture waits for `document.fonts.ready` plus two frames. This isolates typography from animated 3D content.

All **36 pairs have zero changed pixels**. A first long directory screenshot showed 609 rounded-border/SVG pixels; repeating the unchanged baseline reproduced that difference, proving it was capture/compositing variability. The paired repeat is zero. No content changes were used to obtain a pass. Proof is limited to this browser/OS, not a guarantee about every browser rasterizer.

## Deliberate compatibility exceptions / rejected savings

1. **Core is broader than ASCII.** Keeping the original Latin split avoids changing accent shaping and cross-face behavior. ASCII-only + exact-cmap splitting would save another **14,124 core bytes per real page**, but changed **60,008 pixels** in the typography specimen, including accent/fallback behavior. It is review-only.
2. **The full `wght` 100–1000 axis remains.** Restricting it to the observed 400–700 range saves another **13,556 core bytes** (19,936 bytes across both Sans files), but re-instancing changed **28,146 specimen pixels**. Kept the original variation data by default.
3. **Sans glyphs are retained, while unused feature tables and hinting are removed.** Further pruning saves **1,040 core + 4,084 extended bytes** and passes the text specimen, but changed **342 SVG/card-edge pixels** on the light directory capture. Under the requested strict rule this candidate is not published. Those differences are outside text; no claim that they are visually acceptable is made.
4. **Unicode ranges preserve the original cascade, including missing-character holes**, rather than listing only actual cmap entries. Exact-cmap ranges change U+2010/U+2011 fallback width in this browser. Preserving these CSS-only compatibility declarations costs **zero font-file bytes**. Actual cmap ranges are recorded separately as `actualUnicodeRange`; they are not misrepresented as identical to the declared ranges. No generated fallback face is inserted.
5. Glyph names, `.notdef` outlines, control glyphs and combining marks needed for canonical composition are retained. Removing glyph names or fallback/control data changed pixels even when visible outline coordinates and advances matched. Their isolated byte cost was not measured; they are included in reported output sizes.

No `font-display`, fallback font stack, font size, text content, or build-time font processing was changed. Hashed files receive immutable production caching. No new core embedding or idle extended-font precaching is added; those remain future options.

## Manual rerun

```sh
python3 -m venv /tmp/car360-font-venv
/tmp/car360-font-venv/bin/pip install -r scripts/fonts/requirements.txt
/tmp/car360-font-venv/bin/python scripts/fonts/optimize.py --publish
/tmp/car360-font-venv/bin/python scripts/fonts/verify.py
```

The script fetches only SHA-pinned public sources, scans source locally, writes `public/fonts`, `app/font-faces.css`, `lib/font-assets.json`, and `docs/benchmarks/font-metrics.json`. Commit those outputs. There is no npm/build hook. Rerun when copy/translations/aliases, font overrides/features/weights, supported languages or upstream pinned sources change; then redo pixel proof **before committing new output**. Old hashed files are not automatically deleted: remove obsolete files only after checking deployments/cache compatibility.

For baseline capture, temporarily serve `scripts/fonts/audit-page.html` at `/__font-audit.html`, capture each route with “Measure and freeze”, and save the JSON. `prepare-proof.py --captures /path/to/captures --candidate final=/path/to/output` creates temporary proof pages at `/__font-proof/`. Capture both variants at exactly the same viewport/browser state. Use `compare.py BEFORE.png AFTER.png --diff DIFF.png`; any changed pixel exits nonzero. Temporary proof routes are ignored and must not be deployed.

Experimental commands (cannot use `--publish`):

```sh
python3 scripts/fonts/optimize.py --experimental-ascii-core --output /tmp/font-ascii
python3 scripts/fonts/optimize.py --experimental-weight-range 400:700 --output /tmp/font-axis
python3 scripts/fonts/optimize.py --experimental-prune-sans --output /tmp/font-pruned
```

## Validation

- `npm test`: 784 passed, 0 failed.
- `npm run build`: successful production build with all 122 part routes.
- `npm run typecheck`: passed.
- `python3 scripts/fonts/verify.py`: passed.
- Exact pixel proof: 36 pairs, all zero changed pixels.
