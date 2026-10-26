# Background model loading and resumed progress

A started model load belongs to the shared memory-cache entry, rather than the viewer that initiated it. Selecting a different part disposes that view's canvas, GPU resources, event handlers and progress timer, but does not abort the shared model/texture job or remove its pending cache entry.

The cache entry owns its progress estimator. Streamed model bytes and completed texture resources continue updating it after a viewer leaves. A returning viewer reads the same snapshot immediately and then polls it while visible. It joins the same in-flight promise; it does not start a second request or reset progress. Once complete, the immutable decoded source is reused while retained by the existing memory budget. CPU image/buffer resources remain separate from each view's GPU resources and editable materials/transforms.

A viewer that leaves before a download job starts can still cancel its initialization. An unused decoded scene releases its lease when the pending promise settles and remains subject to the device's LRU memory limits. Failed entries are removed, so retries start with clean progress. Browser caching of completed versioned assets is unchanged.

This behavior applies while the page is open, including switching library models or selecting pieces. It does not implement persistent partial HTTP Range downloads across page reloads, browser shutdown or network errors. A browser may throttle or suspend background tabs according to its own policy.

Verification uses a controlled real Response/ReadableStream: A receives bytes, the test selects B, more A bytes arrive, then returning to A shares its progress and completes with one fetch and every original byte. Other tests cover completion while away, texture-stage progress, failure/retry and memory-budget eviction. The viewer's cleanup path is checked to ensure it does not cancel a cached job.

Analytics distinguishes `model_view_left_while_loading` from a cancelled initialization. The former means the view was left while the transfer continued; `model_loaded` still means a model was actually rendered in the current viewer.
