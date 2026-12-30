const { SitemapStream, streamToPromise } = require("sitemap");
const { gzipSync } = require("node:zlib");
const { writeFileSync } = require("node:fs");

module.exports = async function writeSitemap(hostname, paths, projects, posts) {
  const entries = new Map();
  for (const { path, updatedAt, images } of posts) {
    entries.set(path, {
      lastmod: updatedAt, img: images.map(image => ({ url: image.src })),
    });
  }
  for (const { path, image, updatedAt } of projects) {
    entries.set(path, {
      lastmod: updatedAt, img: [{ url: image.src }],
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
