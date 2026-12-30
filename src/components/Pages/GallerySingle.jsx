import { useParams, NavLink } from "react-router-dom";
import { rooms } from "../../content/published";
import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import NotFound from "./NotFound";
import SEO from "../Segments/SEO";
import Header3 from "../Common/Header3";
import LatestProjects2 from "../Segments/LatestProjects2";
import Footer from "../Common/Footer";

const GallerySingle = () => {
  const { slug } = useParams();
  const imageData = rooms.find(room => room.fields.slug === slug);
  if (!imageData) return <NotFound />;
  const { cardTitle, cardDescription, metaDescription, largeImage } = imageData.fields;
  const photo = largeImage[0];
  const { alt } = photo.context.custom;
  const path = "/gallery/room/" + slug;
  return (
    <>
      <SEO
        title={`Gallery | ${cardTitle}`}
        description={metaDescription || cardDescription}
        location={path}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Gallery", path: "/gallery" },
          { name: cardTitle, path },
        ]}
        image={photo.secure_url}
        imageAlt={alt}
      />

      <Header3 />
      <main>
      <div className="page-content gallery-single-page">
        <div className="">
          <div className="container">
            <div className="">
            </div>
          </div>

          <div className="container">
              {/* BREADCRUMB ROW START*/}
              <div className="p-t20 m-r20 m-b10">
                  <nav aria-label="Breadcrumb">
                      <ul className="wt-breadcrumb breadcrumb-style-2">
                          <li>
                              <NavLink to={"/"}>Home</NavLink>
                          </li>
                          <li>
                              <NavLink to={"/gallery"}>Gallery</NavLink>
                          </li>
                          {imageData && <li>{imageData.fields.cardTitle}</li>}

                      </ul>
                  </nav>
              </div>
            <div className="">

              {/* IMG CONTENT START */}
              <div className="section-content ">
                <>
                  {imageData && (
                    <>
                      <div
                        className="section-full p-t0 p-b40 tm-work-wrap text-center"
                        width={2000}
                        height={1200}
                      >
                        <img
                          src={photo.secure_url}
                          {...responsivePhoto(photo.secure_url, "(min-width: 1200px) 1170px, 100vw")}
                          fetchpriority="high"
                          alt={
                            imageData.fields.largeImage[0]?.context?.custom?.alt
                          }
                          data-caption={
                            imageData.fields.largeImage[0]?.context?.custom
                              ?.caption
                          }
                          data-pin-description={
                            imageData.fields.largeImage[0]?.context?.custom
                              ?.dataPin
                          }
                          width={2000}
                          height={1200}
                        />
                      </div>
                    </>
                  )}
                </>
              </div>
              {/* IMG CONTENT END  */}
            </div>
          </div>
        </div>
      </div>

      <div className="container p-lr10 gallery-single-content-gutter">
        <>
          <div className="">
            <div id="gallery-single-work" className="section-full p-t10 latest_project-outer">
              <div className=""></div>

              {/* TITLE HEADING AND PARAGRAPH START */}
              <div className="section-head text-left">
                {imageData && (
                  <>
                    <div className="row">
                      <div className="col-md-7 col-lg-7">
                        <div className="">
                          <h1 className="text-uppercase font-34">
                            {imageData.fields.cardTitle}
                          </h1>
                          <div className="wt-separator-outer">
                            <div className="wt-separator bg-black" />
                          </div>
                        </div>
<div className="">
  <p className="p-r30 gallery-single-description">
    {imageData.fields.cardDescription}
  </p>
</div>
                      </div>
                    </div>
                    <div className="row"></div>
                  </>
                )}
              </div>
              {/* HEADING AND PARAGRAPH END */}

            </div>
          </div>
        </>
      </div>
      <div className="container p-lr10 gallery-single-mobile-gutter">
        <div className="">
          <div
            style={{
              width: "100%",
              height: "5px",
              borderBottom: "2px solid lightgrey",
            }}
          ></div>
        </div>
      </div>

      {/* OTHER GALLERY SUGGESTION (CAROUSEL) */}
      {imageData && (
        <div className="page-content">
          <LatestProjects2
            excludedSlug={slug}
            sectionClassName="gallery-single-related-spacing"
            outerContainerClassName="p-lr10 gallery-single-mobile-gutter"
          />
        </div>
      )}

      </main>
      <Footer />
    </>
  );
};

export default GallerySingle;
