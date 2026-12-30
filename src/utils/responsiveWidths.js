const widths = [360, 480, 640, 800, 1000, 1280, 1600, 2000];

// Neither provider should upscale. Include the exact cap for unusual crops.
export default function responsiveWidths(width, maxWidth = 2000) {
  const cap = Math.min(width, maxWidth);
  return [...widths.filter(w => w < cap), cap];
}
