import { Link } from "react-router-dom";
import ProjectCarousel from "./ProjectCarousel";

export default function RelatedProjects({ excludedSlug }) {
  return (
    <div id="related-gallery-work" className="section-full p-t90 square_shape3 gallery-single-related-spacing">
      <div className="container p-lr10 gallery-single-mobile-gutter">
        <div className="">
          <div className="section-content">
            <div className="section-head text-left gallery-related-title">
              <div className="row">
                <div className="col-lg-4 col-md-12">
                  <h2 className="text-uppercase font-34">More From The Gallery</h2>
                  <div className="wt-separator-outer">
                    <div className="wt-separator bg-black" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="gallery-related-cards">
          <div className="section-content">
            <ProjectCarousel excludedSlug={excludedSlug} />
            <div className="section-content m-t20 m-b40">
              <Link to="/gallery" className="site-button black button-app m-r15 m-b15 ">
                <span className="text-center">Visit My Gallery</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
