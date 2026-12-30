import { Link } from "react-router-dom";
import ProjectCarousel from "./ProjectCarousel";

export default function LatestProjects() {
  return (
    <div
      id="work"
      className="section-full p-t90 p-lr80 latest_project-outer square_shape3 home-latest-projects"
    >
      <div className="container">
        <div className="section-content">
          <div className="section-head text-left">
            <div className="row">
              <div className="col-lg-4 col-md-12">
                <h2 className="text-uppercase font-34">Latest Projects</h2>
                <div className="wt-separator-outer">
                  <div className="wt-separator bg-black" />
                </div>
              </div>
              <div className="col-lg-8 col-md-9 col-sm-12">
                <p className="p-r30">
                  Explore our gallery of window treatment designs and discover
                  the artistry that goes into every project. From elegant
                  drapes to functional shades, we offer a range of options to
                  fit any design style. Visit the{" "}
                  <Link
                    className="link-style font-14 text-uppercase"
                    to="/gallery"
                  >
                    Gallery
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <section
        className="section-content gallery-related-cards"
        aria-label="Latest projects gallery cards"
      >
        <ProjectCarousel />
      </section>

      <div className="section-content m-t20 m-b40">
        <Link
          to="/gallery"
          className="btn-half site-button button-lg font-30 m-tb15 text-right"
        >
          <span>Gallery</span>
          <em />
        </Link>
      </div>
    </div>
  );
}
