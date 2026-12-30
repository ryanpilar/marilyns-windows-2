const fs = require("node:fs/promises");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const contactBanner = require("../src/content/contactBanner.json");
const { createClient } = require("contentful");
const { measureBlogImages } = require("./image-dimensions");
require("dotenv").config();

async function collection(client, type, order = "-sys.createdAt") {
  const items = [];
  let total;
  do {
    const result = await client.getEntries({
      content_type: type, skip: items.length, limit: 100,
      order: order + ",sys.id",
    });
    total ??= result.total;
    assert.equal(result.total, total, type + " changed during pagination");
    assert(result.items.length, "Missing entries for " + type);
    items.push(...result.items);
  } while (items.length < total);
  assert.equal(new Set(items.map(e => e.sys.id)).size, total, "Incomplete " + type);
  return items;
}

function image({ secure_url, context }) {
  assert(secure_url?.startsWith("https://"), "Missing published image URL");
  const { alt, caption, dataPin } = context?.custom || {};
  return { src: secure_url, alt, caption, dataPin };
}

// Keep public text and asset references, never full linked records or CMS metadata.
function richText(node) {
  const { nodeType, value, marks, content } = node;
  const data = {};
  if (nodeType === "embedded-asset-block") {
    const { title, description, file } = node.data.target.fields;
    data.target = { fields: { title, description, file: { url: file.url, details: file.details } } };
  }
  if (nodeType === "hyperlink") {
    assert(/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(node.data.uri), "Invalid article link");
    data.uri = node.data.uri;
  }
  return { nodeType, value, marks, data, content: content?.map(richText) };
}

function publishedPosts(entries) {
  const seen = new Set();
  return entries.filter(e => e.fields.publish !== false).map(({ fields: f, sys }) => {
    const { slug, metaDescription, descriptiveTitle } = f;
    assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || "") && !seen.has(slug), "Invalid or duplicate slug " + slug);
    seen.add(slug);
    assert(metaDescription?.trim(), "Missing description for " + slug);
    assert(descriptiveTitle && f.postContent?.content.length && f.blogImages?.length && f.dateCreated, "Incomplete article " + slug);
    const fields = {
      slug, metaDescription, title: f.title, descriptiveTitle: descriptiveTitle.trim(),
      blogSummary: f.blogSummary, dateCreated: f.dateCreated, blogAuthor: f.blogAuthor?.trim(),
      postContent: richText(f.postContent), blogImages: f.blogImages.map(image),
    };
    return { fields, sys: { updatedAt: sys.updatedAt } };
  });
}

async function generateResponsiveImages() {
  const output = "src/generated/responsive";
  await fs.mkdir(output, { recursive: true });
  async function variantsFor(name, file, sizes, includeOriginal = false) {
    const input = sharp(file);
    const { width, height } = await input.metadata();
    const variants = [];
    const widths = sizes.filter(w => w < width);
    if (includeOriginal) widths.push(width);
    for (const size of widths) {
      const filename = name + "-" + size + ".webp";
      await input.clone().resize(size).webp({ quality: 78 }).toFile(output + "/" + filename);
      variants.push("require('./" + filename + "') + ' " + size + "w'");
    }
    return { width, height, srcSet: "[" + variants.join(", ") + "].join(', ')" };
  }

  // Separate modules let the blog reuse the veranda image without importing the entire page.
  for (const name of ["veranda", "pool-patio", "patio-corner", "covered-patio"]) {
    const file = "images/maxx-zip/product/maxx-zip-" + name + ".webp";
    const { width, height, srcSet } = await variantsFor(name, "src/" + file, [480, 800, 1200, 1600]);
    await fs.writeFile(output + "/" + name + ".js", [
      `import src from "../../${file}";`,
      `const photo = { src, width: ${width}, height: ${height}, srcSet: ${srcSet} + ", " + src + " ${width}w" };`,
      "export default photo;",
      "",
    ].join("\n"));
  }

  const { width, height, srcSet } = await variantsFor("contact", "public" + contactBanner.src, [560, 800, 1000, 1200], true);
  const banner = JSON.stringify({ ...contactBanner, width, height });
  await fs.writeFile(output + "/contact.js", `const banner = { ...${banner}, webp: ${srcSet} };\nexport default banner;\n`);
}

async function fetchBlog() {
  const client = createClient({
    space: process.env.REACT_APP_CONTENTFUL_SPACE,
    accessToken: process.env.REACT_APP_CONTENTFUL_TOKEN,
  });
  const [posts, blog, article] = await Promise.all([
    collection(client, "blogPosts", "-fields.dateCreated"),
    collection(client, "blog"),
    collection(client, "blogPostBanner"),
  ]);
  const published = publishedPosts(posts);
  const blogBanner = image(blog[0].fields.backgroundImage[0]);
  const articleBanner = image(article[0].fields.image[0]);
  await measureBlogImages([
    blogBanner, articleBanner, ...published.flatMap(post => post.fields.blogImages),
  ]);
  return { posts: published, blogBanner, articleBanner };
}

// Keep the complete snapshot for build checks. Browsers load summaries on
// blog routes and a single rich-text body when opening an article.
async function writeBlogModules({ year, posts, blogBanner, articleBanner }) {
  const dir = "src/generated/blog";
  await fs.mkdir(dir, { recursive: true });
  const summaries = [];
  const loaders = [];
  for (const post of posts) {
    const { postContent, ...fields } = post.fields;
    summaries.push({ ...post, fields });
    const name = "article-" + fields.slug;
    await fs.writeFile(dir + "/" + name + ".json", JSON.stringify(postContent));
    loaders.push(`  ["${fields.slug}", { name: "${name}", load: () => import(/* webpackChunkName: "${name}" */ "./${name}.json") }],`);
  }
  await fs.writeFile(dir + "/articles.js", "const articles = new Map([\n" + loaders.join("\n") + "\n]);\nexport default articles;\n");
  await fs.writeFile(dir + "/index.json", JSON.stringify({ posts: summaries, blogBanner, articleBanner }));
  await fs.writeFile(dir + "/year.json", JSON.stringify(year));
}

async function prepare() {
  const [blog] = await Promise.all([fetchBlog(), generateResponsiveImages()]);
  assert(blog.posts.length, "No published blog posts");
  const site = { year: new Date().getUTCFullYear(), ...blog };
  await fs.writeFile("src/generated/site.json", JSON.stringify(site));
  await writeBlogModules(site);
  console.log("Prepared %d blog articles and responsive images", blog.posts.length);
}

prepare().catch(error => {
  console.error("Content preparation failed:", error.message);
  process.exitCode = 1;
});
