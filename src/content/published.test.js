import { blogEntries, posts } from "./published";
import maxxZip from "./maxxZip.json";
import shutters from "./shutters.json";

jest.mock("../generated/blog/index.json", () => ({
  posts: [
    { slug: "older", dateCreated: "2022-01-01", images: [{ src: "older.webp" }] },
    { slug: "newer", dateCreated: "2099-01-01", images: [{ src: "newer.webp" }] },
  ],
}), { virtual: true });

jest.mock("../generated/responsive/veranda", () => ({
  src: "patio.webp", width: 1200, height: 800, srcSet: "patio-small.webp 480w, patio.webp 1200w",
}), { virtual: true });

test("a newer article takes over the feature while the local entry keeps its own URL", () => {
  expect(blogEntries.map(entry => entry.path)).toEqual([
    "/blog/post/newer", maxxZip.path, "/blog/post/" + shutters.slug, "/blog/post/older",
  ]);
  expect(blogEntries[1].image).toMatchObject({ src: "patio.webp", alt: maxxZip.imageAlt });
  expect(posts.map(post => post.slug)).toEqual(["newer", shutters.slug, "older"]);
});
