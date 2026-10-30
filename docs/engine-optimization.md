> Historical trial: the active catalog now uses the requested codepawl conversion. See `codepawl-model-migration.md`.

# V6 lossless compression trial

The V6 uses a newer Meshopt encoder, borrowing the compressed-GLB delivery approach without replacing our model or reducing detail. Runtime decoding now uses pinned meshoptimizer 1.3.0, which also supports the existing models.

| Measurement | Before | After |
| --- | ---: | ---: |
| GLB bytes | 38,694,848 | 37,712,760 |
| Selectable pieces | 838 | 838 |
| Triangles | 2,649,407 | 2,649,407 |

The GLB saves 982,088 bytes (2.54%). Including the unchanged 14,136,880 bytes of unique WebP textures, the model's cold payload falls from 52,831,728 to 51,849,640 bytes (1.86%). This excludes inventory, decoder and application code. Cached loads may see little difference. No FPS improvement is expected: rendered detail and draw structure are unchanged.

Every decoded position, authored normal, UV and index byte matches the original. Scene nodes, component IDs, materials, transforms, image references and inventory are unchanged. Textures are untouched; a stronger lossless WebP trial saved only 14,742 bytes, so it was not adopted. No quantization, simplification, texture resizing or component merging was applied.

The reproducible report is in `benchmarks/engine-lossless.json`. Its CPU decode timings are a Node.js microbenchmark, not browser load or first-frame measurements. The regression test checks the original decoded hashes, scene structure, inventory and image file hashes. The KTX2 manifest's engine binary hash was updated because the compressed representation changed; the decoded-data regression provides the stronger retention check.

Reproduce using an original backup and separate output paths:

```sh
node scripts/repack-model-lossless.mjs original.glb candidate.glb report.json
```

The tool only accepts unfiltered Meshopt streams, validates each candidate and keeps a stream unchanged unless compression improves. The input file is never overwritten. Other engines and parts have not been repacked by this trial.

Validation: all 770 tests and the production build passed. In the local in-app browser, the optimized V6 rendered with its original finishes, selecting the Drive belt showed the component actions, full explosion worked, and Reset returned to the assembled view. No browser console errors were reported during that check. A controlled browser cold-load benchmark has not been performed, so this trial claims reduced payload size, not a measured load-time improvement.
