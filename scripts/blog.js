const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const MarkdownIt = require("markdown-it");
const variants = require("./variants");

const source = "src/content/blog";
const output = "src/generated/blog";
const articleWidths = [360, 480, 640, 800, 1000, 1280, 1600];
const articleSizes = "(min-width: 1200px) 991px, (min-width: 992px) 940px, (min-width: 768px) 720px, calc(100vw - 30px)";
const markdown = new MarkdownIt({ html: true });
// Keep the existing article typography for Markdown emphasis.
markdown.renderer.rules.strong_open = () => "<b>";
markdown.renderer.rules.strong_close = () => "</b>";
markdown.renderer.rules.em_open = () => "<i>";
markdown.renderer.rules.em_close = () => "</i>";
const tags = new Set("p br hr b strong em i u h2 h3 h4 h5 h6 blockquote ol ul li a img".split(" "));

async function articlePhoto(src, publicDir = "public") {
  assert(/^\/assets\/blog\/[a-z0-9-]+\/original\.(jpe?g|png|webp)$/.test(src), "Invalid blog photo " + src);
  const folder = path.posix.join(path.posix.dirname(src), "generated");
  const { width, height, widths } = await variants(
    path.join(publicDir, src), path.join(publicDir, folder), articleWidths,
    { includeLargest: true, maxWidth: 2000, quality: 72 }
  );
  const srcSet = widths.map(w => `${folder}/${w}.webp ${w}w`).join(", ");
  return { src, width, height, srcSet };
}

async function prepareImage(image, publicDir) {
  const src = image.getAttribute("src");
  assert(image.alt.trim(), "Missing alternative text for " + src);
  const { width, height, srcSet } = await articlePhoto(src, publicDir);
  image.className = "blog-post-content-image m-t20 m-b30";
  image.width = width;
  image.height = height;
  image.setAttribute("loading", "lazy");
  image.setAttribute("decoding", "async");
  image.sizes = articleSizes;
  image.srcset = srcSet;
  const parent = image.parentElement;
  if (parent.matches("p") && parent.childNodes.length === 1) parent.replaceWith(image);
}

// Preserve the original line breaks and emphasis. Reject unexpected markup
// before the compiled HTML can reach either React or the static renderer.
async function compileArticle(text, publicDir = "public") {
  const { document } = new JSDOM(markdown.render(text)).window;
  const { body } = document;
  assert(body.textContent.trim(), "Empty article");
  for (const el of document.querySelectorAll("*")) {
    if (el === document.documentElement || el === document.head || el === body) continue;
    const tag = el.localName;
    assert(tags.has(tag), "Unsupported article tag " + tag);
    const allowed = tag === "img" ? ["src", "alt", "title"] : tag === "a" ? ["href", "title"] : [];
    for (const attr of el.getAttributeNames()) assert(allowed.includes(attr), "Unsupported attribute " + attr);
    if (tag === "a") assert(/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(el.getAttribute("href")), "Invalid article link");
  }
  for (const image of body.querySelectorAll("img")) await prepareImage(image, publicDir);
  for (const list of body.querySelectorAll("ol, ul")) {
    list.className = list.matches("ol") ? "list-num-count m-tb40 m-lr20" : "list-angle-right m-tb60 m-lr20";
  }
  for (const item of body.querySelectorAll("li")) item.className = "p-tb10";
  for (const quote of body.querySelectorAll("blockquote")) {
    const outer = document.createElement("div");
    const inner = document.createElement("div");
    outer.className = "p-4 m-lr30";
    quote.className = "blockquote";
    inner.className = "p pt-2";
    inner.append(...quote.childNodes);
    quote.append(inner);
    quote.replaceWith(outer);
    outer.append(quote);
  }
  return body.innerHTML.trim();
}

function validateMetadata(meta, slug) {
  for (const key of ["title", "descriptiveTitle", "metaDescription", "blogSummary", "blogAuthor"]) {
    assert(typeof meta[key] === "string" && meta[key].trim(), "Missing " + key + " for " + slug);
  }
  assert(Number.isFinite(Date.parse(meta.dateCreated)) && Number.isFinite(Date.parse(meta.updatedAt)), "Invalid dates for " + slug);
  assert(meta.images?.length && meta.images.every(img => img.src && img.width > 0 && img.height > 0), "Missing images for " + slug);
}

async function prepareBlog() {
  const entries = await fs.readdir(source, { withFileTypes: true });
  const posts = [];
  const loaders = [];
  await fs.mkdir(output, { recursive: true });
  for (const entry of entries.filter(item => item.isDirectory())) {
    const slug = entry.name;
    assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug), "Invalid article slug " + slug);
    const dir = path.join(source, slug);
    const meta = JSON.parse(await fs.readFile(path.join(dir, "metadata.json"), "utf8"));
    validateMetadata(meta, slug);
    const html = await compileArticle(await fs.readFile(path.join(dir, "index.md"), "utf8"));
    const name = "article-" + slug;
    await fs.writeFile(output + "/" + name + ".json", JSON.stringify({ html }));
    loaders.push(`  ["${slug}", { name: "${name}", load: () => import(/* webpackChunkName: "${name}" */ "./${name}.json") }],`);
    posts.push({ ...meta, slug });
  }
  assert(posts.length, "No articles found");
  await fs.writeFile(output + "/articles.js", "const articles = new Map([\n" + loaders.join("\n") + "\n]);\nexport default articles;\n");
  await fs.writeFile(output + "/index.json", JSON.stringify({ posts, articleSizes }));
  await fs.writeFile(output + "/year.json", JSON.stringify(new Date().getUTCFullYear()));
  return posts.length;
}

module.exports = { prepareBlog, articlePhoto, compileArticle, validateMetadata };
