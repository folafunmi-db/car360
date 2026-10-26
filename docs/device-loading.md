# Device-aware resource budgets

Car360 adapts memory retention and texture scheduling, without changing model files, texture resolution, material settings, pixel ratio or other rendering settings.

| Device hints | Recent models | Decoded cache budget | Texture work at once | KTX2 workers |
| --- | --- | --- | --- | --- |
| Desktop/default | 3 | 256 MiB | Browser default | 2 |
| Touch-first device or reported memory ≤4 GB | 2 | 128 MiB | 4 | 1 |
| Reported memory ≤2 GB | 1 | 64 MiB | 2 | 1 |
| Data Saver, 2G/3G or reported downlink ≤1.5 Mbps | Memory rules above | Memory rules above | 2 | 1 |

A device reporting four or fewer CPU threads also uses one decoder worker. Browser hints are optional; missing or invalid hints do not imply a slow connection. Coarse-pointer detection provides a conservative touch-device budget where memory information is unavailable. Connection/pointer changes update cache and queue limits; new decoder instances use the current worker limit.

The currently open model is protected even if it exceeds its cache budget. Once idle, an oversized model is discarded. Smaller cache budgets can mean more decoding when revisiting a model; they reduce memory pressure rather than reducing visual quality.

The texture queue is shared across model loads. Newly selected models get priority over older queued tasks; queued work for abandoned models is cancelled, while already running image requests can finish and their results are closed. The main model download is abortable, so moving to another part stops that transfer. Loads still shared by another viewer remain protected. Failed downloads/decodes release their queue slots. The wrapper retains the image loader selected by Three.js, including its compatibility behaviour. A missing texture is treated as a load failure so an incomplete-looking model is not cached: compressed loads retry the original texture path, while a failing original path shows the existing retry message.

Models are only loaded after selection; no hover or next-model prefetch is introduced. Explicit offline downloads remain user-controlled and sequential. The renderer already pauses when off-screen or the document is hidden.

Tests cover budgets, optional hints, live cache limit changes, active resource protection, queue limits, priority, cancellation, shared-load protection, streamed byte integrity, error recovery and unchanged texture objects. These are resource scheduling changes, not a measured end-to-end loading speedup on a physical phone.
