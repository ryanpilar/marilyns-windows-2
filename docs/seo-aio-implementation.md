# Search and AI discovery release notes

> **Historical build.** The editorial changes, new recommendations, gallery presentation changes and additional analytics described below have since been reverted. The original Services accordion and warranty wording are restored. Maxx-Zip remains in the sitemap without an internal link. The measurements and release instructions below describe the earlier build.

**Marilyn’s Windows & Interiors · 29 December 2026 · Local production build**

The [original audit](seo-aio-audit.md), [page inventory](seo-aio-pages.csv) and [lab runs](seo-aio-lab.csv) describe the site before these changes. This report covers the workspace build. Publishing and account-level verification remain open.

## What changed

| Area | Implementation | Check |
| --- | --- | --- |
| First response | The [content preparation script](../scripts/prepare.js) paginates published Contentful entries, validates required fields and slugs, and prepares responsive images. The [renderer](../scripts/render.js) produces HTML from the same data as the React client. | All 41 public responses contain the relevant content, a main landmark, one H1, a unique title and description, canonical, social preview and linked JSON-LD. No runtime Contentful delivery call is required. |
| Page discovery | The [route list](../src/components/Components.jsx) drives the rendered pages, aliases, clean URL rewrites and sitemap. Home and Services link to Maxx-Zip. Projects and guides link to relevant examples, services and contact. | All 41 pages are reachable from home within two links. The 24 installations and 10 guides all have direct links on their indexes. |
| Missing pages | The blanket SPA rewrite is gone. Known paths get explicit rewrites. The [edge function](../netlify/edge-functions/normalize-trailing-slash.js) normalizes case, trailing slashes and HTML aliases for known pages. Unknown paths fall through to the host’s 404 response. | The two legal pages have self-canonicals and noindex. The 404 page has noindex, recovery links and no canonical or business graph. All three are outside the sitemap. |
| Business and editorial information | The shared [business record](../src/content/business.js) supplies contact and location facts. Article bylines, dates, images and author identity match page markup. The workroom and supplier roles, appointment request, lead-time conditions, care and warranty questions are explicit. | All 10 current articles credit Marilyn in Contentful. The site connects the byline to the About page. No hours, prices, ratings or unconditional warranty were added. |
| Answers and evidence | Services includes seven questions and links to installations. Maxx-Zip includes the 16-foot opening example, mounting conditions, control limits and a manufacturer source. Both FAQ sections open without JavaScript. | The [reference generator](../scripts/references.js) takes answers and specifications directly from visible HTML. The build checks question text, product tables, swatches, sizing notes, project descriptions and links. |
| Discovery files | The build writes `sitemap.xml`, its identical gzip version, `llms.txt` and `llms-full.txt`. The crawler policy remains open. Robots advertises one XML sitemap. | The two text files remain outside the page sitemap. They are supplementary references. See the [provider guidance](seo-aio-sources.md) for eligibility and crawler controls. |
| Performance | Rendered content reserves space before hydration. Project selection is deterministic. Responsive image hints match the hero candidates. Hashed assets have long-lived cache rules. | A 390 px screen at device scale 2 selected the 800 px Maxx-Zip image at 58,896 bytes. The original was 745,396 bytes. Hosted headers need a deployment check. |
| Measurement | The [analytics module](../src/utils/analytics.js) records phone and email clicks, successful form submissions and browser performance metrics. Automatic history measurement stays with GA4. Preview builds suppress analytics and request noindex. | Intercepted form failure generated zero leads. Intercepted success generated one `generate_lead` event with the method only. No email or production event was sent during tests. |

## Local verification

- `npm run build` with CI enabled runs [HTML and reference checks](../scripts/check-seo.js) before a successful exit. Five [metadata tests](../src/components/Segments/SEO.test.jsx) cover business data, services, images, article authors and missing URLs.
- A local server exercised the generated rewrites, the edge normalization function and the 404 fallback. The [delivery check](../scripts/check-delivery.js) inspected the public and legal pages, aliases with query strings, missing paths, a nonexistent JavaScript file, robots, both reference files and the sitemap.
- Chromium loaded 55 mobile cases at 390 px, including the three missing page types and nine direct fragment loads. Each fragment landed in view. At 320 px all 43 public and legal routes had visible H1s, no horizontal overflow and matching titles, descriptions, canonicals, graphs, article text and main link destinations with JavaScript on and off. Selected templates also passed at 1440 px. Back and forward navigation retained the right canonical and graph on service, project and guide routes.
- A separate copy changed one project description and removed a linked project and guide from its published snapshot. That preview generated 39 public pages. The changed text appeared in both outputs, and the removed URLs disappeared from pages, discovery files and generated rewrites. This exercised the build without editing Contentful or triggering a deployment.

## Mobile measurements

The live numbers are medians from the original three runs. The local figures are one cold run per template during implementation, using Chromium 156, a 390 × 844 viewport, device scale 2, 4× CPU slowdown, 4 Mbps download, 100 ms configured latency, gzip for local text assets and a 12-second observation window. Analytics and selected third-party embeds were blocked. The local server has lower document latency than Netlify. Compare production again under the original conditions before estimating real speed gains.

| Template | Baseline LCP | Local LCP | Baseline CLS | Local CLS | Local transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 2.60 s | 2.63 s | 0.000 | 0.000 | 567 KiB |
| Services | 2.90 s | 1.36 s | 0.335 | 0.000 | 346 KiB |
| Maxx-Zip | 4.02 s | 1.38 s | 0.000 | 0.000 | 421 KiB |
| Gallery | 2.66 s | 1.82 s | 0.334 | 0.000 | 809 KiB |
| Dual Banded Shades | 3.02 s | 1.84 s | 0.764 | 0.000 | 564 KiB |
| Elegant Dining Room | 2.82 s | 1.29 s | 0.282 | 0.000 | 420 KiB |

Home was the slowest local sample and transferred 45 KiB more than the live baseline. Recheck the main bundle, carousel and hero waterfall on the CDN. Field LCP, CLS and INP are still unknown.

## Release and account checks

1. **Connect the CMS publishing workflow.** In Netlify create or confirm a build hook for the production branch. In Contentful target the hook on publication, unpublication and deletion of the relevant entries and assets, including slug changes. Keep the hook URL private. Test the workflow on a preview. A failed content fetch should fail the build and leave the previous deployment intact.
2. **Verify the deploy preview.** Build the same snapshot locally and run `npm run check-delivery -- https://your-preview-host` with its actual origin. The command checks host-level cache and robots headers remotely. Confirm mobile navigation, forms, query and slash redirects, native 404 status, preview noindex, and a sample article and breadcrumbs in external validators.
3. **Confirm the business record.** Review service coverage, lead-time estimates, visit policy, warranty terms, profile name and address with Marilyn. Compare the public business listings and supplier references in the [audit](seo-aio-audit.md). Hold off on changing legacy `/pages/*` and `/blogs/*` redirects until the historical landing URLs and backlinks are known.
4. **Verify production.** Run `npm run check-delivery -- https://www.marilynswindows.com` after release. Check the HTTPS, apex and Netlify aliases. Submit the sitemap in Search Console and Bing Webmaster Tools. Inspect a service, project and article URL and confirm the selected canonical. Check bot response logs for blocks or challenges.
5. **Measure customer outcomes.** Confirm that GA4 enhanced measurement records a single page view per navigation. In DebugView distinguish `phone_click`, `email_click` and `generate_lead`. Check `web_vital` with metric name, value and rating. Compare matched 28-day windows for non-brand clicks, cited pages, referrals and booked consultations. Repeat the [eight answer checks](seo-aio-content.md#a-repeatable-answer-check) after recrawl and log the exact source and any incorrect claims.
