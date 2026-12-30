export const normalizeAltText = (alt, fallback) => {
  const cleaned = (alt || "").trim();
  if (cleaned.length < 3) {
    return fallback;
  }
  return cleaned;
};
