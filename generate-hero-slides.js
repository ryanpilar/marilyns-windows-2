const cleanText = (value) =>
  typeof value === "string" ? value.trim() : "";

const usableImageDescription = (value) => {
  const text = cleanText(value);
  return text.length >= 8 ? text : "";
};

const serializeSlide = (entry) => {
  const image = entry.fields.cloudinaryImage?.[0];

  if (!image?.secure_url) {
    return null;
  }

  const context = image.context?.custom || {};
  const alt =
    usableImageDescription(context.alt) ||
    "Marilyn's Windows custom window treatments";

  return {
    id: entry.sys.id,
    updatedAt: entry.sys.updatedAt,
    src: image.secure_url,
    width: image.width || 2000,
    height: image.height || 1200,
    alt,
    caption: usableImageDescription(context.caption),
    dataPin: usableImageDescription(context.dataPin),
  };
};

module.exports = serializeSlide;
