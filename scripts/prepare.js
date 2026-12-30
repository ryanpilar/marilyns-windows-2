const fs = require("node:fs/promises");
const assert = require("node:assert/strict");
const sharp = require("sharp");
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

async function generateProductImages() {
  const output = "src/generated/responsive";
  await fs.mkdir(output, { recursive: true });
  const sources = [];
  for (const name of ["veranda", "pool-patio", "patio-corner", "covered-patio"]) {
    const input = sharp("src/images/maxx-zip/product/maxx-zip-" + name + ".webp");
    const { width } = await input.metadata();
    const variants = [];
    for (const size of [480, 800, 1200, 1600].filter(w => w < width)) {
      const filename = name + "-" + size + ".webp";
      await input.clone().resize(size).webp({ quality: 78 }).toFile(output + "/" + filename);
      variants.push("require('./" + filename + "') + ' " + size + "w'");
    }
    sources.push(JSON.stringify(name) + ": [" + variants.join(", ") + "].join(', ')");
  }
  await fs.writeFile(output + "/index.js", "const responsive = {\n" + sources.join(",\n") + "\n};\nexport default responsive;\n");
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

async function prepare() {
  const [blog] = await Promise.all([fetchBlog(), generateProductImages()]);
  assert(blog.posts.length, "No published blog posts");
  const site = { year: new Date().getUTCFullYear(), ...blog };
  await fs.writeFile("src/generated/site.json", JSON.stringify(site));
  console.log("Prepared %d blog articles and responsive product images", blog.posts.length);
}

prepare().catch(error => {
  console.error("Content preparation failed:", error.message);
  process.exitCode = 1;
});
