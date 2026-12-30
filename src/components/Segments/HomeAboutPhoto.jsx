import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";

const sizes = "(min-width: 1200px) 645px, (min-width: 992px) 526px, (min-width: 768px) 710px, calc(100vw - 40px)";

export default function HomeAboutPhoto({ image }) {
  return (
    <div className="ow-img wt-img-effect zoom-slow home-about-static-image">
      <img
        {...responsivePhoto(image, sizes)}
        alt={image.alt}
        data-pin-description={image.dataPin}
        data-caption={image.caption}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
