# Hand controls

Press the hand icon in either viewer to enter fullscreen and open hand controls. Closing the panel or toggling the hand button off exits fullscreen. Leaving fullscreen with Escape or the fullscreen button closes hand controls and stops the camera. On phones, choose Selfie camera, Rear camera, or a named camera from the selector. Desktop and tablet browsers show Default camera and named devices. Selfie camera is preferred by default on phones. Camera permission is requested only on that click. The mirrored preview shows detected hand points and the current gesture. Mouse and touch retain priority during pointer drags.

Safari and embedded WebKit browsers use the full-window layout instead of native fullscreen so dynamically added buttons remain interactive. Chromium retains native fullscreen. The in-app browser was checked with real button clicks: the panel opens and closes correctly in full-window mode.

- Pinch thumb and index finger on one hand, then move to rotate.
- Pinch on both hands, then spread/close them to zoom; move together to pan.
- Hold an open palm for 700 ms to pause. Hold a closed fist for 700 ms or use Resume to continue.
- Tracking loss or a change between one/two hands re-anchors without moving the camera. A pause button is always available.
- Turning controls off, navigating away, hiding the tab or unmounting the viewer stops all camera tracks and terminates the worker. No frames, landmarks or gesture data are uploaded, recorded, persisted or sent to analytics.

## Runtime

Google MediaPipe Tasks Vision **0.10.32**, CPU/GPU delegate in a dedicated classic worker, with at most one frame in flight and an approximately 30 FPS sampling ceiling. Video requests 640×480, no audio. Paused controls check for the resume fist at up to 8 fps while keeping the live preview; switching tabs stops the camera completely. The Three.js model and its materials remain untouched; commands update the existing camera/OrbitControls target and obey distance/polar limits. Walkthrough gestures pause cinematic playback.

`prepare-hand-tracking.mjs` copies the pinned npm bundle and SIMD/non-SIMD WASM files into ignored public runtime assets before dev/build. Nothing from MediaPipe is imported in the initial page bundle. Runtime and model are served from the same origin; first use downloads approximately 19 MB (model plus selected WASM runtime). Tracking requires HTTPS or localhost, camera access, workers, ImageBitmap and OffscreenCanvas/WASM support. Initializing or inference failures release the camera and offer a retry by toggling the feature.

Model: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task

SHA-256: `fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1`

Documentation: https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js

MediaPipe license is included at `/hand-tracking/LICENSE.txt`. The generated runtime files are derived from the pinned Apache-2.0 npm package.

Automated checks cover gesture anchoring, hysteresis, smoothing, tracking loss, palm pause, camera movement and limits. Browser QA uses a synthetic camera feed; real-hand tracking sensitivity still requires device testing in suitable lighting.

Gesture motion is eased across display frames (55 ms response) instead of applied only when tracking results arrive. Tracking requests run at up to 30 fps with one frame in flight, so slow devices never build a frame queue. Pause, camera stop, pointer takeover and unmount cancel queued camera movement.

## Automatic assembly gestures

The parts viewer has no gesture mode selector. A thumb/index pinch rotates; two thumb/index pinches zoom and pan. Extend both index fingers with the other fingers curled. After a 150 ms confirmation, move the fingertips apart to gradually separate the assembly, or together to reassemble it. It can start from any spacing; tracking loss re-anchors before applying motion. Open palms do not activate explosion; one open palm still pauses. Bring them together to reassemble. Explosion eases into the existing 0–100% slider; single-piece models stay assembled.

One extended index finger with the other three fingers curled shows a selection cursor. Hold it within a small area for 800 ms to select through the same visible-surface and cross-section picking rules as a mouse click. A filling cursor shows dwell progress; holding in place selects once. Movement, stale frames, lost tracking and mode changes reset the dwell. An open palm still pauses; a held closed fist resumes after 700 ms, and the panel also offers a pause/resume button. Camera movement is cancelled when gesture intent changes. The walkthrough retains its existing camera gestures.

Automated landmark tests cover pose separation, accidental transitions, tracking gaps, dwell timing and repeated-selection prevention. Physical hand comfort and recognition sensitivity still need user testing across cameras and lighting conditions.

## CPU/GPU selection

On first use for each model and camera choice in a browser session, the app compares CPU and GPU with the same temporary in-memory camera bitmap. Each trial discards three warm-up samples and collects 30 inference and round-trip samples. The full-detail 3D viewer is continuously rendered without moving its camera during each trial; display-frame intervals are sampled too. No camera images or landmarks are stored in the report or uploaded. The bitmap is released after the comparison, on errors or when controls close.

GPU is selected only with a meaningful latency or display-cadence gain, no material display-cadence regression, and no reduction in the median number of detected hands in this same-frame trial. This count is a basic consistency guard, not an accuracy benchmark. CPU wins inconclusive trials. GPU initialization failure, runtime error or timeout retries CPU. The numeric result and choice are held in sessionStorage, keyed by model and camera choice, to avoid repeating the comparison every time the panel opens.

Local in-app browser trial, 29 October 2026: CPU inference median 55.5 ms / round-trip 55.7 ms / display-frame p95 17.3 ms; GPU 64.9 ms / 65.2 ms / 16.8 ms. Both completed 30 measured samples. CPU was selected. This is a single desktop browser result; physical phones and live-gesture accuracy have not been benchmarked. The scene, model detail, textures and tracking model were unchanged.

## Gesture examples

Each instruction is a button that toggles an animated SVG demonstration in a floating card beside the controls. The card is bounded to the screen and narrows when side space is limited; the camera preview stays visible. The preview stays mounted for tracking, but gesture actions are suspended while the example is shown. Closing the example dismisses the floating card; closing hand controls still stops the camera and exits fullscreen. Demonstrations cover rotation, zoom/pan, fingertip separation, dwell selection, open-palm pause and closed-fist resume. Reduced-motion preferences show static diagrams. All six examples were opened in the local browser; 784 tests and the production build passed.
