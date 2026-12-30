import "./Gallery22.css";
import "../Common/GalleryCards.css";
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { banners } from "../../content/banners";
import { projects } from "../../content/gallery";
import useMasonry from "../../utils/useMasonry";

import SEO from "../Segments/SEO";
import Header3 from "../Common/Header3";
import Banner from "../Segments/Banner";
import Footer from "../Common/Footer";

const Gallery22 = () => {
  const [openCards, setOpenCards] = useState({});
  const [activeFilter, setActiveFilter] = useState("*");
  const filters = [
    { label: "Bed", filter: ".Bedroom" },
    { label: "Bath", filter: ".Bathroom" },
    { label: "Dine", filter: ".Dining" },
    { label: "Kitchen", filter: ".Kitchen" },
    { label: "Living", filter: ".Living" },
    { label: "Office", filter: ".Office" },
  ];
  const filterTabs = [{ label: "All", filter: "*" }, ...filters];

  const cononicalLocation = useLocation();

  const grid = useMasonry(activeFilter);

  const toggleCardOverlay = (slug) => {
    setOpenCards((previous) => ({
      ...previous,
      [slug]: !previous[slug],
    }));
  };

  const closeCardOverlay = (event, slug) => {
    event.preventDefault();
    event.stopPropagation();
    const card = event.currentTarget.closest(".gallery-click-overlay-card");
    setOpenCards((previous) => ({
      ...previous,
      [slug]: false,
    }));
    if (card) {
      card.focus();
    }
  };

  const handleFilterTabKeyDown = (event, index) => {
    const horizontalKeys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!horizontalKeys.includes(event.key)) {
      return;
    }

    event.preventDefault();

    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % filterTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + filterTabs.length) % filterTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = filterTabs.length - 1;
    }

    const nextFilter = filterTabs[nextIndex].filter;
    setActiveFilter(nextFilter);

    window.requestAnimationFrame(() => {
      const nextTab = document.getElementById(`gallery-filter-tab-${nextIndex}`);
      if (nextTab) {
        nextTab.focus();
      }
    });
  };

  return (
    <>
      <SEO
        title={`Gallery | A Collection of Marilyn's Beautiful Custom Window Treatment Designs`}
        description={`Bedroom curtain ideas. Window coverings for patio doors. Living room drapery ideas. Light filtering curtains and blackout blinds. Outdoor curtain ideas.`}
        location={cononicalLocation.pathname}
        robots={'index, follow'}
        image={projects[0].image.src}
        imageAlt={projects[0].image.alt}
        breadcrumbs={[
          {name: "Home", path: "/"},
          {name: "Gallery", path: "/gallery"},
        ]}
      />

      <Header3 />

      <main className="page-content gallery-index">
        <Banner
          title={`Marilyn's Gallery`}
          pagename="Gallery"
          bgimage={banners.gallery}
          posLeft={true}
          // posRight={true}
        />

          <section
            className="section-full p-t5 p-b90 tm-work-wrap  "
            aria-labelledby="gallery-intro-title"
          >
            <div className="container">
              <div className="container">
                <div className="">
                  {/* BREADCRUMB ROW START*/}
                  <div className="p-t20 m-r20">
                    <div>
                      <ul className="wt-breadcrumb breadcrumb-style-2">
                        <li>
                          <NavLink to={"/"}>Home</NavLink>
                        </li>
                        <li>Gallery</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="row">
                  <div className="col-lg-8 col-md-9 col-sm-12">
                    {/* TITLE START */}
                    <div className="section-head text-left text-black p-t20">
                      <h2
                        id="gallery-intro-title"
                        className="text-uppercase font-34"
                      >
                        Explore Our Collection of Beautiful Drapes, Blinds, and
                        Other Unique Works
                      </h2>
                      <div className="wt-separator-outer">
                        <div className="wt-separator bg-black" />
                      </div>
                    </div>
                    {/* TITLE END */}

                    <p className="p-r30">
                      We invite you to take a closer look at our portfolio and
                      appreciate the level of quality and attention to detail
                      that goes into each of our projects.
                    </p>
                    <p className="p-r30">
                      From modern minimalism to classic elegance, our designs
                      are tailored to suit the unique needs and preferences of
                      each client.
                    </p>
                  </div>
                </div>
                {/* PAGINATION START */}
                <div className="filter-wrap p-b50 p-t10">
                  <ul
                    className="masonry-filter link-style  text-uppercase "
                    role="tablist"
                    aria-label="Filter gallery items by room type"
                  >
                    {filterTabs.map((item, index) => {
                      const isActive = activeFilter === item.filter;
                      return (
                      <li
                        key={index}
                        role="presentation"
                        className={isActive ? "active" : ""}
                      >
                        <button
                          id={`gallery-filter-tab-${index}`}
                          role="tab"
                          type="button"
                          data-filter={item.filter}
                          className={index === 0 ? "font-30 " : undefined}
                          aria-label={`Show ${item.label.toLowerCase()} items`}
                          aria-selected={isActive}
                          aria-controls="gallery-grid"
                          tabIndex={isActive ? 0 : -1}
                          onKeyDown={(event) =>
                            handleFilterTabKeyDown(event, index)
                          }
                          onClick={() => setActiveFilter(item.filter)}
                        >
                          {item.label}
                        </button>
                      </li>
                    )})}
                  </ul>
                </div>
                {/* PAGINATION END */}
              </div>
            </div>

            {/* GALLERY CONTENT START */}
            <section
              id="gallery-grid"
              ref={grid}
              role="tabpanel"
              aria-labelledby={`gallery-filter-tab-${filterTabs.findIndex(
                (tab) => tab.filter === activeFilter
              )}`}
              className="portfolio-wrap mfp-gallery work-grid clearfix "
              aria-label="Gallery items"
            >
              <div className="container-fluid ">
                <div className="row m-lr10 " role="list">
                  {projects.map(project => (
                    <div
                      key={project.slug}
                      role="listitem"
                      className={`${project.filter} masonry-item col-lg-3 col-md-6 col-sm-6 m-b30 `}
                    >
                      <div className="add-box-shadow p-a5">
                        <div
                          className="wt-img-effect wt-img-black-bg gallery-click-overlay-card"
                          onClick={() => toggleCardOverlay(project.slug)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              toggleCardOverlay(project.slug);
                            }
                          }}
                          role="button"
                          tabIndex={0}
                          aria-label={`Toggle details for ${project.title}`}
                        >
                          <div className="img-opacity ">
                            <img
                              src={project.image.thumbnail.src}
                              alt={project.image.alt}
                              loading="lazy"
                              decoding="async"
                              fetchpriority="low"
                              data-caption={project.image.caption}
                              data-pin-description={project.image.dataPin}
                              width={project.image.thumbnail.width}
                              height={project.image.thumbnail.height}
                            />
                          </div>
                          <div
                            className={`overlay-bx-2 gallery-click-overlay${
                              openCards[project.slug] ? " is-open" : ""
                            }`}
                            aria-hidden={!openCards[project.slug]}
                            inert={openCards[project.slug] ? undefined : ""}
                          >
                            <div className="line-amiation">
                              <div className="text-white font-weight-300 p-a40">
                                <button
                                  type="button"
                                  className="gallery-click-overlay-close"
                                  aria-label="Close card details"
                                  onClick={(event) =>
                                    closeCardOverlay(event, project.slug)
                                  }
                                >
                                  <span
                                    className="gallery-click-overlay-close-icon"
                                    aria-hidden="true"
                                  ></span>
                                </button>
                                <h3 className="gallery-click-overlay-title text-white font-20 letter-spacing-1 text-uppercase">
                                  {project.title}
                                </h3>
                                <p className="gallery-click-overlay-description">
                                  {project.description}
                                </p>
                                <NavLink
                                  to={`/gallery/room/${project.slug}`}
                                  className="gallery-click-overlay-see-more"
                                  onClick={(event) => event.stopPropagation()}
                                >
                                  View Project
                                  <span className="sr-only">
                                    : {project.title}
                                  </span>
                                </NavLink>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
            {/* GALLERY CONTENT END */}
          </section>
      </main>

      <Footer />
    </>
  );
};

export default Gallery22;
