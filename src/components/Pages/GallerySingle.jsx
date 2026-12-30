import { useParams, NavLink } from "react-router-dom";
import { projects } from "../../content/gallery";
import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import NotFound from "./NotFound";
import SEO from "../Segments/SEO";
import Header3 from "../Common/Header3";
import LatestProjects2 from "../Segments/LatestProjects2";
import Footer from "../Common/Footer";

const GallerySingle = () => {
  const { slug } = useParams();
  const project = projects.find(item => item.slug === slug);
  if (!project) return <NotFound />;

  const { title, description, metaDescription, image } = project;
  const path = "/gallery/room/" + slug;
  return (
    <>
      <SEO
        title={`Gallery | ${title}`}
        description={metaDescription || description}
        location={path}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
          { name: title, path },
        ]}
        image={image.src}
        imageAlt={image.alt}
      />

      <Header3 />
      <main>
        <div className="page-content gallery-single-page">
          <div className="">
            <div className="container">
              <div className="" />
            </div>

            <div className="container">
              <div className="p-t20 m-r20 m-b10">
                <nav aria-label="Breadcrumb">
                  <ul className="wt-breadcrumb breadcrumb-style-2">
                    <li><NavLink to={"/"}>Home</NavLink></li>
                    <li><NavLink to={"/gallery"}>Gallery</NavLink></li>
                    <li>{title}</li>
                  </ul>
                </nav>
              </div>
              <div className="">
                <div className="section-content ">
                  <div
                    className="section-full p-t0 p-b40 tm-work-wrap text-center"
                    width={image.width}
                    height={image.height}
                  >
                    <img
                      src={image.src}
                      {...responsivePhoto(image.src, "(min-width: 1200px) 1170px, 100vw")}
                      fetchpriority="high"
                      alt={image.alt}
                      data-caption={image.caption}
                      data-pin-description={image.dataPin}
                      width={image.width}
                      height={image.height}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container p-lr10 gallery-single-content-gutter">
          <div className="">
            <div id="gallery-single-work" className="section-full p-t10 latest_project-outer">
              <div className="" />
              <div className="section-head text-left">
                <div className="row">
                  <div className="col-md-7 col-lg-7">
                    <div className="">
                      <h1 className="text-uppercase font-34">{title}</h1>
                      <div className="wt-separator-outer">
                        <div className="wt-separator bg-black" />
                      </div>
                    </div>
                    <div className="">
                      <p className="p-r30 gallery-single-description">{description}</p>
                    </div>
                  </div>
                </div>
                <div className="row" />
              </div>
            </div>
          </div>
        </div>
        <div className="container p-lr10 gallery-single-mobile-gutter">
          <div className="">
            <div
              style={{
                width: "100%",
                height: "5px",
                borderBottom: "2px solid lightgrey",
              }}
            />
          </div>
        </div>
        <div className="page-content">
          <LatestProjects2
            excludedSlug={slug}
            sectionClassName="gallery-single-related-spacing"
            outerContainerClassName="p-lr10 gallery-single-mobile-gutter"
          />
        </div>
      </main>
      <Footer />
    </>
  );
};

export default GallerySingle;
