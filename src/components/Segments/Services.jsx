import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { homeServices } from "../../content/homeContent";
import { centerCrop, limitWidth } from "../../utils/responsiveCloudinaryImage";

const { src: fabric, height } = homeServices.backgroundImage;
const fabricSizes = {
  "--fabric-wide": `url("${fabric}")`,
  "--fabric-desktop": `url("${limitWidth(fabric, 1920)}")`,
  "--fabric-tablet": `url("${centerCrop(fabric, 1600, height)}")`,
  "--fabric-mobile": `url("${centerCrop(fabric, 900, height)}")`,
};

const FabricSection = ({ children }) => {
  const section = useRef(null);

  useEffect(() => {
    const element = section.current;
    const reveal = () => element.removeAttribute("data-defer-background");
    if (!window.IntersectionObserver) {
      reveal();
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        reveal();
        observer.disconnect();
      }
    }, { rootMargin: "700px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={section}
      id="services"
      className="section-full p-t90 p-b50 overlay-wraper bg-top-center bg-parallax tm-facts-wrap"
      data-stellar-background-ratio="0.5"
      data-defer-background=""
      style={fabricSizes}
    >
      {children}
    </div>
  );
};

const Services = ({ showButton }) => (
  <FabricSection>
    <div className="overlay-main opacity-08 bg-black" />
    <div className="container">
      <div className="section-content">
        <div className="section-head text-left">
          <div className="row m-t30">
            <div className="section-head text-white col-lg-4 col-md-12 home-copy-offset">
              <h2 className="text-uppercase font-34">
                {homeServices.heading}
              </h2>
              <div className="wt-separator-outer">
                <div className="wt-separator bg-white" />
              </div>
            </div>

            <div className="col-lg-8 col-md-9 col-sm-12 m-b40 home-copy-offset">
              {homeServices.introduction.map((paragraph) => (
                <p
                  className="text-left text-white font-weight-300"
                  key={paragraph}
                >
                  {paragraph}
                </p>
              ))}
              <p className="text-left text-white font-weight-300">
                {homeServices.servicesPageLead}{" "}
                <Link
                  className="link-style font-14 text-uppercase"
                  to="/services"
                >
                  Services
                </Link>{" "}
                page.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="section-content circle-block-outer" data-toggle="tab-hover">
        <div className="row">
          <div className="col-md-6 col-sm-12 m-b30">
            {homeServices.leftItems.map((item) => (
              <div
                className="wt-icon-box-wraper right p-a20 m-b50 text-white"
                data-target={`#tab${item.counter}`}
                data-toggle="tab"
                key={item.counter}
              >
                <div className="icon-content">
                  <h3 className="wt-tilte text-uppercase">{item.title}</h3>
                  <p className="font-15">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="col-md-6 col-sm-12 m-b30">
            {homeServices.rightItems.map((item) => (
              <div
                className="wt-icon-box-wraper left p-a20 m-b50 text-white"
                data-target={`#tab${item.counter}`}
                data-toggle="tab"
                key={item.counter}
              >
                <div className="icon-content">
                  <h3 className="wt-tilte text-uppercase">{item.title}</h3>
                  <p className="font-14">{item.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="col-sm-12 home-copy-offset">
            <h2 className="text-brownish">Locations We Serve</h2>
            <ul className="locations-inline-list text-white font-18 font-weight-300">
              {homeServices.locations.map((location) => (
                <li key={location}>{location}</li>
              ))}
            </ul>
          </div>

          {showButton && (
            <div className="col-sm-12 m-tb30 text-center">
              <Link
                to="/services"
                className="btn-half2 site-button button-lg font-weight-600 font-30 m-tb15 text-right"
              >
                <span>Services</span>
                <em />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  </FabricSection>
);

export default Services;
