const { SitemapStream, streamToPromise } = require("sitemap");
const { gzipSync } = require("node:zlib");
const { writeFileSync } = require("node:fs");
const { posts, rooms } = require("./src/generated/site.json");

module.exports = async function writeSitemap(hostname, paths) {
  const entries = new Map();
  for (const { fields, sys } of posts) {
    entries.set("/blog/post/" + fields.slug, {
      lastmod: sys.updatedAt, img: fields.blogImages.map(image => ({ url: image.secure_url })),
    });
  }
  for (const { fields, sys } of rooms) {
    entries.set("/gallery/room/" + fields.slug, {
      lastmod: sys.updatedAt, img: [{ url: fields.largeImage[0].secure_url }],
    });
  }

  const stream = new SitemapStream({ hostname });
  const result = streamToPromise(stream);
  for (const url of paths) stream.write({ url, ...entries.get(url) });
  stream.end();
  const xml = await result;
  writeFileSync("build/sitemap.xml", xml);
  writeFileSync("build/sitemap.xml.gz", gzipSync(xml));
};
