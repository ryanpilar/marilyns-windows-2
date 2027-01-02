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

## Publish a blog entry

Every article should stand on its own. Imagine a homeowner lands on it first and never follows a link. What can they decide or do by the end? Build the answer around a real situation, show how the choice changes with the room, and give them something specific to check at home. Use photographs, drawings or a worked example to show why. If the answer fits comfortably in an existing guide, strengthen that guide. A related link should offer a worthwhile next question after the first one is answered.

The repository contains all article text, image references and metadata. Compiling the site requires no CMS credentials or image downloads. Visitors still receive the existing Cloudinary covers and banners. Inline article photographs are served from the site.

1. Create a folder in `src/content/blog/` with a unique lower-case, hyphenated slug. The folder name becomes the final part of `/blog/post/{slug}`. Keep it stable after publication.
2. Write `index.md` and copy the structure of an existing `metadata.json`. Use `title` for the short card title, `descriptiveTitle` for the heading, `blogSummary` for the listing, and `metaDescription` for search. Supply the author, publication date, modification timestamp and at least one cover image. The first image is the card and sharing image.
3. Start article headings at `##`. Markdown supports emphasis, links, lists, quotes and horizontal rules. The original articles retain explicit line breaks and spacing for visual parity. The compiler checks markup before rendering.
4. Keep one original per inline photo under `public/assets/blog/`, for example `![Outdoor seating](/assets/blog/sunbrella-seating/original.jpg)`. Use `original.jpg`, `original.jpeg`, `original.png` or `original.webp`. Only the original belongs in Git. The build uses Sharp to generate responsive WebPs up to 2000 pixels wide in each photo’s ignored `generated/` subfolder. To update a photo, replace the original and rebuild.
5. Run `npm run generate-content` after editing while the dev server is running, or restart it. Run `npm run build` before publishing. Every article folder is published on the next deploy, so keep drafts elsewhere.

The shared collection in `src/content/published.js` sorts entries by publication date. The newest is featured. Each “More From Marilyn” carousel excludes the current or featured entry.

Register a custom React article once in `src/content/guides.js`. Its path, listing, image and lazy page loader supply routing, the blog, carousels, sitemap and AI references. Use `RelatedBlogSection` on the page to link back to the other entries. Maxx-Zip keeps its existing URL and layout in `src/components/Pages/MaxxZip.jsx`. Its listing lives in `src/content/maxxZip.json`. Its fabric options, specification link and FAQs are shared with the AI reference generator through `src/content/maxxZipDetails.js`.

The shutters guide retains its original blog slug and publication date in `src/content/shutters.json`. Edit its sections in `src/components/Pages/Shutters.jsx`. The kitchen, bedroom and bathroom views use the blog image pipeline. Section IDs supply the on-page navigation and links in `llms-full.txt`.

Edit the two shared banners in `src/content/blog/banners.json`. For Cloudinary photos, record the dimensions of the delivered crop. Run the manual image check after changing a URL. The build generates an index and individual article bundles in `src/generated/blog/`. Only the requested article’s body is loaded.

## Run locally

Use Node 22.12.0 or newer in the Node 22 release line and run `npm ci`. PurgeCSS requires at least 22.12.0. Configure the EmailJS service ID, template ID and public user ID to operate the form. The GA4 measurement ID is optional.

| Command | Purpose |
| --- | --- |
| `npm start` | Refresh the blog data and responsive images, then run the React development server |
| `npm run generate-content` | Compile local articles and prepare inline, Contact, shutters and Maxx-Zip image variants |
| `npm run test:blog` | Test Markdown formatting, markup validation and inline photos |
| `npm test -- --watchAll=false --runInBand` | Test metadata, route loading, keyboard navigation, gallery cleanup and image delivery |
| `npm run build` | Compile local content, generate image variants, render every page, generate discovery files and validate the result |
| `node scripts/check-content-images.mjs` | Check hosted image sizes without editing records. Append a gallery slug to check only that project. |
| `npm run check-seo` | Repeat HTML, link, structured data and discovery checks on a completed build |
| `npm run check-delivery -- https://www.marilynswindows.com` | Check the matching deployed release. Use its Netlify preview origin for a preview. |

## Publish and maintain

Page loaders live in `src/components/routes.js` and `src/content/guides.js`. Keep each route name in sync with its webpack chunk name. `scripts/cra.js` reads the asset manifest and webpack stats so `scripts/render.js` can include the page scripts and styles in the first HTML response. PurgeCSS checks all rendered pages and component sources. Add any dynamically constructed theme classes that cannot be detected to the safelist in `scripts/styles.js`.

Netlify runs `npm run build` and publishes `build/`. A deploy also needs the edge function and its generated routes. Blog changes ship with the code through the same deployment. The development server uses a fallback for client routes and cannot validate deployed HTTP status codes.

See the [implementation and release checks](docs/seo-aio-implementation.md), [original production audit](docs/seo-aio-audit.md), [editorial plan](docs/seo-aio-content.md) and [source notes](docs/seo-aio-sources.md).
