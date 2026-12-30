import { limitWidth, responsiveSource } from "../../utils/responsiveCloudinaryImage";

const SliderSingle = ({
  slide,
  isPriority,
  shouldLoad,
  onLoadComplete,
}) => {
  if (!shouldLoad) {
    return <div className="hero-carousel__image-placeholder" aria-hidden="true" />;
  }

  return (
    <img
      className="hero-carousel__image"
      src={limitWidth(slide.src, 1920)}
      {...responsiveSource(slide)}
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
  );
};

export default SliderSingle;
