const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const sharp = require("sharp");
const { compileArticle, validateMetadata } = require("./blog");

test("article markup preserves headings, line breaks, emphasis and styled lists", async () => {
  const html = await compileArticle("## Title\n\n> A **line**<br>with *emphasis*\n\n1. One\n\n2. Two");
  assert.match(html, /^<h2>Title<\/h2>/);
  assert.match(html, /<blockquote class="blockquote">/);
  assert.match(html, /<b>line<\/b><br>with <i>emphasis<\/i>/);
  const item = JSDOM.fragment(html).querySelector("ol.list-num-count.m-tb40.m-lr20 > li.p-tb10 > p");
  assert.equal(item.textContent, "One");
});

test("a soft break separates words even between two inline elements", async () => {
  const html = await compileArticle("**Light**\n*control*");
  assert.match(JSDOM.fragment(html).textContent, /^Light\s+control$/);
});

test("posts require an author for attribution", () => {
  const metadata = {
    title: "Guide", descriptiveTitle: "Guide", metaDescription: "Description", blogSummary: "Summary",
    dateCreated: "2026-01-01", updatedAt: "2026-01-01", images: [{ src: "photo.jpg", width: 1, height: 1 }],
  };
  for (const blogAuthor of [undefined, "  "]) {
    assert.throws(() => validateMetadata({ ...metadata, blogAuthor }, "guide"), /Missing blogAuthor for guide/);
  }
  validateMetadata({ ...metadata, blogAuthor: "Author" }, "guide");
});

test("the compiler keeps safe links and rejects unsupported article markup", async () => {
  assert.match(await compileArticle("[Blog](/blog)"), /href="\/blog"/);
  await assert.rejects(compileArticle("A <script>example</script>"), /Unsupported article tag/);
  await assert.rejects(compileArticle('<p onclick="example">Text</p>'), /Unsupported attribute/);
  await assert.rejects(compileArticle('<a href="javascript:example">Text</a>'), /Invalid article link/);
  await assert.rejects(compileArticle("   "), /Empty article/);
});

async function photoFixture(t, name) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "blog-test-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const folder = path.join(root, "assets/blog", name);
  await fs.mkdir(folder, { recursive: true });
  return { root, folder };
}

test("a single original generates responsive WebPs refreshed on replacement", async t => {
  const { root, folder } = await photoFixture(t, "sunbrella-seating");
  const markdown = "Text\n\n![Patio](/assets/blog/sunbrella-seating/original.jpg)";
  const variant = path.join(folder, "generated/360.webp");
  for (const background of ["white", "black"]) {
    await sharp({ create: { width: 450, height: 300, channels: 3, background } })
      .jpeg().toFile(path.join(folder, "original.jpg"));
    const image = JSDOM.fragment(await compileArticle(markdown, root)).querySelector("p + img");
    assert.equal(image.width, 450);
    assert.equal(image.height, 300);
    assert.equal(image.getAttribute("loading"), "lazy");
    assert.equal(image.getAttribute("decoding"), "async");
    assert.equal(image.src, "/assets/blog/sunbrella-seating/original.jpg");
    assert.equal(image.srcset, "/assets/blog/sunbrella-seating/generated/360.webp 360w, /assets/blog/sunbrella-seating/generated/450.webp 450w");
    assert.deepEqual((await fs.readdir(path.join(folder, "generated"))).sort(), ["360.webp", "450.webp"]);
    const [pixel] = await sharp(await fs.readFile(variant)).raw().toBuffer();
    assert.equal(pixel, background === "white" ? 255 : 0);
  }
  await assert.rejects(compileArticle("Text\n\n![Bad](/elsewhere/photo.jpg)"), /Invalid blog photo/);
});

test("a rotated original keeps its displayed dimensions while generated WebPs stop at 2000px", async t => {
  const { root, folder } = await photoFixture(t, "rotated");
  await sharp({ create: { width: 600, height: 2400, channels: 3, background: "white" } })
    .withMetadata({ orientation: 6 }).jpeg().toFile(path.join(folder, "original.jpg"));
  const html = await compileArticle("Photo\n\n![Window](/assets/blog/rotated/original.jpg)", root);
  const image = JSDOM.fragment(html).querySelector("img");
  assert.equal(image.width, 2400);
  assert.equal(image.height, 600);
  assert.match(image.srcset, /generated\/2000.webp 2000w$/);
  const largest = await sharp(await fs.readFile(path.join(folder, "generated/2000.webp"))).metadata();
  assert.equal(largest.width, 2000);
  assert.equal(largest.height, 500);
});
