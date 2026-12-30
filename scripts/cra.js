const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const esbuild = require("esbuild");

// Use CRA's emitted URLs on both sides of hydration, including responsive sources.
async function loadRenderer() {
  const { files } = require("../build/asset-manifest.json");
  const outfile = "node_modules/.cache/marilyn-render.cjs";
  await esbuild.build({
    entryPoints: ["scripts/entry.jsx"], bundle: true, platform: "node",
    packages: "external", outfile, jsx: "automatic",
    loader: { ".js": "jsx", ".css": "empty" },
    plugins: [{
      name: "cra-images",
      setup(build) {
        build.onLoad({ filter: /\.(webp|jpg|png)$/ }, ({ path: filename }) => {
          const url = files["static/media/" + path.basename(filename)];
          assert(url, "Missing CRA image " + filename);
          return { contents: "module.exports = " + JSON.stringify(url) };
        });
      },
    }],
  });
  return require(path.resolve(outfile));
}

// CRA's asset manifest omits dependencies shared by async chunks. Use the
// complete webpack groups so direct visits get all CSS even without JavaScript.
function routeAssets() {
  const filename = "build/bundle-stats.json";
  const { namedChunkGroups } = JSON.parse(fs.readFileSync(filename, "utf8"));
  fs.unlinkSync(filename);
  return chunks => {
    const assets = new Set();
    for (const name of chunks) {
      const group = namedChunkGroups[name];
      assert(group, "Missing route chunk " + name);
      for (const asset of group.assets) assets.add(asset.name);
    }
    return [...assets].map(file => {
      assert(fs.existsSync("build/" + file), "Missing route asset " + file);
      if (file.endsWith(".css")) return `<link rel="stylesheet" href="/${file}">`;
      if (file.endsWith(".js")) return `<script defer src="/${file}"></script>`;
      return "";
    }).join("");
  };
}

module.exports = { loadRenderer, routeAssets };
