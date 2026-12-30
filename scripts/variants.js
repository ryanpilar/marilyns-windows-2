const fs = require("node:fs/promises");
const path = require("node:path");
const sharp = require("sharp");

// Measure the displayed orientation and never upscale a source.
module.exports = async function variants(file, output, sizes, options = {}) {
  const { prefix = "", includeLargest = false, maxWidth = Infinity, quality = 78 } = options;
  // Keep Sharp's file cache from locking the original on Windows.
  const input = sharp(await fs.readFile(file));
  const { width, height } = (await input.metadata()).autoOrient;
  const largest = Math.min(width, maxWidth);
  const widths = sizes.filter(w => w < largest);
  if (includeLargest) widths.push(largest);
  await fs.mkdir(output, { recursive: true });
  for (const size of widths) {
    const filename = path.join(output, prefix + size + ".webp");
    await input.clone().autoOrient().resize(size).webp({ quality }).toFile(filename);
  }
  return { width, height, widths };
};
