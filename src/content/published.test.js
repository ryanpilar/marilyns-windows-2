import { blogEntries, contentfulPosts } from "./published";
import maxxZip from "./maxxZip.json";

jest.mock("../generated/blog/index.json", () => ({
  posts: [
    { fields: { slug: "older", dateCreated: "2022-01-01", blogImages: [{ src: "older.webp" }] } },
    { fields: { slug: "newer", dateCreated: "2099-01-01", blogImages: [{ src: "newer.webp" }] } },
  ],
}), { virtual: true });

jest.mock("../generated/responsive/veranda", () => ({
  src: "patio.webp", width: 1200, height: 800, srcSet: "patio-small.webp 480w, patio.webp 1200w",
}), { virtual: true });

test("a newer article takes over the feature while the local entry keeps its own URL", () => {
  expect(blogEntries.map(entry => entry.path)).toEqual([
    "/blog/post/newer", maxxZip.path, "/blog/post/older",
  ]);
  expect(blogEntries[1].image).toMatchObject({ src: "patio.webp", alt: maxxZip.imageAlt });
  expect(contentfulPosts.map(post => post.fields.slug)).toEqual(["older", "newer"]);
});
