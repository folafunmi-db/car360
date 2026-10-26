# Languages

Car360 supports English (`en`), Spanish (`es`), French (`fr`), German (`de`) and Portuguese (`pt`). The navbar picker uses native language names. The first visit uses the browser language when supported; an explicit choice overrides it and is saved under `car360-language`. Regional browser codes such as `es-MX`, `fr-CA` and `pt-BR` resolve to the base language. English is the fallback.

`LanguageProvider` lives in the root layout. Switching languages updates text without navigation or a keyed remount, so it preserves the selected part, camera, shared downloads and walkthrough chapter. The document `lang` follows the selection. Cross-tab storage events keep the preference in sync. Storage failure leaves the picker usable for the current visit.

## Translation coverage

- Navigation, main viewer controls, library filters, settings, glossary controls and common loading states.
- All 122 catalog part names and their overview explanations.
- All 12 walkthrough chapters, their full narrative, energy labels, chapter list and transcript.
- All glossary term names and definitions; inline translated terms still open their original glossary entry.
- Core lesson headings and selected lesson explanations.

Some extended component research, system narratives, symptom descriptions, glossary examples, help/about prose and source references still use the original English fallback. Manufacturer names, URLs, identifiers and material identifiers are retained. This is interface localization, not a separate set of indexed locale routes: metadata, structured data, canonical URLs and technical source links remain stable.

## Maintaining translations

Dictionaries are under `lib/locales/`, keyed by original English text. Each entry contains `es`, `fr`, `de` and `pt`. Keep an explanation faithful to the original, including uncertainty and distinctions between typical construction and the actual model. Do not substitute a translated part name for a model ID or use translated labels as analytics identifiers.

Use `useI18n().t` for client attributes and `Text` for text rendered in server or client components. `GlossaryText` translates the whole explanation before matching glossary terms. Unknown text falls back to English rather than disappearing. No translation network request is needed.

Part search indexes all translated names alongside English, common aliases and existing regional workshop names. Brazilian alternatives such as `virabrequim`, `câmbio`, `embreagem` and `freio` are also supported. Accent-insensitive matching and German `ß`/`ss` normalization apply. Glossary search matches titles only, in English or the chosen language.

Validation: `tests/language.test.mjs` covers language resolution, dictionary completeness, all catalog names/overview descriptions, full walkthrough coverage, multilingual part search, glossary title search and translated inline definitions. Browser checks cover the picker, route persistence and mobile layout.
