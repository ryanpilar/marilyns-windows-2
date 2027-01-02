// Run manually after replacing a photo. Downloads images but never rewrites data.
// node scripts/check-content-images.mjs reading-room
// node scripts/check-content-images.mjs              (all local collections)
import { measureImage } from "./image-dimensions.js";
import { readdir, readFile } from "node:fs/promises";
import { projects } from "../src/content/gallery/index.js";
import { aboutImages } from "../src/content/about.js";
import { alternateImages } from "../src/content/alternateImages.js";
import { banners } from "../src/content/banners.js";
import { homeAbout, homeAboutSecondary, homeServices } from "../src/content/homeContent.js";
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
  if (image.wide) add(label + ".wide", image.wide);
}

for (const project of projects) {
  if (slug && slug !== project.slug) continue;
  register(project.slug, project.image);
  add(project.slug + ".thumbnail", project.image.thumbnail);
}
if (slug && !checks.size) throw new Error(`Unknown project: ${slug}`);

if (!slug) {
  const blog = "src/content/blog";
  const load = async file => JSON.parse(await readFile(blog + "/" + file, "utf8"));
  add("shutters", (await load("../shutters.json")).images[0]);
  for (const [label, photo] of Object.entries(await load("banners.json"))) add(label, photo);
  for (const folder of await readdir(blog, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    const { images } = await load(folder.name + "/metadata.json");
    images.forEach((photo, index) => add(folder.name + "[" + index + "]", photo));
  }
  add("homeAbout.image", homeAbout.image);
  add("homeAboutSecondary.image", homeAboutSecondary.image);
  add("homeServices.backgroundImage", homeServices.backgroundImage);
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
    const { width, height } = await measureImage(src);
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
