const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { PurgeCSS } = require("purgecss");
const esbuild = require("esbuild");

// Keep one shared cascade across client-side navigations. The React sources
// also cover states that never appear in the prerendered HTML, e.g. form errors.
module.exports = async function buildStyles(pages) {
  const styles = await new PurgeCSS().purge({
    content: [
      { raw: [...pages.values()].join("\n"), extension: "html" },
      "src/components/**/*.{js,jsx}",
    ],
    css: ["public/assets/css/bootstrap.min.css", "public/assets/css/style.css"],
    safelist: ["active", "in", "open", "collapsed", "collapsing", "has-child",
      "nav-active", "submenu-toogle", "fa-angle-right", /^is-/],
    dynamicAttributes: ["aria-expanded", "aria-selected", "aria-hidden", "disabled"],
  });
  // Rebase relative font and background URLs before moving into /static/css.
  const source = styles.map(style => style.css).join("\n")
    .replace(/url\((["']?)\.\.\//g, "url($1/assets/");
  const { code } = await esbuild.transform(source, { loader: "css", minify: true });
  const hash = createHash("sha256").update(code).digest("hex").slice(0, 12);
  const href = "/static/css/theme." + hash + ".css";
  fs.writeFileSync("build" + href, code);
  return href;
};
