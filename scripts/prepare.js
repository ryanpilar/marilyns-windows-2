const fs = require("node:fs/promises");
const assert = require("node:assert/strict");
const sharp = require("sharp");
const { createClient } = require("contentful");
const serializeSlide = require("../generate-hero-slides");
require("dotenv").config();

// A null order preserves the original site's default Contentful query.
async function collection(client, type, order = "-sys.createdAt") {
  const items = [];
  let total;
  do {
    const result = await client.getEntries({
      content_type: type, skip: items.length, limit: 100,
      ...(order ? { order: order + ",sys.id" } : {}),
    });
    total ??= result.total;
    assert.equal(result.total, total, type + " changed during pagination");
    assert(result.items.length, "Missing entries for " + type);
    items.push(...result.items);
  } while (items.length < total);
  assert.equal(new Set(items.map(e => e.sys.id)).size, total, "Incomplete " + type);
  return items;
}

function image({ secure_url, width, height, context }) {
  assert(secure_url?.startsWith("https://"), "Missing published image URL");
  const { alt, caption, dataPin } = context?.custom || {};
  return { secure_url, width, height, context: { custom: { alt, caption, dataPin } } };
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

function details(entries, article) {
  const seen = new Set();
  return entries.filter(e => e.fields.publish !== false).map(({ fields: f, sys }) => {
    const { slug, metaDescription, descriptiveTitle } = f;
    assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug || "") && !seen.has(slug), "Invalid or duplicate slug " + slug);
    seen.add(slug);
    assert(metaDescription?.trim(), "Missing description for " + slug);
    const fields = { slug, metaDescription };
    if (article) {
      assert(descriptiveTitle && f.postContent?.content.length && f.blogImages?.length && f.dateCreated, "Incomplete article " + slug);
      Object.assign(fields, {
        title: f.title, descriptiveTitle: descriptiveTitle.trim(), blogSummary: f.blogSummary,
        dateCreated: f.dateCreated, blogAuthor: f.blogAuthor?.trim(),
        postContent: richText(f.postContent), blogImages: f.blogImages.map(image),
      });
    } else {
      assert(f.cardTitle && f.cardDescription && f.largeImage?.length && f.smallImage?.length, "Incomplete project " + slug);
      Object.assign(fields, {
        cardTitle: f.cardTitle, cardDescription: f.cardDescription,
        filter: f.filter,
        smallImage: f.smallImage.map(image), largeImage: f.largeImage.map(image),
      });
      for (const photo of [...fields.smallImage, ...fields.largeImage]) {
        const custom = photo.context.custom;
        custom.alt = custom.alt || fields.cardTitle;
      }
    }
    return { fields, sys: { updatedAt: sys.updatedAt } };
  });
}

async function images() {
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

async function prepare() {
  const client = createClient({
    space: process.env.REACT_APP_CONTENTFUL_SPACE,
    accessToken: process.env.REACT_APP_CONTENTFUL_TOKEN,
  });
  const fetch = (type, order) => collection(client, type, order);
  const [posts, rooms, about, gallery, blog, article, services, suppliers, slider] = await Promise.all([
    fetch("blogPosts", "-fields.dateCreated"), fetch("gallery", "fields.priority"),
    fetch("aboutFull"), fetch("banner"), fetch("blog"), fetch("blogPostBanner"),
    fetch("servicesFull"), fetch("affiliates", null), fetch("slider", null),
  ]);
  const story = about[0].fields;
  const service = services[0].fields;
  const site = {
    year: new Date().getUTCFullYear(),
    posts: details(posts, true), rooms: details(rooms, false),
    slides: slider.map(serializeSlide).filter(Boolean),
    galleryBanner: image(gallery[0].fields.backgroundImage[0]).secure_url,
    blogBanner: image(blog[0].fields.backgroundImage[0]).secure_url,
    articleBanner: image(article[0].fields.image[0]).secure_url,
    about: {
      banner: image(story.banner[0]).secure_url, images: story.images.map(image),
      images2: story.images2.map(image), images3: story.images3.map(image),
    },
    serviceBanner: image(service.topBanner[0]).secure_url,
    designProcess: {
      consultation: { image: image(service.consultationImage[0]) },
      ideas: { image: image(service.draperyIdeaImage[0]) },
      install: { image: image(service.installImage[0]) },
      warranty: { image: image(service.warrantyImage[0]) },
    },
    affiliates: suppliers.map(({ fields: { title, companyWebsite, logo } }) =>
      ({ fields: { title, companyWebsite, logo: logo.map(image) } })),
  };
  assert(site.slides.length && site.posts.length && site.rooms.length, "Incomplete site data");
  await images();
  await fs.writeFile("src/generated/site.json", JSON.stringify(site));
  console.log("Prepared %d articles and %d projects", site.posts.length, site.rooms.length);
}

prepare().catch(error => {
  console.error("Content preparation failed:", error.message);
  process.exitCode = 1;
});
