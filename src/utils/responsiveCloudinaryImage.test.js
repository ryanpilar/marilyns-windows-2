import { centerCrop, landscapePhoto, limitWidth, responsivePhoto, responsiveSource } from "./responsiveCloudinaryImage";
import { heroSlides } from "../content/heroSlides";

const upload = "https://res.cloudinary.com/example/image/upload/";
const crop = upload + "c_fill,g_center,h_500,q_auto,w_800,x_83,y_885/f_auto/q_auto/v123/shade.webp";

test("local blog images retain the generated candidates and take the card's display size", () => {
  const photo = { src: "p.webp", srcSet: "small.webp 480w, p.webp 800w", width: 800, height: 520 };
  expect(responsivePhoto({ ...photo, alt: "Patio" }, "360px")).toEqual({ ...photo, sizes: "360px" });
});

test("keeps the crop and offsets before resizing and applies delivery options once", () => {
  expect(limitWidth(crop, 480)).toBe(
    upload + "c_fill,g_center,h_500,w_800,x_83,y_885/c_limit,w_480/f_auto/q_auto/v123/shade.webp"
  );
});

test("keeps the supplied dimensions and does not leak image metadata into the markup", () => {
  const record = { src: crop, width: 800, height: 500, original: { width: 2400, height: 3207 } };
  const props = responsivePhoto(record, "650px", 1000);
  expect(props).toMatchObject({ src: crop, width: 800, height: 500, sizes: "650px" });
  expect(props.srcSet.split(", ").map(entry => entry.split(" ")[1])).toEqual(["360w", "480w", "640w", "800w"]);
  expect(props.srcSet.endsWith(crop + " 800w")).toBe(true);
  expect(props).not.toHaveProperty("original");
});

test("uses the measured width after chained resizes and retains URL encoding", () => {
  const src = upload + "c_fill,w_1200,h_750/c_limit,w_600/v123/white%20shutters.webp";
  const props = responsivePhoto({ src, width: 600, height: 375 });
  expect(props).toMatchObject({ src, width: 600, height: 375 });
  expect(props.srcSet.split(", ").map(entry => entry.split(" ")[1])).toEqual(["360w", "480w", "600w"]);
  expect(props.srcSet).toContain("c_fill,w_1200,h_750/c_limit,w_600/c_limit,w_360/f_auto/q_auto/v123/white%20shutters.webp");
});

test("respects smaller original images and never changes unrelated hosts", () => {
  const src = upload + "f_auto/q_auto/v123/narrow.png";
  expect(responsivePhoto({ src, width: 220, height: 132 }).srcSet).toBe(src + " 220w");
  const local = { src: "/assets/photo.png", width: 800, height: 500 };
  expect(responsivePhoto(local, "50vw")).toEqual(local);
  expect(responsiveSource({ src: "https://example.org/res.cloudinary.com/v123/test.jpg", width: 800 })).toEqual({});
  expect(responsiveSource({ src })).toEqual({});
  expect(responsiveSource({ src: upload + "unversionedv123/test.jpg", width: 800 })).toEqual({});
});

test("keeps narrower hero crops inside the current slide and does not upscale", () => {
  for (const slide of heroSlides) {
    const width = Math.ceil(slide.height * 2 / 3);
    const portrait = centerCrop(slide.src, width, slide.height);
    const { srcSet } = responsiveSource({ src: portrait, width });
    expect(srcSet).toContain("c_crop,g_center,w_" + width + ",h_" + slide.height + "/c_limit,w_360");
    expect(srcSet.endsWith(portrait + " " + width + "w")).toBe(true);
    expect(responsivePhoto(slide).srcSet).not.toContain("2560w");
  }
});

test("only a separately verified large crop can advertise 2560 pixels", () => {
  for (const slide of heroSlides) {
    const urls = landscapePhoto(slide).srcSet.split(", ");
    expect(urls.at(-1)).toBe(slide.wide.src + " 2560w");
    expect(slide.wide.src).toContain("w_2560/");
    expect(slide.wide.src).not.toContain("c_limit");
    expect(slide.wide.width / slide.wide.height).toBeCloseTo(slide.width / slide.height);
    expect(landscapePhoto({ ...slide, wide: undefined }).srcSet).not.toContain("2560w");
  }
});
