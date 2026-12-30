import { Link, useLocation } from "react-router-dom";
import { banners } from "../../content/banners";
import { designProcess } from "../../content/published";
import { suppliers } from "../../content/suppliers";

import SEO from "../Segments/SEO";
import Header3 from "../Common/Header3";
import Banner from "./../Segments/Banner";
import Service from "./../Segments/Service";
import Service2 from "../Segments/Service2";
import ClientsLogo from "../Segments/ClientsLogo";
import FAQ from "../Segments/FAQ";
import Footer from "../Common/Footer";
import { SEO_IMAGES } from "../../content/seoImages";

const Services = () => {

  const cononicalLocation = useLocation();

  return (
    <>
      <SEO
        title={`Custom Window Treatment Services in Milton | Marilyn's Windows`}
        description={`Explore custom drapery, blinds, shades, shutters and soft furnishings, with consultation, handcrafted production and professional installation across Halton.`}
        location={ cononicalLocation.pathname }
        robots={'index, follow'}
        image={SEO_IMAGES.services}
        imageAlt="Elegant dining room with custom emerald drapery and fitted shutters"
        breadcrumbs={[
          {name: "Home", path: "/"},
          {name: "Services", path: "/services"},
        ]}
      />

      <Header3 />

      <main className="page-content">
        <Banner
          heading="Services"
          title="Our Services"
          titleTag="div"
          titleDecorative={true}
          pagename="Services"
          bgimage={banners.services.src}
          posLeft={true}
          // posRight={true}
        />


        <div className="container">
          <div className="max-mid-container">
            {/* BREADCRUMB ROW */}
            <div className="p-t20">
              <div>
                <ul className="wt-breadcrumb breadcrumb-style-2">
                  <li>
                    <Link to={"/"}>Home</Link>
                  </li>
                  <li>Services</li>
                </ul>
              </div>
            </div>
            {/* BREADCRUMB ROW END */}
          </div>
        </div>

        <Service2 />

        <Service process={designProcess} />

        <ClientsLogo content={suppliers} supplierList={true} />

        <FAQ />
      </main>

      <Footer />
    </>
  );
};

export default Services;
