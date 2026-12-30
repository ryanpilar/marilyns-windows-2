import { centerCrop, landscapePhoto, responsiveSource } from "../../utils/responsiveCloudinaryImage";

// Keep the original focal point. At each breakpoint the intermediate crop
// is at least as wide as the widest possible hero at its 700px minimum height.
function cropSource(slide, ratio, sizes) {
  const width = Math.min(slide.width, Math.ceil(slide.height * ratio));
  const src = centerCrop(slide.src, width, slide.height);
  return { width, height: slide.height, ...responsiveSource({ src, width }, sizes) };
}

const SliderSingle = ({ slide, isPriority, shouldLoad, onLoadComplete }) => {
  if (!shouldLoad) {
    return <div className="hero-carousel__image-placeholder" aria-hidden="true" />;
  }

  return (
    <picture className="hero-carousel__picture">
      <source
        media="(max-width: 460px)"
        {...cropSource(slide, 2 / 3, "(max-height: 770px) 467px, calc(66.67vh - 46.67px)")}
      />
      <source
        media="(min-width: 461px) and (max-width: 980px)"
        {...cropSource(slide, 1.4, "(max-height: 790px) 980px, calc(140vh - 126px)")}
      />
      <source media="(min-width: 981px)" {...landscapePhoto(slide)} />
      <img
        className="hero-carousel__image"
        src={slide.src}
        alt={slide.alt || ""}
        data-caption={slide.caption || undefined}
        data-pin-description={slide.dataPin || undefined}
        loading="eager"
        fetchpriority={isPriority ? "high" : "low"}
        decoding="async"
        width={slide.width}
        height={slide.height}
        draggable="false"
        onLoad={onLoadComplete}
        onError={onLoadComplete}
      />
    </picture>
  );
};

export default SliderSingle;
