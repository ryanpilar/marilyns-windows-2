const fs = require("node:fs/promises");
const sharp = require("sharp");

const cacheFile = "node_modules/.cache/blog-image-sizes.json";

async function readCache() {
  try {
    return JSON.parse(await fs.readFile(cacheFile, "utf8"));
  } catch (error) {
    // A clean install or interrupted cache write should just trigger measurement.
    if (error.code === "ENOENT" || error instanceof SyntaxError) return {};
    throw error;
  }
}

async function measureImage(src) {
  const url = new URL(src);
  if (url.origin !== "https://res.cloudinary.com" || !/^\/[^/]+\/image\/upload\//.test(url.pathname)) {
    throw new Error("Expected a public Cloudinary upload: " + src);
  }
  const response = await fetch(url, {
    headers: { Accept: "image/webp,image/*,*/*;q=0.8" },
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} for ${src}`);
  const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  return metadata.autoOrient;
}

// Contentful reports the original file's dimensions. Cache the delivered
// dimensions by the full versioned URL, including every crop and resize.
async function measureBlogImages(images) {
  const cache = await readCache();
  const urls = [...new Set(images.map(image => image.src))];
  const sizes = {};
  for (let i = 0; i < urls.length; i += 4) {
    await Promise.all(urls.slice(i, i + 4).map(async src => {
      const { width, height } = cache?.[src] || {};
      if (/\/v\d+\//.test(src) && [width, height].every(n => Number.isInteger(n) && n > 0)) {
        sizes[src] = { width, height };
        return;
      }
      try {
        sizes[src] = await measureImage(src);
      } catch (error) {
        throw new Error(`Cannot measure blog image ${src} (${error.message})`);
      }
    }));
  }
  for (const image of images) Object.assign(image, sizes[image.src]);
  await fs.mkdir("node_modules/.cache", { recursive: true });
  await fs.writeFile(cacheFile, JSON.stringify(sizes));
}

module.exports = { measureImage, measureBlogImages };
