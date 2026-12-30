import responsiveWidths from "./responsiveWidths";

// Only transform unmodified Contentful photos. Keep the original URL as fallback.
export default function responsiveContentfulImage(file, sizes) {
  const { width, height } = file?.details?.image || {};
  const src = file?.url?.replace(/^\/\/images\.ctfassets\.net\//, "https://images.ctfassets.net/");
  const original = { src, width, height };
  if (!/^https:\/\/images\.ctfassets\.net\/[^?#]+\.(?:jpe?g|png|webp)$/i.test(src)
    || !Number.isInteger(width) || width <= 0) return original;

  return {
    ...original,
    sizes,
    srcSet: responsiveWidths(width).map(w => `${src}?w=${w}&fm=webp ${w}w`).join(", "),
  };
}
