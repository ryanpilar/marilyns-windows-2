# 🧵 marilyns-windows

---

![image](https://user-images.githubusercontent.com/102194829/212281363-f9593f5b-b2f8-4981-92b8-0f54bf6d96d8.png)

-- Live Site --
https://www.marilynswindows.com/

---


## Marilyn’s Windows & Interiors

The site renders published React pages during the Netlify build. Visitors receive the page, links, social metadata and structured data in the initial HTML. React then adds gallery filters, carousels, navigation and the EmailJS form.

## Where to edit content

The homepage slides, suppliers, non-blog banners, About photos and Services process photos live in `src/content/`. The image files remain on Cloudinary. Each record keeps the delivered image and its original separate. The hero preserves the original dimensions in its HTML for compatibility with the existing layout.

Gallery projects live in `src/content/gallery/`. To add a project, create a file following an existing example and register it in `index.js`. Use a unique slug, set the display priority and update `updatedAt` when the project changes. The same records supply the gallery, project pages, carousels, sitemap and AI references.

Only blog posts and the two blog banners come from Contentful. The build reads the published `blogPosts`, `blog` and `blogPostBanner` entries. It writes the blog data and footer year to `src/generated/site.json`. Changes to local content take effect from the code on the next build.

## Run locally

Use Node 22 and `npm ci`. Set the Contentful delivery space and token in an untracked `.env` or in the build environment. The existing variable names are `REACT_APP_CONTENTFUL_SPACE` and `REACT_APP_CONTENTFUL_TOKEN`. Use the Contentful delivery API for published entries only. Configure the EmailJS service ID, template ID and public user ID to operate the form. The GA4 measurement ID is optional.

| Command | Purpose |
| --- | --- |
| `npm start` | Refresh the blog data and responsive images, then run the React development server |
| `npm run generate-content` | Refresh blog data and local Maxx-Zip image variants |
| `npm test -- --watchAll=false --runInBand` | Test metadata, identity and missing-page behaviour |
| `npm run build` | Fetch the published blog, generate image variants, compile, render every page, generate discovery files and validate the result |
| `node scripts/check-content-images.mjs` | Check hosted image sizes without editing records. Append a gallery slug to check only that project. |
| `npm run check-seo` | Repeat HTML, link, structured data and discovery checks on a completed build |
| `npm run check-delivery -- https://www.marilynswindows.com` | Check the matching deployed release. Use its Netlify preview origin for a preview. |

## Publish and maintain

Netlify runs `npm run build` and publishes `build/`. A deploy also needs the edge function and its generated routes. To publish blog changes automatically, connect a Netlify build hook to Contentful publish, unpublish and deletion events for the three blog content types. Until a successful build deploys, visitors keep seeing the previously published snapshot. The development server uses a fallback for client routes and cannot validate deployed HTTP status codes.

See the [implementation and release checks](docs/seo-aio-implementation.md), [original production audit](docs/seo-aio-audit.md), [editorial plan](docs/seo-aio-content.md) and [source notes](docs/seo-aio-sources.md).
