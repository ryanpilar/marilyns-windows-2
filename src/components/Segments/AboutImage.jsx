import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import { useState } from "react";

const AboutImage = ( {image} ) => {

  const [blackOpacity, setBlackOpacity] = useState({
    isHover: false,
  });

  const handleHover = () => {
    setBlackOpacity({ isHover: !blackOpacity.isHover });
  };

  return (
    <div className="col-lg-6 col-md-6 col-sm-12">
    <div className="add-box-shadow p-a10 m-a10">
      <div className="portfolio-item wt-img-effect ">
        <div
          className={blackOpacity.isHover ? "" : "wt-img-black-bg"}
          onMouseEnter={handleHover}
          onMouseLeave={handleHover}
        >
          <div className={blackOpacity.isHover ? "" : "img-opacity"}>
            <img
              {...responsivePhoto(image, "(min-width: 1200px) 515px, (min-width: 992px) 415px, (min-width: 768px) 680px, calc(100vw - 70px)")}
              loading="lazy"
              decoding="async"
              alt={image.alt}
              data-pin-description={image.dataPin}
              data-caption={image.caption}
            />
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};

export default AboutImage;
