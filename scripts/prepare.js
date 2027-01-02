const fs = require("node:fs/promises");
const variants = require("./variants");
const contactBanner = require("../src/content/contactBanner.json");
const { prepareBlog, articlePhoto } = require("./blog");

async function generateResponsiveImages() {
  const output = "src/generated/responsive";
  async function variantsFor(name, file, sizes, includeLargest = false) {
    const prefix = name + "-";
    const { width, height, widths } = await variants(file, output, sizes, { prefix, includeLargest });
    const sources = widths.map(size => `require('./${prefix}${size}.webp') + ' ${size}w'`);
    return { width, height, srcSet: "[" + sources.join(", ") + "].join(', ')" };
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

  const shutters = {};
  for (const view of ["kitchen", "detail", "bedroom", "bathroom"]) {
    shutters[view] = await articlePhoto(`/assets/blog/shutters-${view}/original.jpg`);
  }
  await fs.writeFile(output + "/shutters.json", JSON.stringify(shutters));
}

async function prepare() {
  const [count] = await Promise.all([prepareBlog(), generateResponsiveImages()]);
  console.log("Prepared %d local blog articles and responsive images", count);
}

prepare().catch(error => {
  console.error("Content preparation failed:", error.message);
  process.exitCode = 1;
});
