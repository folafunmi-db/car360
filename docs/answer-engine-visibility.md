# Answer-engine visibility

Part pages are statically generated and provide a short function answer in the introduction, plus a server-rendered reference section for function, connections, names and typical components. The component list distinguishes general construction from pieces actually visible in a particular model. Manufacturer references are linked beside the answers.

`lib/answer-content.mjs` derives the visible reference text and structured answer elements from the same catalog and component references. `LearningResource.about` identifies the named part as a `DefinedTerm`, including the same alternate names shown on the page. `hasPart` references visible answer sections by stable fragment URL. `citation` uses the reference links displayed on that page. No invented authors, qualifications, ratings, publication dates or fitment claims are added.

The About & references page explains the site's sources and illustrative models. It is linked from the garage footer and included in the sitemap. Canonical part URLs remain unchanged; the directory retains crawlable links to every part. Robots already permits crawling and existing metadata permits indexing and snippets.

All text renders without downloading a 3D model or waiting for interaction. The reference section is a Server Component passed through a slot in the client workbench. It adds HTML content, not a new client fetch or an answer-generation API. Pages remain static.

Guidance:

- [Google AI features and your website](https://developers.google.com/search/docs/appearance/ai-features): normal SEO fundamentals, accessible text and structured data matching visible content; no special AI file or schema required.
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/bing-webmaster-guidelines-30fba23a): discoverability, clear content and truthful structured data support search and grounding eligibility.
- [Bing AI Performance](https://www.bing.com/webmasters/help/ai-performance-9f8e7d6c): citation measurement requires the verified site's Webmaster Tools account. Citation counts are not the same as traffic.

No crawler submissions or webmaster account verification were performed. These changes do not guarantee indexing or citations. After deployment, check canonical URLs and indexing in Google Search Console and Bing Webmaster Tools; use Bing AI Performance for observed citation activity. Do not fabricate fresh last-modified timestamps on every build.

Validation: tests cover reference/schema text parity, source URLs, aliases and omission of unavailable answers. The production HTML was checked across all 122 part pages for visible answers, matching structured data, resolvable answer anchors and correct canonical URLs, plus the About page and sitemap.
