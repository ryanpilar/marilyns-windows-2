// Work on a versioned upload URL only. Retain every crop, offset and gravity
// in order. Apply format and quality once when creating a new derivative.
const UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)((?:[^/]+\/)*?)(v\d+\/.+)$/;
const WIDTHS = [360, 480, 640, 800, 1000, 1280, 1600, 2000];

function variant(src, actions) {
  const match = src?.match(UPLOAD);
  if (!match) return src;
  const [, prefix, transforms, asset] = match;
  const crop = transforms.split("/").map(step =>
    step.split(",").filter(part => part !== "f_auto" && part !== "q_auto").join(",")
  ).filter(Boolean);
  return prefix + [...crop, ...actions, "f_auto", "q_auto", asset].join("/");
}

export function limitWidth(src, width) {
  return variant(src, ["c_limit,w_" + width]);
}

export function centerCrop(src, width, height) {
  return variant(src, ["c_crop,g_center,w_" + width + ",h_" + height]);
}

export function responsiveSource({ src, width }, sizes = "100vw", maxWidth = 2000) {
  if (!UPLOAD.test(src) || !Number.isInteger(width) || width <= 0) return {};

  // A limit resize cannot upscale. Include the exact cap even for unusual crops.
  const cap = Math.min(width, maxWidth);
  const candidates = [...WIDTHS.filter(w => w < cap), cap].map(w => {
    const url = w === width ? src : limitWidth(src, w);
    return url + " " + w + "w";
  });
  return { srcSet: candidates.join(", "), sizes };
}

// Local content and the prepared blog use the same delivered image record.
export function responsivePhoto({ src, width, height }, sizes, maxWidth) {
  return { src, width, height, ...responsiveSource({ src, width }, sizes, maxWidth) };
}

// The wide rendition is cropped directly from the original. Asking c_limit
// for a wider version of the standard crop would return the standard width.
export function landscapePhoto({ src, width, wide }) {
  const photo = responsiveSource({ src, width });
  if (photo.srcSet && wide?.width > width) {
    photo.srcSet += ", " + wide.src + " " + wide.width + "w";
  }
  return photo;
}
