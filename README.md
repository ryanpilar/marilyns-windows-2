# 🧵 marilyns-windows

---

![image](https://user-images.githubusercontent.com/102194829/212281363-f9593f5b-b2f8-4981-92b8-0f54bf6d96d8.png)

-- Live Site --
https://www.marilynswindows.com/

---


## Marilyn’s Windows & Interiors

The site renders published React pages during the Netlify build. Visitors receive the page, links, social metadata and structured data in the initial HTML. React then adds gallery filters, carousels, navigation and the EmailJS form.

## Run locally

Use Node 22 and `npm ci`. Set the Contentful delivery space and token in an untracked `.env` or in the build environment. The existing variable names are `REACT_APP_CONTENTFUL_SPACE` and `REACT_APP_CONTENTFUL_TOKEN`. Use the Contentful delivery API for published entries only. Configure the EmailJS service ID, template ID and public user ID to operate the form. The GA4 measurement ID is optional.

| Command | Purpose |
| --- | --- |
| `npm start` | Refresh the published content and responsive images, then run the React development server |
| `npm run generate-content` | Refresh the local snapshot after editing Contentful |
| `npm test -- --watchAll=false --runInBand` | Test metadata, identity and missing-page behaviour |
| `npm run build` | Fetch published content, generate image variants, compile, render every page, generate discovery files and validate the result |
| `npm run check-seo` | Repeat HTML, link, structured data and discovery checks on a completed build |
| `npm run check-delivery -- https://www.marilynswindows.com` | Check the matching deployed release. Use its Netlify preview origin for a preview. |

## Publish and maintain

Netlify runs `npm run build` and publishes `build/`. A deploy also needs the edge function and its generated routes. Configure a Netlify build hook in Contentful for changes to published content. Until a successful build deploys, visitors keep seeing the previously published snapshot. The development server uses a fallback for client routes and cannot validate deployed HTTP status codes.

See the [implementation and release checks](docs/seo-aio-implementation.md), [original production audit](docs/seo-aio-audit.md), [editorial plan](docs/seo-aio-content.md) and [source notes](docs/seo-aio-sources.md).
