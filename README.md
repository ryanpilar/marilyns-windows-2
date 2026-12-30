# 🧵 marilyns-windows

---

![image](https://user-images.githubusercontent.com/102194829/212281363-f9593f5b-b2f8-4981-92b8-0f54bf6d96d8.png)

-- Live Site --
https://www.marilynswindows.com/

---


## Marilyn’s Windows & Interiors

The site renders published React pages during the Netlify build. Visitors receive the page, links, social metadata and structured data in the initial HTML. React then adds gallery filters, carousels, navigation and the EmailJS form.

## Where to edit content

The homepage slides, suppliers, non-blog banners, About photos and Services process photos live in `src/content/`. Most image files remain on Cloudinary. Each Cloudinary record keeps the delivered image and its original separate. Homepage slides keep separate standard and wide crops. Smaller screens use a centered crop of the standard photo. When updating a slide, replace both crops or omit the optional `wide` entry, then run the image size check.

Gallery projects live in `src/content/gallery/`. To add a project, create a file following an existing example and register it in `index.js`. Use a unique slug, set the display priority and update `updatedAt` when the project changes. The same records supply the gallery, project pages, carousels, sitemap and AI references.

The Contact banner is a local JPEG under `public/`. Its public path and display sizes live in `src/content/contactBanner.json`. Sharp measures the JPEG and generates WebP variants during the build. Keep the JPEG as the fallback and social sharing image.

The blog combines Contentful articles with the local Maxx-Zip guide in `src/content/published.js`. Edit the guide’s listing in `src/content/maxxZip.json` and the page itself in `src/components/Pages/MaxxZip.jsx`. The listing reuses the guide’s URL, introduction and responsive veranda photo. Its date is when the guide joined the blog. The newest entry is featured automatically. Each “More From Marilyn” carousel excludes the current or featured entry.

The build reads the published `blogPosts`, `blog` and `blogPostBanner` entries from Contentful. It writes the Contentful snapshot to `src/generated/site.json` for build checks. It generates a separate footer year, summaries and per-article data in `src/generated/blog/`. The browser loads the body of a Contentful article only on its own route. Changes to local content take effect from the code on the next build.

Use the dimensions of the delivered photo for `width` and `height`. Contentful can report the original size even when Cloudinary serves a crop. During blog preparation, Sharp measures new Cloudinary images and caches their dimensions in `node_modules/.cache/blog-image-sizes.json`. A clean build needs access to those images. When replacing a photo, use its new versioned URL so the build measures it again. The manual image check always fetches the current files for local content.

## Run locally

Use Node 22.12.0 or newer in the Node 22 release line and run `npm ci`. PurgeCSS requires at least 22.12.0. Set the Contentful delivery space and token in an untracked `.env` or in the build environment. The existing variable names are `REACT_APP_CONTENTFUL_SPACE` and `REACT_APP_CONTENTFUL_TOKEN`. Use the Contentful delivery API for published entries only. Configure the EmailJS service ID, template ID and public user ID to operate the form. The GA4 measurement ID is optional.

| Command | Purpose |
| --- | --- |
| `npm start` | Refresh the blog data and responsive images, then run the React development server |
| `npm run generate-content` | Refresh blog data and local Contact and Maxx-Zip image variants |
| `npm test -- --watchAll=false --runInBand` | Test metadata, route loading, keyboard navigation, gallery cleanup and image delivery |
| `npm run build` | Fetch the published blog, generate image variants, compile, render every page, generate discovery files and validate the result |
| `node scripts/check-content-images.mjs` | Check hosted image sizes without editing records. Append a gallery slug to check only that project. |
| `npm run check-seo` | Repeat HTML, link, structured data and discovery checks on a completed build |
| `npm run check-delivery -- https://www.marilynswindows.com` | Check the matching deployed release. Use its Netlify preview origin for a preview. |

## Publish and maintain

Page loaders live in `src/components/routes.js`. Keep each route name in sync with its webpack chunk name. The build uses webpack stats to include the page scripts and styles in the first HTML response. PurgeCSS checks all rendered pages and component sources. Add any dynamically constructed theme classes that cannot be detected to the safelist in `scripts/styles.js`.

Netlify runs `npm run build` and publishes `build/`. A deploy also needs the edge function and its generated routes. To publish blog changes automatically, connect a Netlify build hook to Contentful publish, unpublish and deletion events for the three blog content types. Until a successful build deploys, visitors keep seeing the previously published snapshot. The development server uses a fallback for client routes and cannot validate deployed HTTP status codes.

See the [implementation and release checks](docs/seo-aio-implementation.md), [original production audit](docs/seo-aio-audit.md), [editorial plan](docs/seo-aio-content.md) and [source notes](docs/seo-aio-sources.md).
