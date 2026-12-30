process.env.NODE_ENV = "production";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { loadRenderer, routeAssets } = require("./cra");
const { JSDOM } = require("jsdom");
const writeSitemap = require("../generate-sitemap");
const buildStyles = require("./styles");
const preview = ["deploy-preview", "branch-deploy"].includes(process.env.CONTEXT);

function write(filename, body) {
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, body);
}

// Match the browser's picture selection so only the first visible crop is preloaded.
function preloadHero(doc) {
  const image = doc.querySelector(".hero-carousel__image, .maxx-zip-hero__image");
  if (!image) return "";
  const sources = image.closest("picture")?.querySelectorAll("source") || [image];
  return Array.from(sources, source => {
    const link = doc.createElement("link");
    link.rel = "preload";
    link.setAttribute("as", "image");
    link.setAttribute("fetchpriority", "high");
    if (source.media) link.media = source.media;
    link.setAttribute("imagesrcset", source.srcset);
    link.setAttribute("imagesizes", source.sizes);
    return link.outerHTML;
  }).join("");
}

function renderPage(shell, { head, body, chunks }, assetsFor) {
  const dom = new JSDOM(shell);
  const doc = dom.window.document;
  const root = doc.getElementById("root");
  assert(root && !root.hasChildNodes(), "Expected a fresh CRA build");
  root.innerHTML = body;
  doc.querySelector("title").outerHTML = head + (preview ? '<meta name="preview" content="true">' : "");
  doc.head.insertAdjacentHTML("beforeend", assetsFor(chunks));
  const font = doc.querySelector(".banner-main-title.hatton, .maxx-zip-hero__title--banner.hatton")
    ? '<link rel="preload" href="/assets/fonts/hatton/Hatton-Medium.woff2" as="font" type="font/woff2" crossorigin>'
    : "";
  doc.querySelector("title").insertAdjacentHTML("beforebegin", preloadHero(doc) + font);
  return dom;
}

async function generate() {
  const assetsFor = routeAssets();
  const site = await loadRenderer();
  const { render, publicPaths, legalPaths, projects, blogEntries, posts, CANONICAL_ORIGIN } = site;
  const paths = [...publicPaths, ...legalPaths];
  assert.equal(new Set(paths).size, paths.length, "Duplicate site route");
  assert(projects.length, "Missing gallery projects");
  for (const { slug, title, description, metaDescription, image, updatedAt } of projects) {
    assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || ""), "Invalid gallery slug " + slug);
    assert(title && description && metaDescription?.trim(), "Incomplete project " + slug);
    assert(image.src && image.thumbnail.src && image.alt, "Missing project image data " + slug);
    assert(Number.isFinite(Date.parse(updatedAt)), "Invalid update date for " + slug);
  }
  const shell = fs.readFileSync("build/index.html", "utf8");
  const documents = new Map();
  const pages = new Map();
  const redirects = [fs.readFileSync("public/_redirects", "utf8")];
  const headers = [fs.readFileSync("public/_headers", "utf8")];
  for (const route of [...paths, "/404"]) {
    const page = renderPage(shell, await render(route), assetsFor);
    if (publicPaths.includes(route)) documents.set(route, page.window.document);
    const filename = route === "/" ? "/index.html" : route + ".html";
    pages.set(filename, page);
    if (route !== "/" && route !== "/404") redirects.push(route + " " + filename + " 200!");
  }

  const archive = documents.get("/blog").querySelectorAll("main .link-container a");
  assert.deepEqual(Array.from(archive, link => link.getAttribute("href")),
    blogEntries.map(entry => entry.path), "Blog archive order");

  const stylesheet = await buildStyles(Array.from(pages.values(), page => page.serialize()));
  for (const [filename, page] of pages) {
    const { head } = page.window.document;
    head.querySelector('link[href="/assets/css/bootstrap.min.css"]').href = stylesheet;
    head.querySelector('link[href="/assets/css/style.css"]').remove();
    write("build" + filename, page.serialize());
  }

  // Unknown paths fall through to Netlify's native 404.html, including missing assets.
  if (preview) headers.push("/*\n  X-Robots-Tag: noindex");
  write("build/_headers", headers.join("\n") + "\n");
  write("build/_redirects", redirects.join("\n") + "\n");
  write("netlify/generated/routes.js", "export default " + JSON.stringify(paths, null, 2) + ";\n");
  await writeSitemap(CANONICAL_ORIGIN, publicPaths, projects, posts);
  const { index, full } = require("./references")(documents, site);
  write("build/llms.txt", index);
  write("build/llms-full.txt", full);
  console.log("Rendered %d public pages, %d legal pages and 404.html", publicPaths.length, legalPaths.length);
}

generate().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
