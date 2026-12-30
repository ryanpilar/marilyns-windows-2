import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import React from "react";

export const BannerBackgroundImage = ({ image }) => {
  if (!image?.src) {
    return null;
  }

  const background = (
    <img
      className="banner-background-image"
      {...responsivePhoto(image)}
      alt=""
      aria-hidden="true"
      loading="eager"
      fetchpriority="high"
    />
  );
  if (!image.webp) return background;
  return (
    <picture>
      <source type="image/webp" srcSet={image.webp} sizes={image.sizes} />
      {background}
    </picture>
  );
};

const Banner = ({
  bgimage,
  title,
  posLeft,
  posRight,
  titleTag = "h1",
  titleDecorative = false,
}) => {
  const TitleTag = titleTag;

  return (
    <>
      <div
        className="wt-bnr-inr overlay-wraper"
      >
        <BannerBackgroundImage image={bgimage} />
        {/* <div className="overlay-main bg-black opacity-04 " /> */}
        <div className="overlay-main" />
        <div
          className={`container ${posLeft ? `flex-bottom-left` : ""} ${
            posRight ? `flex-bottom-right` : ""
          }`}
        >
          {title && (
            <>
              <div
                className={`${posLeft ? "text-left" : ""} ${
                  posRight ? "text-right" : ""
                }`}
              >
                <TitleTag
                  className="text-white hatton text-uppercase one-word-per-line banner-main-title m-b5 p-b5"
                  aria-hidden={titleDecorative ? "true" : undefined}
                >
                  {title}
                </TitleTag>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Banner;
