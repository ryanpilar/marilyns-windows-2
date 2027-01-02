const fs = require("node:fs");
const { gunzipSync } = require("node:zlib");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const blogIndex = require("../src/generated/blog/index.json");
const shutters = require("../src/content/shutters.json");
const posts = [...blogIndex.posts, shutters];
const maxxZip = require("../src/content/maxxZip.json");

const origin = "https://www.marilynswindows.com";
const read = path => fs.readFileSync("build/" + path, "utf8");
const xml = read("sitemap.xml");
const routes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => {
  const url = new URL(match[1]);
  assert.equal(url.origin, origin);
  return url.pathname;
});
const legal = ["/terms", "/privacy"];
const redirects = read("_redirects");
const index = read("llms.txt");
const reference = read("llms-full.txt");
const all = (doc, selector) => [...doc.querySelectorAll(selector)];
const compact = value => value.trim().replace(/\s+/g, " ");
const titles = new Set(), descriptions = new Set(), documents = new Map();
const edges = new Map();
assert.equal(new Set(routes).size, routes.length);
assert(!xml.includes("/undefined"), "Invalid sitemap image");
assert.equal(gunzipSync(fs.readFileSync("build/sitemap.xml.gz")).toString(), xml);
assert.equal((read("robots.txt").match(/^Sitemap:.+$/gm) || []).join(), "Sitemap: " + origin + "/sitemap.xml");
assert(!redirects.match(/^\/\*\s+\/index\.html/m), "SPA fallback masks missing paths");
assert(!read("_headers").includes("/*\n  Cache-Control: public, max-age=0"));
assert.match(read("_headers"), /\/static\/\*\s+Cache-Control: public, max-age=31536000, immutable/);

for (const route of [...routes, ...legal, "/404"]) {
  const url = origin + route;
  const dom = new JSDOM(read(route === "/" ? "index.html" : route.slice(1) + ".html"), { url });
  const doc = dom.window.document;
  documents.set(route, doc);
  const one = selector => {
    const found = all(doc, selector);
    assert.equal(found.length, 1, route + " expected exactly one " + selector);
    return found[0];
  };
  one("main");
  for (const script of all(doc, "script[src]")) {
    const { pathname } = new URL(script.src);
    assert(pathname.startsWith("/static/js/") && fs.existsSync("build" + pathname),
      route + " missing fingerprinted script " + pathname);
  }
  const bodies = all(doc, 'script[src^="/static/js/article-"]');
  if (route.startsWith("/blog/post/")) {
    assert.equal(bodies.length, 1, route);
    assert(bodies[0].src.includes("/article-" + route.split("/").pop() + "."), route);
  } else {
    assert.equal(bodies.length, 0, route + " unexpectedly includes article data");
  }
  one('link[rel="stylesheet"][href^="/static/css/theme."]');
  for (const link of all(doc, 'link[rel="stylesheet"]')) {
    const { pathname } = new URL(link.href);
    assert(pathname.startsWith("/static/css/") && fs.existsSync("build" + pathname),
      route + " missing fingerprinted stylesheet " + pathname);
  }
  assert(compact(one("h1").textContent), route + " empty H1");
  assert(one("title").textContent.trim(), route + " missing title");
  const robots = one('meta[name="robots"]').content;
  if (route !== "/404" && route !== "/") {
    assert(redirects.split("\n").includes(route + " " + route + ".html 200!"), route + " missing rewrite");
  }
  if (route === "/404" || legal.includes(route)) {
    assert.match(robots, /\bnoindex\b/);
    assert(!routes.includes(route));
    if (route === "/404") assert(!doc.querySelector('link[rel="canonical"], script[type="application/ld+json"]'));
    else {
      assert.equal(one('link[rel="canonical"]').href, url);
      assert.equal(one('meta[property="og:url"]').content, url);
    }
    continue;
  }
  assert.equal(robots, "index, follow");
  assert.equal(one('link[rel="canonical"]').href, url);
  assert.equal(one('meta[property="og:url"]').content, url);
  if (route === "/" || route === maxxZip.path || route === "/blog/post/" + shutters.slug) {
    const hero = one(".hero-carousel__image, .maxx-zip-hero__image, [data-article-hero]");
    const sources = hero.closest("picture")?.querySelectorAll("source") || [hero];
    const hints = all(doc, 'link[rel="preload"][as="image"]');
    assert.equal(hints.length, sources.length);
    assert(hints.length > 0, "Missing hero image preload");
    sources.forEach((source, i) => {
      assert(source.srcset && source.sizes, "Missing responsive image data");
      assert.equal(hints[i].getAttribute("media"), source.getAttribute("media"));
      assert.equal(hints[i].getAttribute("imagesrcset"), source.srcset);
      assert.equal(hints[i].getAttribute("imagesizes"), source.sizes);
    });
  }
  const social = one('meta[property="og:image"]').content;
  assert(social.startsWith("https://"));
  assert.equal(one('meta[name="twitter:image"]').content, social);
  assert(one('meta[property="og:image:alt"]').content.length > 2, route);
  const description = one('meta[name="description"]').content;
  assert(description.trim() && !descriptions.has(description), route + " duplicate or empty description");
  assert(!titles.has(doc.title), route + " duplicate title");
  descriptions.add(description);
  titles.add(doc.title);
  const nodes = JSON.parse(one('script[type="application/ld+json"]').textContent)["@graph"];
  if (route === maxxZip.path) {
    const service = nodes.find(n => n["@type"] === "Service" && n.url === url);
    const article = nodes.find(n => n["@type"] === "BlogPosting");
    const page = nodes.find(n => n["@id"] === url);
    assert(service?.serviceType && service.description === maxxZip.serviceDescription);
    assert.equal(service.isRelatedTo["@id"], maxxZip.manufacturerUrl);
    assert.equal(service.provider["@id"], origin + "/#business");
    assert.equal(page.mainEntity["@id"], article["@id"]);
    assert.equal(article.about["@id"], service["@id"]);
    assert.equal(article.author["@id"], service.provider["@id"]);
    assert.equal(article.headline, compact(one("article h1").textContent));
    assert.equal(article.image[0], social);
    assert.equal(one('meta[property="og:type"]').content, "article");
    assert(one("#how-it-works").textContent.includes(maxxZip.definition));
    assert.match(one("#sizing-example").textContent, /up to 20 feet wide/);
    for (const file of [index, reference]) {
      assert(file.includes(maxxZip.definition) && file.includes(service.description));
      for (const id of ["how-it-works", "specifications", "consultation"]) {
        assert(file.includes("(" + url + "#" + id + ")"), "Missing Maxx-Zip reference to " + id);
      }
    }
  }
  assert(nodes.some(n => n["@type"] === "LocalBusiness" && n.telephone && n.address));
  assert(nodes.some(n => n["@id"] === url && n.isPartOf["@id"] === origin + "/#website"), route);
  if (route !== "/") {
    const trail = nodes.find(n => n["@type"] === "BreadcrumbList").itemListElement;
    assert.equal(trail.at(-1).item, url);
    assert(trail.every(item => routes.includes(new URL(item.item).pathname)));
    if (route === maxxZip.path || route.startsWith("/blog/post/")) {
      const parents = [["Home", origin + "/"], ["Blog", origin + "/blog"]];
      const links = all(one('nav[aria-label="Breadcrumb"]'), "a");
      assert.deepEqual(links.map(a => [compact(a.textContent), a.href]), parents, route);
      assert.deepEqual(trail.slice(0, -1).map(item => [item.name, item.item]), parents, route);
    }
  }
  if (route.startsWith("/blog/post/")) {
    const article = nodes.find(n => n["@type"] === "BlogPosting");
    assert.equal(compact(article.headline), compact(one("article h1").textContent));
    const entry = posts.find(post => "/blog/post/" + post.slug === route);
    assert.equal(article.dateModified, entry.updatedAt);
    assert.equal(article.datePublished, entry.dateCreated);
    assert.equal(article.image[0], entry.images[0].src);
    assert(entry.blogAuthor?.trim(), "Missing blog author for " + route);
    assert.equal(article.author.name, entry.blogAuthor);
    assert.equal(one("article time").dateTime, article.datePublished);
    if (entry.slug === shutters.slug) {
      assert(index.includes("(" + url + ")"));
      const topics = all(doc, '.shutter-index a[href^="#"]');
      assert(topics.length, "Missing shutters guide navigation");
      for (const topic of topics) {
        const target = one(topic.hash);
        assert(reference.includes("(" + url + topic.hash + ")"));
        assert(reference.includes(compact(target.querySelector("h2").textContent)));
      }
    }
    assert(reference.includes("[" + compact(article.headline) + "](" + url + ") — " + description),
      "Incorrect article reference " + route);
  }
  const ids = all(doc, "[id]").map(el => el.id);
  assert.equal(ids.length, new Set(ids).size, route + " duplicate IDs");
  let level = 0;
  for (const h of all(doc, "main h1, main h2, main h3, main h4, main h5, main h6")) {
    const next = Number(h.tagName[1]);
    assert(next <= level + 1, route + " heading jump " + h.textContent);
    level = next;
  }
  for (const image of all(doc, "img")) {
    assert(image.hasAttribute("alt") && image.width && image.height && image.getAttribute("src"), route);
    for (const file of [image.src, ...image.srcset.split(", ").map(src => src.split(" ")[0])]) {
      if (file.startsWith(origin + "/static/") || file.startsWith("/static/") ||
          file.startsWith(origin + "/assets/blog/") || file.startsWith("/assets/blog/")) {
        assert(fs.existsSync("build" + file.replace(origin, "")), "Missing image " + file);
      }
    }
  }
  assert(reference.includes("(" + url + ")"), route + " missing from long reference");
  if (!route.includes("/", 1)) assert(index.includes("(" + url + ")"));
}

for (const [route, doc] of documents) {
  const targets = new Set();
  for (const a of all(doc, "a[href]")) {
    const link = new URL(a.href);
    if (link.origin !== origin) continue;
    const target = documents.get(link.pathname);
    assert(target, route + " broken link " + a.href);
    if (link.hash) assert(target.getElementById(link.hash.slice(1)), route + " missing anchor " + link.hash);
    if (routes.includes(link.pathname)) targets.add(link.pathname);
  }
  edges.set(route, targets);
}
const reached = new Set(["/"]);
for (let i = 0; i < 2; i++) for (const url of [...reached]) {
  for (const next of edges.get(url)) reached.add(next);
}
for (const route of routes) {
  assert(reached.has(route), route + " not within two links of home");
}

const projectPaths = routes.filter(route => route.startsWith("/gallery/room/"));
const galleryLinks = all(documents.get("/gallery"), "#gallery-grid a[href^='/gallery/room/']");
assert(projectPaths.length, "No gallery routes in the sitemap");
assert.deepEqual(galleryLinks.map(link => link.pathname), projectPaths, "Gallery and sitemap order differ");
for (const url of projectPaths) {
  const description = documents.get(url).querySelector(".gallery-single-description");
  assert(description && compact(description.textContent), "Missing project description " + url);
  assert(compact(reference).includes(compact(description.textContent)), "Missing project reference " + url);
}
const blog = documents.get("/blog");
const ordered = all(blog, "main .link-container a").map(link => link.pathname);
assert.equal(new Set(ordered).size, ordered.length, "Duplicate blog entry");
assert(ordered.includes(maxxZip.path), "Missing Maxx-Zip guide");
const articles = ordered.filter(url => url.startsWith("/blog/post/"));
assert.deepEqual(articles, routes.filter(url => url.startsWith("/blog/post/")), "Blog and sitemap order differ");
assert.equal(articles.length, posts.length, "Missing blog article");
const dates = articles.map(url => Date.parse(documents.get(url).querySelector("article time").dateTime));
assert(dates.every((date, index) => index === 0 || date <= dates[index - 1]), "Out-of-order blog article");
assert.equal(blog.querySelector(".news-listing .post-title a").pathname, ordered[0], "Featured post");
for (const path of ["/blog", ...ordered]) {
  const excluded = path === "/blog" ? ordered[0] : path;
  const links = all(documents.get(path), ".embla-related-blog .post-title a");
  assert.deepEqual(links.map(link => link.pathname).sort(), ordered.filter(url => url !== excluded).sort(),
    path + " must link to all other entries exactly once in More From Marilyn");
}
assert(edges.get("/services").has(maxxZip.path), "Missing Maxx-Zip link on Services");
assert(!routes.includes("/blog/post" + maxxZip.path), "Duplicate Maxx-Zip article route");
const product = documents.get(maxxZip.path);
for (const el of all(product, ".maxx-zip-fact-strip dt, .maxx-zip-fact-strip dd, #how-it-works h3, #how-it-works p:not(.maxx-zip-kicker)")) {
  assert(reference.includes(compact(el.textContent)), "Missing Maxx-Zip detail " + el.textContent);
}
assert.equal(all(product, "table caption").length, 2);
for (const row of all(product, "tbody tr")) {
  const cells = Array.from(row.cells, cell => compact(cell.textContent));
  assert(reference.includes("| " + cells.join(" | ") + " |"), "Missing product row " + cells[0]);
}
for (const el of all(product, ".maxx-zip-swatch__label span, details summary, details p, .maxx-zip-spec-notes p, .maxx-zip-guide-list dd, #sizing-example p:not(.maxx-zip-kicker), #consultation li p")) {
  assert(reference.includes(compact(el.textContent)), el.textContent);
}
const questions = all(documents.get("/services"), "#faq .acod-content li");
assert(questions.length > 0);
for (const el of questions) assert(reference.includes(compact(el.textContent)));
for (const el of all(documents.get("/services"), "#workroom-overview p")) {
  assert(reference.includes(compact(el.textContent)));
}
for (const file of [reference, index]) {
  assert(!/undefined|\[object Object\]|<html|localhost|access_token|drafts\./i.test(file));
  for (const [, href] of file.matchAll(/\]\((https:[^)]+)\)/g)) {
    const url = new URL(href);
    if (url.origin !== origin || url.pathname === "/llms-full.txt") continue;
    assert(routes.includes(url.pathname), href);
    if (url.hash) assert(documents.get(url.pathname).getElementById(url.hash.slice(1)), href);
  }
}
console.log("Verified %d public pages, legal pages, 404, links, structured data, sitemap and AI references.", routes.length);
