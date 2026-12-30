// Run against the canonical host or a deploy preview built from the same snapshot.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { JSDOM } = require("jsdom");

const live = "https://www.marilynswindows.com";
const read = file => fs.readFileSync("build/" + file, "utf8");

async function verify() {
  assert(process.argv[2], "Usage: npm run check-delivery -- https://your-preview-host");
  const { origin, hostname, protocol } = new URL(process.argv[2]);
  const local = ["localhost", "127.0.0.1"].includes(hostname);
  assert(local || protocol === "https:", "Use HTTPS for hosted deployments");
  const preview = !local && origin !== live;
  async function request(path, status, contentType, method = "GET") {
    const r = await fetch(origin + path, { method, redirect: "manual", signal: AbortSignal.timeout(20000) });
    assert.equal(r.status, status, method + " " + path + " returned " + r.status + " " + (r.headers.get("location") || ""));
    if (contentType) assert.match(r.headers.get("content-type") || "", contentType, path);
    if (!local && status === 200 && contentType) {
      assert.equal(/\bnoindex\b/i.test(r.headers.get("x-robots-tag") || ""), preview, "X-Robots-Tag on " + path);
    }
    return r;
  }

  const sitemap = await (await request("/sitemap.xml", 200, /xml/i)).text();
  const paths = xml => Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]).sort();
  assert.deepEqual(paths(sitemap), paths(read("sitemap.xml")), "Sitemap must match local build");
  for (const file of ["robots.txt", "llms.txt", "llms-full.txt"]) {
    const text = await (await request("/" + file, 200, /text\/plain/i)).text();
    assert.equal(text.trim(), read(file).trim(), file + " differs from build");
  }
  const pages = paths(sitemap).map(url => new URL(url).pathname);
  const assets = new Set();
  const room = pages.find(url => url.startsWith("/gallery/room/"));
  const post = pages.find(url => url.startsWith("/blog/post/"));
  for (const [alias, target] of [
    ["/index.html", "/"], ["/Services", "/services"], ["/services.html", "/services"],
    ...["/services", "/maxx-zip-exterior-roller-shades", room, post].map(url => [url + "/", url]),
  ]) {
    for (const method of ["GET", "HEAD"]) {
      const r = await request(alias + "?source=check", 301, null, method);
      assert.equal(new URL(r.headers.get("location"), origin).href, origin + target + "?source=check");
      await r.body?.cancel();
    }
  }
  for (const prefix of ["/", "/blog/post/", "/gallery/room/", "/static/js/"]) {
    const missing = prefix + "mw-audit-missing-1229" + (prefix === "/static/js/" ? ".js" : "");
    const r = await request(missing, 404);
    if (missing.endsWith(".js")) { await r.body?.cancel(); continue; }
    const { document } = new JSDOM(await r.text()).window;
    assert.match(document.querySelector('meta[name="robots"]')?.content || "", /noindex/);
    assert(!document.querySelector('[rel="canonical"]'));
  }
  for (const path of [...pages, "/privacy", "/terms", "/services?source=check"]) {
    const r = await request(path, 200, /text\/html/i);
    const { window } = new JSDOM(await r.text());
    const doc = window.document;
    const route = path.split("?")[0];
    assert.equal(doc.querySelectorAll("main h1").length, 1, path);
    assert.equal(doc.querySelector('link[rel="canonical"]')?.href, live + route, path);
    const robots = doc.querySelector('meta[name="robots"]')?.content;
    assert.equal(robots, pages.includes(route) ? "index, follow" : "noindex, follow", path);
    assert.equal(!!doc.querySelector('meta[name="preview"]'), preview, path);
    for (const element of doc.querySelectorAll('link[rel="stylesheet"], script[src]')) {
      const file = element.getAttribute("href") || element.getAttribute("src");
      if (file.startsWith("/static/")) assets.add(file);
    }
    if (pages.includes(route)) assert.equal(doc.querySelectorAll('script[type="application/ld+json"]').length, 1);
    window.close();
  }
  if (!local) {
    const { files } = require("../build/asset-manifest.json");
    for (const key of ["main.js", "main.css"]) assert(assets.has(files[key]), key + " differs from build");
    assert([...assets].some(file => file.startsWith("/static/css/theme.")), "Missing optimized theme");
    for (const path of assets) {
      assert(fs.existsSync("build" + path), "Unexpected asset " + path);
      const asset = await request(path, 200);
      assert.match(asset.headers.get("content-type") || "", path.endsWith(".css") ? /css/i : /javascript/i, path);
      const cache = asset.headers.get("cache-control") || "";
      assert.match(cache, /immutable/i, path);
      assert.match(cache, /max-age=31536000/, path);
      assert.doesNotMatch(cache, /max-age=0\b/, path);
      await asset.body?.cancel();
    }
    console.log("Verified immutable cache headers on %d stylesheets and scripts.", assets.size);
  }
  console.log("Verified %d public routes, legal pages, aliases, misses and discovery files on %s.", pages.length, origin);
  if (local) console.log("Hosted cache and robots headers require a deploy preview or production URL.");
}

verify().catch(error => {
  console.error(error.message.slice(0, 800));
  process.exitCode = 1;
});
