import AboutImage from "./AboutImage";

const AboutImages = ({ images, className = "wt-post-media clearfix m-b30" }) => (
  <div className={className}>
    <div className="row">
      <div className=" ">
        {images.map(image => (
          <AboutImage image={image} key={image.src} />
        ))}
      </div>
    </div>
  </div>
);

export default AboutImages;
