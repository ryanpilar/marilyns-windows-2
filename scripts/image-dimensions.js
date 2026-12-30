const sharp = require("sharp");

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

module.exports = { measureImage };
