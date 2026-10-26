# Quality-gated KTX2 texture delivery

Car360 keeps its original WebP textures and uses optional `KHR_texture_basisu` textures only on GPUs supporting ASTC or BC7. Other GPUs use the original texture path. A failed decoder or compressed texture request retries with the WebP path. No mesh simplification, image resizing, material changes or selection-ID changes are involved.

The current pass enables **7 unique textures across 21 models**. Their combined texture files shrink from 9,157,506 to 7,503,098 bytes (18.1%). This is a total across unique files, not a whole-model loading benchmark. The first compressed-texture load also downloads the decoder (about 571 KiB before HTTP compression). Models with many unchanged textures may see only a small benefit.

KTX2's primary benefit is retaining compressed texture blocks in graphics memory rather than expanding them to RGBA pixels. Full-resolution mipmaps are generated. Color textures use sRGB; packed material textures use linear values. The original UVs and material factors are unchanged. GLB binary chunks are verified unchanged against the prior files.

## Quality checks

KTX2 is not lossless. UASTC encoding is accepted only when both its reference decode and its desktop BC7 transcode meet all of these checks against the original WebP pixels:

- RGB PSNR of at least 45 dB.
- Maximum RGB channel error no greater than 16/255.
- Maximum alpha error no greater than 1/255.
- Identical pixel dimensions.
- At least 5% smaller on disk, including mipmaps.

The comparison includes magnified patches from the most changed areas. It does not establish pixel-identical output or an end-to-end device loading speedup. Textures that fail are left as WebP. The generator records per-texture metrics and per-model buffer hashes in `lib/ktx2-textures.json`.

## Rebuild

Use the official KTX-Software 4.4.2 binaries in a local tools directory and a Python environment with Pillow and NumPy:

```sh
python scripts/prepare_ktx2.py --tools /absolute/path/to/ktx-tools/bin
npm test
npm run build
```

The script checks source content hashes and the encoding recipe before reusing conversion results. It adds optional compressed textures alongside original WebP references. Decoder JavaScript and WASM are bundled from the installed Three.js package, with their license. Content hashes cover models, KTX2 files and decoder files; offline downloads include both texture paths and the decoder.

References: [Khronos KTX artist guide](https://github.com/KhronosGroup/3D-Formats-Guidelines/blob/main/KTXArtistGuide.md), [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html).
