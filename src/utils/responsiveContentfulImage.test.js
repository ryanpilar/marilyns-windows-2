import responsiveContentfulImage from "./responsiveContentfulImage";

const url = "//images.ctfassets.net/space/photo/image.jpg";
const photo = { url, details: { image: { width: 5472, height: 3648 } } };

test("article photos preserve layout and fallback with capped WebP sources", () => {
  const props = responsiveContentfulImage(photo, "100vw");
  expect(props).toMatchObject({ src: "https:" + url, sizes: "100vw", width: 5472, height: 3648 });
  expect(props.srcSet.split(", ").pop()).toBe("https:" + url + "?w=2000&fm=webp 2000w");
  expect(responsiveContentfulImage({ url, details: { image: { width: 301 } } }).srcSet)
    .toBe("https:" + url + "?w=301&fm=webp 301w");
});

test("do not transform unknown sources, existing transformations or missing dimensions", () => {
  for (const file of [{ url }, { ...photo, url: url + "?fit=fill" }, { ...photo, url: "/local.png" }]) {
    expect(responsiveContentfulImage(file).srcSet).toBeUndefined();
  }
});
