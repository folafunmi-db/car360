# Car360 product analytics

## Configuration and scope

The official `posthog-js` slim SDK is loaded asynchronously after the page load/idle boundary. Early events queue in memory (maximum 150), retaining their original timestamps. Set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` and `NEXT_PUBLIC_POSTHOG_HOST`; `.env.example` contains the names. The project uses US ingestion at `https://us.i.posthog.com`.

Events are enabled only for a production build on `car360.folafunmi.com`. Localhost, development builds and preview domains do not emit production usage. The supplied project settings have also been configured on Vercel's production environment; they apply to the next deployment.

Settings has a **Usage analytics** opt-out. Do Not Track and Global Privacy Control disable tracking. Opting out discards queued events and disables SDK capture/persistence. Resetting accessibility settings does not re-enable analytics.

The integration disables automatic click capture, automatic page/exit capture, recordings, heatmaps, surveys, external extensions and feature-flag requests. Explicit page events use canonical paths without query strings or fragments. Referrers become broad channels only. The send boundary has an event/property allowlist; arbitrary properties, input strings, person profiles and shared-view URLs are removed. There are no account IDs or `identify` calls. Random browser/session IDs support funnels and return visits; these are pseudonymous identifiers, not a guarantee of legal anonymity. GeoIP processing is disabled on events. Network requests still go to the configured analytics provider.

## Event reference

Common fields: `model_id` where applicable, `page_type`, `page_path`, `entry_channel`, `device_class`, `returning_visitor`, `schema_version`. Page types are home, catalog and part. Channels are direct, organic_search, social, referral and internal. Returning visitor is a browser-local flag across new tab sessions, not an authenticated person count.

| Events | Useful properties / meaning |
| --- | --- |
| `$pageview` | Explicit page navigation, canonical path only |
| `part_viewed`, `part_exited` | Model/category/source; exit has visible `duration_ms` and workbench `interactions`. Hidden tab time is excluded. |
| `part_navigation` | Previous/new model and library, related_part, system, symptom or saved_model source |
| `part_search` | Debounced 650 ms; `search_id`, result counts, category, query-length bucket, known alias classification and top model |
| `search_result_selected` | Same `search_id`, chosen model, rank and time from the settled search attempt |
| `system_filtered` | Chosen system |
| `component_selected` | Stable component/group ID, piece/group type and model/list source |
| `viewer_action` | Isolate, focus, fade, cutaway, explosion, reset, frame, car context and full screen. Slider changes emit on commit rather than every frame. |
| `learning_tab_viewed`, `lesson_step_viewed` | Selected panel or lesson step |
| `breakdown_available` | `step_count` and `eligible` (two or more identified groups) |
| `breakdown_started`, `breakdown_step_viewed` | `guide_id`, model, step index/count and component ID |
| `breakdown_completed` | Explicit Finish button only; `visited_count`, `all_steps_seen`, visible elapsed time |
| `breakdown_exited` | Early close, reset, part/component change or page exit; last step and visited count |
| `glossary_opened`, `glossary_term_viewed` | Toolbar/inline source; canonical terms only. Tooltip exposures require 350 ms. |
| `glossary_search` | Only user-edited searches, not prefilled inline term opens; length bucket, count and a canonical term if exactly one matches |
| `model_load_started`, `model_loaded` | `load_id`; loaded event fires after the first rendered model frame. `duration_ms` measures viewer initialization to that frame; `selection_to_frame_ms` includes inventory loading. |
| `model_load_failed`, `model_retry`, `model_load_cancelled` | Error category/attempt/duration, without raw exception text. Cancelled initialization is separate from failures. |
| `texture_fallback` | KTX2 failure followed by an original-texture retry |
| `inventory_load_failed` | Failure before the 3D viewer can start |
| `symptom_part_selected`, `share_created` | Related component navigation or sharing, without capturing the resulting URL |

`model_view_left_while_loading` records leaving an unfinished model view while its download continues. It is not a cancelled transfer.

`model_loaded.cache_status` is hit (already decoded), pending (shared in-flight load), or miss. `texture_mode` is the actual cached model's ktx2/webp mode, including fallback.

Searches do **not** send entered text or hashes of it. A recognized alias is looked up from the public catalog dictionary; unknown searches send only counts and a length bucket. `result_count = 0` with `catalog_result_count > 0` means the category filter excluded matches. Both counts at zero indicate no catalog match. The actual unknown word cannot be recovered from this data.

## Initial PostHog dashboard

The project token supports event ingestion, not authenticated creation of dashboards or insights. The following definitions are ready to configure in the project's Product Analytics dashboard; no dashboard has been created through the public token.

1. **Search success:** funnel `part_search` → `search_result_selected`, holding `search_id` constant; break down by alias type or category.
2. **Unmatched searches:** trends for `part_search` filtered to `result_count = 0` and `catalog_result_count = 0`, broken down by category. A separate chart shows filtered-out matches.
3. **Popular parts:** unique visitors or total `part_viewed`, broken down by model ID and entry source.
4. **Model readiness:** median and 95th percentile of `model_loaded.selection_to_frame_ms`, broken down by model, device class or cache status. Compare hit and miss separately.
5. **Loading reliability:** funnel `model_load_started` → `model_loaded`, holding `load_id` constant. Show `model_load_failed`, `inventory_load_failed` and cancellations separately; missing exits are not automatically failures.
6. **Guided learning:** funnel `breakdown_started` → `breakdown_completed` with `all_steps_seen = true`, holding `guide_id` constant. Breakdown availability is the eligibility denominator; an early X close is never completion.
7. **Exploration tools:** `viewer_action` broken down by action, plus `component_selected` by source and model.
8. **Glossary needs:** canonical `glossary_term_viewed` counts and zero-result `glossary_search` counts.
9. **Returning use:** `part_viewed` split by returning_visitor, and PostHog retention using pseudonymous browser IDs.

Useful journey paths:

- Search → result selected → part viewed → model loaded → component selected.
- Part viewed → explosion/isolate/fade → breakdown started → step views → Finish or exit.
- Organic-search pageview → part exploration → related/system navigation.
- Failed search/load → reformulated search, retry, another part or exit.

Use session-level paths or a short conversion window for the broad journeys. Use the attempt IDs above for strict search, model-load and guide funnels. Visits/step completion measure engagement, not comprehension. Browser closes can lose exit events, particularly if the SDK has not loaded yet.

## Verification

`tests/analytics.test.mjs` covers local/preview exclusion, opt-out/privacy gating, outbound property redaction, alias summaries, completion vs abandonment, visible reading time and safe attribution. Existing model/cache tests remain in place.

One explicit `car360_integration_check` event with `environment = test` verifies the US ingestion endpoint accepts the project token. This event is outside the app event schema and should not be included in usage dashboards. Ingestion acceptance is not a read-back confirmation of dashboard processing.
