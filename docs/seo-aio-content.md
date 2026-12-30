# What Marilyn’s customers should be able to find and verify

> This records the production baseline and planned work on 29 December 2026. See the [implementation and release checks](seo-aio-implementation.md) for the subsequent local changes.

Editorial plan for [Marilyn’s Windows & Interiors](https://www.marilynswindows.com/) · 29 December 2026 · [Audit](seo-aio-audit.md) · [Evidence and provider controls](seo-aio-sources.md)

The strongest material on this site is a workroom explaining decisions it actually made. A homeowner with a curved window has a reason to trust the photograph and installation detail in [Reading Room](https://www.marilynswindows.com/gallery/room/reading-room). The current title hides both. Make the problem, solution and trade-off clear enough for someone to recognize their own situation, check the photo and contact Marilyn.

## What to borrow from the other sites

| Local reference inspected | Useful pattern | Application here |
| --- | --- | --- |
| `new-shift-site/ui/public/llms.txt`, `llms-full.txt` and `ui/index.html` at the change `4ff1ea8` | Short business and service directory, longer answers grouped by task, links to sources, limits on commercial claims, a `rel="describedby"` discovery link | Separate the workroom’s role from suppliers’ product claims. Keep conditions beside every size, delivery and warranty answer. Treat the discovery link as optional. |
| `Newby/src/content/ai-reference.js`, `gatsby-node.js` and `scripts/check-seo.js`, including change `3fc63fe` | Build public references from the same prepared data as HTML. Check the output against real catalogue rows and canonical URLs. | Use one published snapshot for the HTML, sitemap, FAQs and both references. Test every controls row, screen option, contact method and project link. Keep editorial review separate from automated parity checks. |

Make the HTML useful first. Both [llms.txt](https://www.marilynswindows.com/llms.txt) and [llms-full.txt](https://www.marilynswindows.com/llms-full.txt) currently return HTML from the SPA. If adopting the portfolio convention, serve real UTF-8 plain text containing Markdown. Otherwise return 404. [Google explicitly says these files do not affect Search visibility](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). The [format is a proposal](https://llmstxt.org/). Neither a file nor a discovery link guarantees uptake by an assistant.

## Short reference draft

The following is proposed copy for the generated index. Check the service area and business identity with Marilyn before publication. Fix the [direct section links](seo-aio-audit.md#2-status-codes-redirects-and-discovery) first and add the full-reference link only once it resolves to the correct text.

```markdown
# Marilyn's Windows & Interiors

> A custom window treatment workroom in Milton, Ontario. Marilyn and her team sew drapery in Milton, help clients choose treatments, measure openings and install the finished work.

The team serves Milton, Burlington, Oakville, Georgetown, Mississauga and surrounding areas. Contact Marilyn to confirm service at a particular address, arrange a consultation or request pricing.

## Workroom and appointments

- [Services and installation](https://www.marilynswindows.com/services)
- [Marilyn's story](https://www.marilynswindows.com/aboutme)
- [Contact Marilyn](https://www.marilynswindows.com/contact) by phone at 905-878-0626 or email at marilyn@marilynswindows.com.

## Choosing a treatment

- [Custom drapery, blinds, shutters and cushions](https://www.marilynswindows.com/services#selectServices)
- [Maxxmar Maxx-Zip exterior roller shades](https://www.marilynswindows.com/maxx-zip-exterior-roller-shades)
- [Completed projects](https://www.marilynswindows.com/gallery)
- [Window treatment guides](https://www.marilynswindows.com/blog)
- [Detailed workroom and product reference](https://www.marilynswindows.com/llms-full.txt)
```

## Full reference and customer-facing answers

Publish the answers in context on the linked pages. Generate the matching sections of the longer file from those same fields. The wording below is a draft based on the live pages. Product availability, times and terms need periodic review.

### Who makes and installs the treatments?

Marilyn and her team sew custom drapery in their Milton workroom and install window treatments. They also help clients choose blinds, shades, shutters and hardware from suppliers. During design, the team brings a selection of fabrics and measures the windows. [Design process](https://www.marilynswindows.com/services#designProcess) · [Workroom FAQs](https://www.marilynswindows.com/services#faq)

### How long does it take?

The workroom estimates about two weeks from the first visit to drapery installation **if the fabric is in stock**. Blinds typically take three to four weeks from the first visit, depending on the manufacturer. Confirm current availability and timing with Marilyn before planning around an installation date. [Current FAQ](https://www.marilynswindows.com/services#faq) · [Contact](https://www.marilynswindows.com/contact)

### Can a shade cover a 16-foot patio opening?

A 16-foot opening is 192 inches wide. Of the three Maxx-Zip controls listed, only the motorized option has a published maximum that wide. The fabric, orientation, mounting surface and finished dimensions still need to be checked. Maxxmar specifies a centre joint in the aluminum above 144 inches. A wide opening therefore needs a discussion about the frame as well as the screen.

| Maxx-Zip control | Minimum width × height | Maximum width × height |
| --- | --- | --- |
| Hand crank | 36 × 36 in | 144 × 120 in |
| Hand push, cordless | 36 × 36 in | 156 × 120 in |
| Motorized | 36 × 36 in | 240 × 120 in |

Verified against the [live table](https://www.marilynswindows.com/maxx-zip-exterior-roller-shades#specifications) and [Maxxmar’s two-page sheet, printed pages 66–67](https://maxxmar.com/wp-content/uploads/2026/01/Outdoor-Shade-Specs.pdf). The fabric table distinguishes standard and railroaded widths. For example, Externo-Screen 5% lists 135 inches and 240 inches respectively. Keep those limits with the control table. The sheet gives no universal wind-speed rating. Its motorization entry alone cannot confirm a specific app, remote or smart-home integration.

### How can drapery preserve the curve of a window?

In the [reading room](https://www.marilynswindows.com/gallery/room/reading-room), the team hung floral drapes just below the curve so the upper frame remained visible. In the [executive home office](https://www.marilynswindows.com/gallery/room/executive-home-office), a black rod below the transom preserved the window detail. Show both installations on the drapery page. Ask visitors to include a straight-on photo of their window when they enquire, if the chosen contact channel supports attachments.

### What if the upper windows are out of reach?

The [sheer weave project](https://www.marilynswindows.com/gallery/room/smart-sheer-weave-blinds) pairs hardwired, remote-operated blinds above with a manually drawn cotton drape below. Say which part moves and how it is controlled. Link to [blinds and smart blinds](https://www.marilynswindows.com/services#blinds) for an assessment. This is a different application from an exterior patio screen.

## Publication checks

1. **Approve one business record.** Verify the customer-facing name, service radius, visit policy, years in business, phone and email. Distinguish a workroom, a showroom and an in-home appointment. Omit unconfirmed walk-in hours, free quotes, lead-time guarantees, pricing, credentials and financing.
2. **Give each commercial answer an owner.** Marilyn verifies consultation fees, deposit policy, what a quote includes, how installation is handled, and warranty differences between fabric, hardware, blinds, motors and labour. Link approved supplier terms. Keep unsupported details out of both references.
3. **Store each fact once.** Use the [Services FAQ](../src/components/Segments/FAQ.jsx), [product data](../src/components/Pages/MaxxZip.jsx), [business record](../src/components/Segments/SEO.jsx) and published Contentful entries as starting points. Extract facts from the JSX into shared data. Carry a source URL and genuine review date for each volatile section. Include the five openness rows, eight sample codes, three size rows, relevant caveats, and a linked index of projects and articles in the long file. Omit raw CMS objects, drafts, client details and third-party text without reuse rights.
4. **Test for drift.** Compare each generated answer and table against the visible page and supporting record, including units and conditions. Fail if a referenced canonical or fragment is missing, if a draft slug leaks, or if either file contains HTML, placeholders or stale entries after unpublishing. The public files should stay out of the HTML page sitemap.

## A repeatable answer check

Use the same English-Canada questions in fresh search sessions before a release and after recrawling. Record date, engine, locale, exact question, whether Marilyn’s appears, cited URL, supporting passage and any unsupported assertion. Separate discovery on an unbranded query from accuracy on a branded one. Results vary and a small sample cannot establish market share.

| Question to test | Best evidence | Check for |
| --- | --- | --- |
| Who sews and installs made-to-measure drapes in Milton, Ontario? | Services and About | Correct workroom role and service area |
| Who installs exterior roller shades for pergolas near Milton? | Maxx-Zip and Contact | Local installer distinguished from manufacturer |
| How can I hang curtains without hiding an arched window frame? | Reading Room | Actual mounting choice and a relevant photo |
| Can I use remote blinds above and hand-drawn curtains below? | Smart Sheer Weave Blinds | Upper and lower treatments distinguished |
| Can Marilyn’s fit a 16-foot Maxx-Zip with a crank? | Maxx-Zip sizing table | Crank limit, motorized alternative and qualifications |
| When could Marilyn’s install drapes if my fabric is in stock? | Services FAQ | Estimate measured from first visit, with the stock condition |
| Can I walk into Marilyn’s showroom on Saturday? | Contact | No invented hours or assumption of walk-in access |
| Does Marilyn’s guarantee every motor for life? | Approved terms or Contact | No blanket warranty inferred from the blinds FAQ |

Treat a wrong source page or invented commitment as a priority correction even when the brand is cited. Compare findings with the [platform reports and qualified enquiries](seo-aio-sources.md#track-visibility-through-to-enquiries).
