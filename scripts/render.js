process.env.NODE_ENV = "production";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const esbuild = require("esbuild");
const { JSDOM } = require("jsdom");
const writeSitemap = require("../generate-sitemap");
const buildStyles = require("./styles");
const preview = ["deploy-preview", "branch-deploy"].includes(process.env.CONTEXT);

// Use CRA's emitted URLs on both sides of hydration, including responsive sources.
async function loadRenderer() {
  const { files } = require("../build/asset-manifest.json");
  const outfile = "node_modules/.cache/marilyn-render.cjs";
  await esbuild.build({
    entryPoints: ["scripts/entry.jsx"], bundle: true, platform: "node",
    packages: "external", outfile, jsx: "automatic",
    loader: { ".js": "jsx", ".css": "empty" },
    plugins: [{
      name: "cra-images",
      setup(build) {
        build.onLoad({ filter: /\.(webp|jpg|png)$/ }, ({ path: filename }) => {
          const url = files["static/media/" + path.basename(filename)];
          assert(url, "Missing CRA image " + filename);
          return { contents: "module.exports = " + JSON.stringify(url) };
        });
      },
    }],
  });
  return require(path.resolve(outfile));
}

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

// CRA's asset manifest omits dependencies shared by async chunks. Use the
// complete webpack groups so direct visits get all CSS even without JavaScript.
function routeAssets() {
  const filename = "build/bundle-stats.json";
  const { namedChunkGroups } = JSON.parse(fs.readFileSync(filename, "utf8"));
  fs.unlinkSync(filename);
  return chunks => {
    const assets = new Set();
    for (const name of chunks) {
      const group = namedChunkGroups[name];
      assert(group, "Missing route chunk " + name);
      for (const asset of group.assets) assets.add(asset.name);
    }
    return [...assets].map(file => {
      assert(fs.existsSync("build/" + file), "Missing route asset " + file);
      if (file.endsWith(".css")) return `<link rel="stylesheet" href="/${file}">`;
      if (file.endsWith(".js")) return `<script defer src="/${file}"></script>`;
      return "";
    }).join("");
  };
}

async function generate() {
  const assetsFor = routeAssets();
  const { render, publicPaths, legalPaths, projects, business, CANONICAL_ORIGIN } = await loadRenderer();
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
  assert(shell.includes('<div id="root"></div>'), "Expected a fresh CRA build");
  const documents = new Map();
  const pages = new Map();
  const redirects = [fs.readFileSync("public/_redirects", "utf8")];
  const headers = [fs.readFileSync("public/_headers", "utf8")];
  for (const route of [...paths, "/404"]) {
    const { head, body, chunks } = await render(route);
    let html = shell.replace(/<title>.*?<\/title>/, () =>
      head + (preview ? '<meta name="preview" content="true">' : ""))
      .replace("</head>", () => assetsFor(chunks) + "</head>")
      .replace('<div id="root"></div>', () => '<div id="root">' + body + "</div>");
    const doc = new JSDOM(html).window.document;
    if (publicPaths.includes(route)) documents.set(route, doc);
    const font = doc.querySelector(".banner-main-title.hatton, .maxx-zip-hero__title--banner.hatton")
      ? '<link rel="preload" href="/assets/fonts/hatton/Hatton-Medium.woff2" as="font" type="font/woff2" crossorigin>'
      : "";
    const preload = preloadHero(doc) + font;
    if (preload) html = html.replace(/<title\b/, () => preload + "<title");
    const filename = route === "/" ? "/index.html" : route + ".html";
    pages.set(filename, html);
    if (route !== "/" && route !== "/404") redirects.push(route + " " + filename + " 200!");
  }

  const stylesheet = await buildStyles(pages);
  for (const [filename, html] of pages) {
    const output = html.replace("/assets/css/bootstrap.min.css", stylesheet)
      .replace(/<link[^>]+href="\/assets\/css\/style\.css"[^>]*>/, "");
    write("build" + filename, output);
  }

  // Unknown paths fall through to Netlify's native 404.html, including missing assets.
  if (preview) headers.push("/*\n  X-Robots-Tag: noindex");
  write("build/_headers", headers.join("\n") + "\n");
  write("build/_redirects", redirects.join("\n") + "\n");
  write("netlify/generated/routes.js", "export default " + JSON.stringify(paths, null, 2) + ";\n");
  await writeSitemap(CANONICAL_ORIGIN, publicPaths, projects);
  const { index, full } = require("./references")(documents, business, CANONICAL_ORIGIN);
  write("build/llms.txt", index);
  write("build/llms-full.txt", full);
  console.log("Rendered %d public pages, %d legal pages and 404.html", publicPaths.length, legalPaths.length);
}

generate().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
