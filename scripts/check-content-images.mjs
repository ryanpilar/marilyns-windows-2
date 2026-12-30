// Run manually after replacing a photo. Downloads images but never rewrites data.
// node scripts/check-content-images.mjs reading-room
// node scripts/check-content-images.mjs              (all local collections)
import sharp from "sharp";
import { projects } from "../src/content/gallery/index.js";
import { aboutImages } from "../src/content/about.js";
import { alternateImages } from "../src/content/alternateImages.js";
import { banners } from "../src/content/banners.js";
import { heroSlides } from "../src/content/heroSlides.js";
import { designProcessImages } from "../src/content/services.js";
import { suppliers } from "../src/content/suppliers.js";

const slug = process.argv[2];
const checks = new Map();
let skipped = 0;

function add(label, image) {
  if (!image?.src || new URL(image.src).origin !== "https://res.cloudinary.com") {
    throw new Error(`${label} needs a Cloudinary URL`);
  }
  const uses = checks.get(image.src) ?? [];
  uses.push({ label, width: image.width, height: image.height });
  checks.set(image.src, uses);
}

function register(label, image) {
  add(label, image);
  add(label + ".original", image.original);
}

for (const project of projects) {
  if (slug && slug !== project.slug) continue;
  register(project.slug, project.image);
  add(project.slug + ".thumbnail", project.image.thumbnail);
}
if (slug && !checks.size) throw new Error(`Unknown project: ${slug}`);

if (!slug) {
  for (const supplier of suppliers) register(supplier.title, supplier.image);
  for (const [section, group] of Object.entries({
    aboutImages, banners, heroSlides, designProcessImages, alternateImages,
  })) {
    for (const [key, value] of Object.entries(group)) {
      const images = Array.isArray(value) ? value : [value];
      for (const [index, image] of images.entries()) {
        if (group === alternateImages && image.available === false) {
          skipped++;
          continue;
        }
        register(`${section}.${key}[${index}]`, image);
      }
    }
  }
}

async function verify([src, uses]) {
  try {
    const response = await fetch(src, {
      headers: { Accept: "image/webp,image/*,*/*;q=0.8" },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    // Account for photos whose orientation is stored in EXIF.
    const { width, height } = metadata.autoOrient;
    for (const use of uses) {
      if (use.width !== width || use.height !== height) {
        console.error(`${use.label} stores ${use.width}×${use.height}, received ${width}×${height}`);
        process.exitCode = 1;
      }
    }
  } catch (error) {
    console.error(uses.map(use => use.label).join(", "), error.message);
    process.exitCode = 1;
  }
}

const entries = [...checks];
for (let i = 0; i < entries.length; i += 4) {
  await Promise.all(entries.slice(i, i + 4).map(verify));
}
console.log(`Checked ${checks.size} unique URLs. Unavailable alternates skipped: ${skipped}.`);
