# Ignition to motion walkthrough

Question: how does turning the key become forward motion?

Transport narrative for a generic petrol, front-engine, rear-wheel-drive car with a manual transmission. Show a fixed, metre-scale X-ray body and only the source assets relevant to each chapter. The causal path is battery → engine control → starter/flywheel → fuel/air → spark → pistons/crankshaft → running engine → clutch/transmission → prop shaft → differential/axles → tyres/road. Starting processes overlap in real cars; chapters separate them for learning.

Presentation state owns chapter, playback, elapsed chapter time, asset readiness and camera. No invented torque, RPM or physical timing readouts. Flow arrows and slowed wheel motion are qualitative illustrations, not an authored mechanical rig. Original meshes, materials and textures are retained. Source models come from different vehicles; the layout is illustrative.

Controls: play/pause/replay, previous/next, chapter selection, refocus, fullscreen/exit (including Escape). The translucent body stays visible, and the energy-path summary appears in the chapter panel. Orbit takes over and pauses playback. Hidden tabs freeze time. Reduced motion removes camera sweeps, fades and animated flow/wheels. A chapter starts its clock only after its assets are ready. Failed loading pauses at that chapter and offers retry. Only current assets are mounted; shared download/cache jobs survive leaving the page.

References:
- https://afdc.energy.gov/vehicles/how-do-gasoline-cars-work
- https://www.denso-am.eu/products/rotating-electrics
- https://www.bosch-mobility.com/en/solutions/powertrain/gasoline/gasoline-direct-injection/
- https://aftermarket.zf.com/en/aftermarket-portal/knowledge-hub/installing-clutches/

Validation: timeline and camera endpoint tests, all model references checked against real files, pause/loading/hidden clock invariants and canonical analytics path checks. Browser checks cover loaded battery close-up, automatic chapter advance, desktop/phone layouts, dark mode, fullscreen entry/exit with Escape, and chapter completion/replay. Resize callbacks guard against detached viewers. Mobile play/chapter selection scrolls the 3D stage into view so offscreen rendering suspension does not appear to freeze playback.

Upcoming preview: once a chapter's active models are ready, load only the next chapter's instances as 16%-opacity ghosts at their installed positions. The preview has separate cloned materials and cache leases; it does not gate the current chapter's playback. Identical active instances are excluded. When the next chapter uses the complete preview, transfer its groups and leases into the active view and fade from 16% to original opacity. Skips/unmounts release preview leases; stale asynchronous results cannot enter a later chapter. Preview failures do not interrupt the current chapter. Cached source colours, textures, opacity and transparency are unchanged.

Transition lines connect the nearest active model surface to the first upcoming faded component. Anchors use each displayed model’s world transform and raycast its surface, with a surface-vertex fallback for holes such as wheel centres. Lines appear only after the upcoming model is mounted and are cleared immediately on a chapter change. They illustrate chapter progression, rather than a literal hose or wire route.

Part names in the chapter panel select and outline their displayed model; model clicks select the matching panel name. Faded upcoming parts are included. Repeated instances of one catalog part (such as tyres) share one name and highlight together. Selecting a part pauses playback. A small or offscreen selection is brought into view with the existing cinematic camera easing (instant with reduced motion). Selection is cleared on chapter changes; repeated selection of the current chapter leaves it intact. Separate arrow links still open the full part page. Orbit drags, secondary buttons and multi-touch gestures do not select parts. Highlighting uses a temporary outline and preserves source finishes and preview opacity; inspection buffers are allocated on first use and released with the scene.

Following a component detail link exits fullscreen before client-side navigation. The shared fullscreen hook also restores the fallback’s scroll lock, focus handling and inert siblings before the destination mounts. Part-name selection buttons keep fullscreen open; hash links stay within the current view, and modified/new-tab links retain browser behaviour. Validation covers desktop native fullscreen and a 390px mobile viewport with the Fullscreen API unavailable.
