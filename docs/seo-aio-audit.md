# Technical SEO and AI search audit

> This records the production baseline and planned work on 29 December 2026. See the [implementation and release checks](seo-aio-implementation.md) for the subsequent local changes.

**Marilyn’s Windows & Interiors** · [Production site](https://www.marilynswindows.com/) · 29 December 2026 · Milton, Ontario

**The highest-return change is to deliver a complete page at each URL.** The site already has distinct titles, descriptions, business information, project photos and expert answers. All 41 sitemap URLs initially deliver an empty React root. Forty deliver byte-for-byte identical HTML. Someone who can only read the response gets no page links and no information about which window treatment the page describes.

**The quickest win is to link to [Maxx-Zip](https://www.marilynswindows.com/maxx-zip-exterior-roller-shades) from [Services](https://www.marilynswindows.com/services).** It is the only sitemap page unreachable from home even after rendering. It has some of the site’s most useful comparison material, including manufacturer-backed dimensions and an explanation of screen openness.

[41-page inventory and individual actions](seo-aio-pages.csv) · [18 mobile lab measurements](seo-aio-lab.csv) · [AI content plan and sample answers](seo-aio-content.md) · [Provider guidance and measurement](seo-aio-sources.md)

## Recommended order

Priority reflects reach, business relevance and observed failure. Effort is relative. The file changes in this audit are documentation only.

| When | Work | Effort | How to verify |
| --- | --- | --- | --- |
| First patch | Link Maxx-Zip, fix its slash variant and section links, and remove the supplier dependency from the Services copy | Small to medium | Home reaches all 41 URLs in two links or fewer. Shared links land on the intended section. Services retains its H1 and FAQs if suppliers fail. |
| First engineering milestone | Render the published routes at build time. Resolve status codes and route metadata from the same list | Large | All 41 return distinct, useful HTML without JS. Unknown pages, missing slugs and missing assets return 404. |
| In that release | Stabilize space for content, resize the Maxx-Zip hero and verify production asset caching | Medium | Repeat the six mobile scenarios and compare the same metrics and response headers. |
| First editorial release | Confirm business facts, clarify the consultation and link specific projects to services and guides | Medium | Each answer can be traced to a visible page, example or supplier document. |
| After these checks | Generate the two optional AI reference files and test them against the public pages | Small to medium | Both serve real text with current links, matching numbers and conditions. |
| Start now and repeat after release | Record search, AI citation and enquiry baselines in the owner accounts | Small | Compare equivalent periods, segment by landing page and distinguish mentions, visits and qualified enquiries. |

## What the live crawl found

| Check | Initial HTTP response | After rendering in mobile Chromium |
| --- | --- | --- |
| Page retrieval | 41 direct 200s. No restrictive `X-Robots-Tag` | 41 pages with `index, follow` and one H1 each |
| Titles and descriptions | 1 shared title, 0 descriptions | 41 unique titles and 41 unique descriptions |
| Canonical identity | 0 canonical links | 41 single self-canonicals, each matching its sitemap URL and `og:url` |
| Internal navigation | 0 anchors on all pages | 40 of 41 reachable from home including home. No unrecognized internal page destinations after normalizing redirects and including legal pages. |
| Structured data | 0 JSON-LD graphs | 41 LocalBusiness and WebSite pairs, 40 breadcrumb lists, 10 BlogPosting nodes |
| Social previews | No page-specific Open Graph metadata | 39 pages with matching Open Graph and Twitter image URLs. Only five include Open Graph image alt text. |

The deployed [compressed sitemap](https://www.marilynswindows.com/sitemap.xml.gz) exactly matched the local XML after decompression. The seven static destinations, all 10 published articles and all 24 published room slugs were accounted for. The rendered blog and gallery indexes link to their complete collections. The other two known pages, privacy and terms, request `noindex, follow` after rendering and correctly stay out of the sitemap.

### 1. Delivery and reliability

[Public HTML](../public/index.html) contains the shared title, a JavaScript notice and an empty root. [The entry point](../src/index.js) mounts React. [Routing](../src/components/Components.jsx) uses a null Suspense fallback and [Helmet](../src/components/Segments/SEO.jsx) adds metadata later. The homepage’s [edge function](../netlify/edge-functions/normalize-trailing-slash.js) injects a responsive hero preload, accounting for its different response. The non-home HTML was 1,283 bytes per URL.

[Google can execute JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics). The issue is reliance on a working render and additional requests. A separate web text extraction returned the biography for home, Services and Contact. Search snippets for home and Services and our direct browser loads did distinguish them. The mismatch could reflect a cached or deduplicated extraction. It does **not** establish that Google chose the wrong canonical, or that every assistant fails. Inspect both the indexed copy and live HTML in Search Console.

**Failure reproduced.** Thirty-nine of 41 pages requested Contentful in normal loads. Aborting just the `affiliates` request left [Services](../src/components/Pages/Services.jsx#L112) with 27 visible words including navigation, no H1 and no FAQ. Blocking just `servicesFull` produced the same result. Both calls gate locally authored text. With the CMS blocked, a real article lost its heading and body, a real room stayed in a loading state, and collection links disappeared on the index pages. Home and About retained their central copy. Contact and Maxx-Zip did not need CMS calls. This was a controlled failure test, not an observed production outage.

**Recommended implementation**

1. Extend the current [build process](../package.json) and [hero generation precedent](../generate-hero-slides.js). Fetch published data once, page through results and validate required fields, slugs and counts against the CMS total. Create one manifest for pages, static paths, redirects, sitemap, metadata and optional text references. Keep the current public URLs. No platform migration is necessary to start.
2. Render each route to HTML from that snapshot with route-aware head tags and ordinary links. Serve the same output to visitors and crawlers. Hydrate from the same data, then enhance galleries, forms and accordions. Make [related articles](../src/components/Segments/RelatedBlog.jsx) and [room selections](../src/components/Segments/LatestProjects2.jsx) deterministic on first render so the server and client agree. Keep the commercial copy independent of optional images and suppliers.
3. Rebuild on publish, unpublish and slug changes. Confirm the CMS webhook in deployment settings. Fail an incomplete build and retain the last good deployment. A temporary CMS error must not be treated as proof a URL was deleted. Test changing one published room and withdrawing one in a preview environment.
4. Keep the existing [SEO tests](../src/components/Segments/SEO.test.jsx). Add tests that parse **built HTML before JS** and compare it with the hydrated route. Check direct loads, navigation between two articles or rooms, and back/forward navigation for stale content, duplicated metadata and wrong slugs.

### 2. Status codes, redirects and discovery

The [catch-all rewrite](../public/_redirects) returns the application for everything. [Netlify supports real 404s](https://docs.netlify.com/manage/routing/redirects/redirect-options/). Preserve direct access to every known deep link before removing the catch-all. Generate the static files or explicit rewrites first, test Netlify’s actual clean-URL behavior, then serve a helpful error page with HTTP 404 for everything else.

| Live request | Observed result | Resolution |
| --- | --- | --- |
| `/mw-audit-missing-1229` | 200, then [NotFound](../src/components/Pages/NotFound.js) adds noindex, self-canonical and an H2 | Serve 404 with an H1 and recovery links. Omit canonical and business graph on errors. |
| Same test slug under `/blog/post/` and `/gallery/room/` | 200, indexable, self-canonical, no H1. The article showed unrelated recommendations. The room was empty. | [BlogPost](../src/components/Pages/BlogPost.jsx#L47) and [GallerySingle](../src/components/Pages/GallerySingle.jsx#L26) accept an empty result. Distinguish missing, loading and failed requests. Return 404 for a confirmed missing slug and handle client navigation identically. |
| `/static/js/mw-audit-missing.js`, `/llms.txt`, `/llms-full.txt` | 200 HTML | Missing files must not masquerade as documents or scripts. Test response type and body in addition to status. |
| `/Services`, `/index.html` | Uppercase Services rendered with uppercase self-canonical. Index rendered the error component with 200. | Permanently redirect known aliases to `/services` and `/`. Resolve from the route manifest, preserving queries. |
| `/maxx-zip-exterior-roller-shades/` | 200. The edge function’s slash list omits this route. | 301 to the existing no-slash version. Test for loops after static rendering. |
| `/services/`, article and room slash samples | 301 to the correct canonical. The five [submenu links](../src/components/Common/Navigation.jsx#L20) use `/services/#…` on all 41 pages. | Change the 205 repeated hrefs to `/services#…`. Targets exist. This avoids a redirect on direct requests, even when the router can intercept a click. |
| Apex, HTTP and Netlify subdomain | HTTPS apex and Netlify alias go to www. HTTP apex took two redirects. Query strings survived the tested redirects and the tracking query canonicalized cleanly. | Retain HTTPS www. Shorten the extra hop where host settings allow. |
| Legacy URLs | The misspelled dining-room path 301s correctly. `/pages/drapery` and `/blogs/test` redirect to broad indexes. | Review the old URLs with real impressions or backlinks. Map equivalents individually. Retire unmatched paths with 404 or 410. |

**Link repair.** Place a descriptive link such as “Maxx-Zip exterior roller shades for patios and pergolas” next to the blinds section in [Service2](../src/components/Segments/Service2.jsx#L300), add a second entry on the [homepage](../src/components/Segments/Services.jsx) and a relevant next step in the [outdoor fabrics guide](https://www.marilynswindows.com/blog/post/outdoor-spaces-with-sunbrella-fabrics). The existing breadcrumb points back to Services. It cannot provide the missing link in the other direction. Follow [Google’s crawlable link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) and [canonical guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls).

**Sitemap hygiene.** [Robots](../public/robots.txt) advertises both files, while XML 301s to gzip. Gzip is valid. Prefer one advertised destination, for example direct 200 XML with optional gzip alongside. The [generator](../generate-sitemap.js#L65) issues one request per collection. Both live responses reported a 100-item limit. Paginate before the lists grow. Use trustworthy significant modification dates when available and optional image entries for the 24 projects. [Google ignores priority and change frequency](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) and [supports image URLs on CDNs](https://developers.google.com/search/docs/appearance/google-images).

**Links to evidence currently miss their target.** On nine fresh 390 px loads, the browser ended at scroll position zero even though each target existed. Tested Services with `#faq` (with and without a slash), `#blinds`, `#designProcess`, `#selectServices`, `#locations` and Maxx-Zip with `#faq`, `#specifications`, `#how-it-works`. The sizing table section started about 7,090 px below the viewport top. [The global scroll effect](../src/components/Segments/ScrollToTopOnRoute.jsx#L8) resets on route changes, [Services](../src/components/Pages/Services.jsx#L70) forces another reset on load and sections arrive asynchronously. Skip top resets when a hash exists, render the destination immediately and scroll once it exists. Account for the sticky header. Check cold links, in-page links, router transitions and history separately before using deep links in the reference files.

### 3. Mobile performance and readability

Three cold page loads per URL, reported as medians. LCP measures when the largest visible content appeared. CLS measures unexpected layout movement. Smaller is better in both columns. [All measurements](seo-aio-lab.csv) include timing and the actual LCP image for each run.

| Page | First byte | First content | LCP | CLS | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 273 ms | 2.60 s | 2.60 s | 0.000 | 522 KiB |
| Services | 191 ms | 1.67 s | 2.90 s | 0.335 | 399 KiB |
| Maxx-Zip | 185 ms | 2.56 s | 4.02 s | 0.000 | 1,278 KiB |
| Gallery | 202 ms | 1.49 s | 2.66 s | 0.334 | 869 KiB |
| Dual Banded Shades article | 193 ms | 1.70 s | 3.02 s | 0.764 | 909 KiB |
| Elegant Dining Room | 207 ms | 1.54 s | 2.82 s | 0.282 | 545 KiB |

- **Reduce the biggest shifts first.** Chromium reported movement of the footer and recommendations as primary content arrived, especially on [BlogPost](../src/components/Pages/BlogPost.jsx#L188). The article came in separately from its banner and related posts. Reserve banner, carousel, text and grid space and deliver the primary content first. All 548 rendered image instances already had width, height and an alt attribute. Dimensions cannot reserve space for elements that do not exist yet. [Layout guidance](https://web.dev/articles/optimize-cls)
- **Make the Maxx-Zip hero smaller and discoverable sooner.** The [2160 × 1440 image](../src/components/Pages/MaxxZip.jsx#L256) transferred about 746 kB on a 390 px screen and began loading a median 1.79 s after navigation. Generate responsive sources, serve the matching image from the page HTML, and preserve high priority for the hero. The second patio image added about 275 kB. Resize it too. The homepage preload already starts its lead image early. Avoid preloading every slide. [LCP guidance](https://web.dev/articles/optimize-lcp)
- **Reduce competing image downloads.** None of the 34 detail pages used native image lazy loading. Use responsive Cloudinary sizes for [room photos](../src/components/Pages/GallerySingle.jsx#L119), banners and [article cards](../src/components/Segments/BlogCard2.jsx#L33). Defer below-fold related photos while keeping the visible lead image eager and retaining real image URLs in HTML.
- **Fix caching on the deployed site.** GETs of the fingerprinted JS, CSS, Maxx-Zip hero, Hatton font and legacy CSS all returned `public,max-age=0,must-revalidate`. [The header file](../public/_headers) intends one-year immutable caching for hashed assets, with an overlapping catch-all at the end. Check rule precedence and deployment configuration. Scope HTML revalidation so it cannot override hashed assets. Retest actual GET headers after deployment. [Netlify header behavior](https://docs.netlify.com/manage/routing/headers/)
- **Allow banner type to shrink.** The 41 sitemap pages fit at 390 px. At 320 px the About and Gallery documents extended to 357 px and Services to 329 px. Terms extended to 447 px. The overflow matched the [50 px banner text and letter spacing](../src/index.css#L30). Scale type and tracking with available width, allow wrapping and verify at 320, 360 and 390 px. Nine representative routes fit at 1440 px.

Use [field Core Web Vitals](https://web.dev/articles/vitals) at the 75th percentile by device for the real pass criteria. Aim for LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms. These lab observations diagnose page loads only. They do not measure visitor INP or establish a field failure.

### 4. Business identity, page meaning and search previews

**Preserve the existing facts.** The [shared SEO component](../src/components/Segments/SEO.jsx) gives the business and website stable IDs, Canadian language metadata, business photos and two social profiles. The phone, email and address agree with [Contact](https://www.marilynswindows.com/contact). The logo is branded. All 40 breadcrumb trails ended at the right URL. These are working features worth protecting through the rendering change.

**Resolve ambiguity before expanding the answers.**

- A [Yellow Pages result](https://www.yellowpages.ca/bus/Ontario/Milton/Marilyn-s-Custom-Design-Drapery-Treatments/2395140.html) returned the same phone and address under “Marilyn’s Custom Design Drapery & Treatments.” Verify whether it is a former name and correct stale listings. Check Google Business Profile and Bing Places against the current public name. Do not import directory hours or assume the workroom accepts walk-ins. See [business profile guidance](seo-aio-sources.md#give-customers-evidence-they-can-check).
- The [homepage](../src/components/Pages/Home2.jsx#L41) and [Services overview](../src/components/Segments/Service2.jsx) can read as if all blinds and shades are made in-house. Separate drapery sewn in Milton from supplier-made treatments selected, measured and installed by the team. Clarify which warranties apply. Reconcile the homepage’s 35+ years serving the area with the biography’s 30+ years of sewing experience. They may refer to different milestones.
- Use “Halton and surrounding areas” for the list that includes Mississauga. [Halton’s municipalities](https://www.halton.ca/The-Region/About-Halton-Region) are Burlington, Halton Hills, Milton and Oakville. Distinguish the regular service area from past projects across the GTA. Explicitly state whether designer, commercial and residential enquiries are all welcome.
- Keep one visible and verified record of the business facts. Add a page node linked to `#website`, its breadcrumb and the relevant entity. Use AboutPage, ContactPage and CollectionPage where applicable. A [Service](https://schema.org/Service) can link installation to `#business` as provider. Make Maxxmar’s role clear. These are optional semantic improvements. [Markup must match the page](https://developers.google.com/search/docs/appearance/structured-data/sd-policies). Do not invent offers, review scores or prices to qualify for [product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet).
- Put one main landmark on the 37 pages without one. Use an article element and visible byline on guides. Keep the organization as author unless a specific author is confirmed. If Marilyn wrote a piece, show the byline and link to her biography in the page and [author markup](https://developers.google.com/search/docs/appearance/structured-data/article). Fix the H1 to H3 jumps at Services quick links and in the home office guide. Add captions to the two scoped Maxx-Zip tables. Use a persistent title link on gallery cards outside the [initially inert overlay](../src/components/Pages/Gallery22.jsx#L305).
- Add a share image to [Blog](../src/components/Pages/Blog.jsx) and [Gallery](../src/components/Pages/Gallery22.jsx), plus meaningful image alt metadata to the 34 detail pages. The 39 existing preview images, three business images and logo all returned image types on HEAD. Decorative banners can keep empty alt text. Correct the “eloquent dinning room” image text and “dinning” in the dining-room description. The URL redirect alone did not fix the wording.
- Of 18 unique external web destinations, 17 returned 200 after redirects. Alta returned a 429 challenge to automated requests. Recheck in a normal browser before declaring a broken link. Alendel redirected to [its new domain](https://www.alendel.com/). Signature Textiles returned 200 over HTTP, but two HTTPS clients failed to connect. Confirm the supplier’s current secure URL before changing that link.

### 5. AI search and content priorities

The site’s [robots rules](https://www.marilynswindows.com/robots.txt) already allow public crawling. No extra search bot allow-list is needed. That does not guarantee a verified crawler gets through the hosting layer. Review server logs and owner settings using the [provider matrix](seo-aio-sources.md#check-discovery-and-training-separately). Decide model training preferences independently. No changes to them are implied by this audit.

[Google’s current AI guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) emphasizes search eligibility and useful original content. There is no mandatory AI schema, passage length or Markdown file. Keep real FAQs because they answer buying questions. [FAQ rich results were retired](https://developers.google.com/search/updates). Apply Shift’s editorial organization and Newby’s build-time accuracy checks as described in the [reference plan](seo-aio-content.md). Start by making these answers easy to read and cite on their canonical HTML pages.

| Customer decision | Where to answer | Specific change |
| --- | --- | --- |
| Who can sew, measure and install drapes in Milton? | Home, About, Services | State the workroom role and location in the opening copy. Give the next step for homeowners and a separate explanation of designer collaboration if currently offered. |
| Which patio shades work for my opening? | Maxx-Zip | Add a locally relevant service sentence and a concrete worked example. For a 16 ft opening, only motorized reaches the required width among the three listed options. Fabric and mount still constrain it. Retain the [manufacturer evidence](https://maxxmar.com/wp-content/uploads/2026/01/Outdoor-Shade-Specs.pdf) and joint condition alongside that answer. |
| Can I preserve a curved window frame or transom? | [Reading Room](https://www.marilynswindows.com/gallery/room/reading-room), [Executive Home Office](https://www.marilynswindows.com/gallery/room/executive-home-office) | Replace generic titles with descriptions of the work, for example “Floral drapes below an arched window”. Show why the mounting height mattered and cross-link both examples from custom drapery. |
| What controls light in a bedroom with a sloped ceiling? | [Blackout Roller Blinds](https://www.marilynswindows.com/gallery/room/blackout-roller-blinds) and the roller guide | Explain which layer provides blackout and which frames the headboard. Link back to the relevant service and consultation. |
| How long will it take and what does the quote cover? | Services and Contact | Surface the current conditional drapery and blinds estimates, verify them, and explain the steps from measurement to approval. Confirm fees and inclusions before publishing. |

**Projects.** The 24 primary descriptions range from 8 to 53 words, with a median of 25.5. Nine shuffled recommendations can occupy much more space than the project itself. The issue is the missing decision detail. Use a short account of the problem, treatment and reason for the choice. Link to a related service and a genuinely similar project first. Add the town only when the location is known and approved. Keep existing URLs.

**Guides.** The 10 published dates range from January 2022 to February 2023. The last CMS modification for each was in February 2023. Review time-sensitive claims and supplier ranges and keep original publication dates. The [lake-facing window seat](https://www.marilynswindows.com/blog/post/how-an-industry-expert-designs-the-perfect-window-seat-space) offers a strong model for first-hand detail. All ten detail pages link to the other nine articles through the same randomized module. Add editorial links in the body where the reader needs them. Use descriptive titles in place of the repeated “Blog Post” and “Gallery” prefixes.

**New pages.** Test demand for custom drapery, motorized blinds and blackout solutions in Search Console before splitting up Services. A useful standalone page should have distinct selection guidance, real projects, limits and a next step. Avoid duplicating the same copy across city pages. Keep the current Services hub and links to it.

## Validation and measurement

1. **Before rollout**, export the last 28 days and previous comparable period, plus year-over-year if available for seasonal patio demand. Record indexed sitemap counts, selected canonicals, non-brand search clicks, cited landing pages, enquiries and booked consultations. Look at home, Services, Maxx-Zip, a guide and a room separately.
2. **On a deploy preview**, test every canonical URL with JS disabled, then rendered. Compare the heading, canonical, description, main text, business identity, breadcrumbs, images and links. Check the Rich Results Test on the home, article and breadcrumb templates. Assert no canonical or indexing metadata gets duplicated during hydration. Keep previews non-indexable and confirm the production build removes the preview restriction.
3. **On production**, repeat all negative URL cases and the nine fragment loads. Test both valid and invented CMS slugs, a stale script URL, a tracking query and slash/case aliases. Check the sitemap content type, route set, discovery file contents, cache headers and all redirects before submitting the canonical sitemap. Confirm the indexed version and Google-selected canonical with URL Inspection after recrawl.
4. **Measure intent separately from leads.** [GA4 is initialized](../src/index.js) but [the EmailJS success path](../src/components/Segments/Contact.jsx#L126) has no explicit lead event. Verify enhanced measurement and existing tags in DebugView before adding anything. Aim for one page view per route change and one `generate_lead` per confirmed successful submission. Count telephone and email taps separately. Do not send form contents or contact details to analytics. [The Web Vitals helper](../src/reportWebVitals.js) receives no callback. Add current INP-capable field instrumentation if public field coverage is insufficient.
5. **After recrawl**, repeat the same periods and [eight customer questions](seo-aio-content.md#a-repeatable-answer-check). Use [Search Console, Bing AI Performance and referral reporting](seo-aio-sources.md#track-visibility-through-to-enquiries) to distinguish exposure, citations, visits and bookings. Watch for correct answers citing the wrong page and for unqualified promises about time, price, availability or warranty.

### Scope and reproducibility

- Repository HEAD `6e8cd51`, local working tree and production were inspected separately. The live Maxx-Zip page had 12 FAQs. The existing local edits have 14 including remote controls and nighttime privacy. Preserve those edits, verify the new claims and recheck the updated page after deployment. No application code, CMS records, accounts or deployments were changed.
- Direct GETs covered the entire sitemap and additional redirects, invalid paths and discovery files. The page inventory gives the first 12 hex digits of the SHA-256 hash of each decoded HTML response. Rendered metadata, images and anchors were collected in Chromium at 390 × 844. Click depth uses distinct internal anchor destinations from the rendered DOM, including links behind overlays. The starting URL is depth zero. Random project selections can change the exact incoming counts. Description lengths exclude recommendations.
- The mobile lab used Chromium 156, a 390 × 844 viewport, device scale 2, cold browser cache, 4× CPU slowdown, configured 100 ms network latency, 4 Mbps down and 1 Mbps up. Each sample observed 12 seconds after document commit with no interaction. Analytics and selected embeds were blocked. Transfer counts reflect completed responses with bytes in that window. CLS excludes recent input and uses session windows. The results are directional and specific to these six pages.
- The three [existing SEO component tests](../src/components/Segments/SEO.test.jsx) passed. They exercise client-side rendering. They cannot detect an empty server response, a false 200, an orphan page or a deployment header mismatch.
- No verified property reports, analytics account, Business Profile settings, bot logs or real-user Core Web Vitals were available. The public PageSpeed API returned HTTP 429. Rankings, Google-selected canonicals, real crawler access, traffic impact, AI mention frequency and lead volume remain unverified. No customer message or test lead was sent.
