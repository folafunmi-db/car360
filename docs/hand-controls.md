# Hand controls

Press the hand icon in either viewer, in normal or fullscreen mode. Choose Selfie camera, Rear camera, or a named camera from the selector. Selfie camera is preferred by default on phones. Camera permission is requested only on that click. The mirrored preview shows detected hand points and the current gesture. Mouse and touch retain priority during pointer drags.

Safari and embedded WebKit browsers use the full-window layout instead of native fullscreen so dynamically added buttons remain interactive. Chromium retains native fullscreen. The in-app browser was checked with real button clicks: the panel opens and closes correctly in full-window mode.

- Pinch thumb and index finger on one hand, then move to rotate.
- Pinch on both hands, then spread/close them to zoom; move together to pan.
- Hold an open palm for 700 ms to pause. Use Resume to continue.
- Tracking loss or a change between one/two hands re-anchors without moving the camera. A pause button is always available.
- Turning controls off, navigating away, hiding the tab or unmounting the viewer stops all camera tracks and terminates the worker. No frames, landmarks or gesture data are uploaded, recorded, persisted or sent to analytics.

## Runtime

Google MediaPipe Tasks Vision **0.10.32**, CPU delegate in a dedicated classic worker, with at most one frame in flight and an approximately 30 FPS sampling ceiling. Video requests 640×480, no audio. Paused controls stop inference while keeping the live preview; switching tabs stops the camera completely. The Three.js model and its materials remain untouched; commands update the existing camera/OrbitControls target and obey distance/polar limits. Walkthrough gestures pause cinematic playback.

`prepare-hand-tracking.mjs` copies the pinned npm bundle and SIMD/non-SIMD WASM files into ignored public runtime assets before dev/build. Nothing from MediaPipe is imported in the initial page bundle. Runtime and model are served from the same origin; first use downloads approximately 19 MB (model plus selected WASM runtime). Tracking requires HTTPS or localhost, camera access, workers, ImageBitmap and OffscreenCanvas/WASM support. Initializing or inference failures release the camera and offer a retry by toggling the feature.

Model: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

SHA-256: `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`

Documentation: https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js

MediaPipe license is included at `/hand-tracking/LICENSE.txt`. The generated runtime files are derived from the pinned Apache-2.0 npm package.

Automated checks cover gesture anchoring, hysteresis, smoothing, tracking loss, palm pause, camera movement and limits. Browser QA uses a synthetic camera feed; real-hand tracking sensitivity still requires device testing in suitable lighting.

Gesture motion is eased across display frames (55 ms response) instead of applied only when tracking results arrive. Tracking requests run at up to 30 fps with one frame in flight, so slow devices never build a frame queue. Pause, camera stop, pointer takeover and unmount cancel queued camera movement.
