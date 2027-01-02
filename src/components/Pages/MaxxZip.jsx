import maxxZip from "../../content/maxxZip.json";
import { Link, useLocation } from "react-router-dom";

import Header3 from "../Common/Header3";
import Footer from "../Common/Footer";
import BlogBreadcrumbs from "../Common/BlogBreadcrumbs";
import { GuidePhoto, GuideSteps } from "../Common/GuideElements";
import EmblaCarousel from "../Common/EmblaCarousel";
import SEO from "../Segments/SEO";
import { RelatedBlogSection } from "../Segments/RelatedBlog";

import veranda from "../../generated/responsive/veranda";
import cornerPatioImage from "../../generated/responsive/patio-corner";
import poolPatioImage from "../../generated/responsive/pool-patio";
import eveningPatioImage from "../../generated/responsive/covered-patio";
import systemAngleImage from "../../images/maxx-zip/product/maxx-zip-system-angle.webp";
import systemFrontImage from "../../images/maxx-zip/product/maxx-zip-system-front.webp";

import {
  PRODUCT_SPECS_URL,
  applications,
  screenColours,
  popularFabrics,
  seasonalCare,
  installationSteps,
  faqGroups,
} from "../../content/maxxZipDetails";

import "./MaxxZip.css";

const benefits = [
  {
    number: "01",
    title: "Less afternoon glare",
    copy:
      "The screen filters sunlight and reduces UV exposure, so you can keep reading without moving your chair.",
  },
  {
    number: "02",
    title: "Fewer uninvited guests",
    copy:
      "When the shade is all the way down, the snug fit along both sides helps keep mosquitoes out.",
  },
  {
    number: "03",
    title: "More daytime privacy",
    copy:
      "A denser weave can soften the view in from the street, especially when it’s brighter outside than under your roof.",
  },
  {
    number: "04",
    title: "A view you can still enjoy",
    copy:
      "A more open weave lets you see more of the trees, the water or the far end of the yard through the screen.",
  },
];

const opennessRows = [
  {
    value: "1%",
    light: "Very high",
    view: "Most restricted",
    use: "Strong afternoon sun or a neighbour’s window overlooking your patio.",
  },
  {
    value: "3%",
    light: "High",
    view: "Limited",
    use: "A west-facing porch where the low sun makes it hard to read.",
  },
  {
    value: "5%",
    light: "Moderate",
    view: "Moderate",
    use: "A dining area where you’d like some shade and a view of the garden.",
  },
  {
    value: "10%",
    light: "Light",
    view: "Clearer",
    use: "A covered terrace where you’d like to keep more of the waterfront in view.",
  },
  {
    value: "15%, 25%, 40%",
    light: "Lower",
    view: "More open",
    use: "Compare these Externo-Screen fabrics if the view matters more to you than shade.",
  },
  {
    value: "36%",
    light: "Low",
    view: "Open",
    use: "Consider PetScreen® if your pets tend to scratch at the screen.",
  },
  {
    value: "40–45%",
    light: "Low",
    view: "Open",
    use: "Choose TuffScreen® for mosquitoes or the finer No-See-Um mesh for smaller insects like biting midges.",
  },
];

const operatingDimensions = [
  {
    title: "Hand crank",
    copy: "You raise and lower the shade by turning a handle at the side. It’s especially handy on a tall opening where the bottom rail would be out of reach once the shade is up.",
    minimum: "3 ft × 3 ft (36″ × 36″)",
    maximum: "12 ft × 10 ft (144″ × 120″)",
  },
  {
    title: "Cordless hand push",
    copy: "If the bottom rail stays within easy reach, you can simply pull it down to shade your seat and lift it back up when the sun moves on.",
    minimum: "3 ft × 3 ft (36″ × 36″)",
    maximum: "13 ft × 10 ft (156″ × 120″)",
  },
  {
    title: "Motorized",
    copy: "A remote lets you adjust one shade or several from your seat. If you’re building or renovating, we can plan where each motor will sit so your electrician can keep the wiring out of sight.",
    minimum: "3 ft × 3 ft (36″ × 36″)",
    maximum: "20 ft × 10 ft (240″ × 120″)",
  },
];

const MaxxZip = () => {
  const canonicalLocation = useLocation();

  return (
    <>
      <SEO
        title="Maxxmar Maxx-Zip Outdoor Roller Shades in Milton"
        description="Compare Maxxmar Maxx-Zip outdoor shades for patios, pergolas and balconies. Explore fabrics, sizes, controls and installation with Marilyn’s Windows in Milton."
        location={canonicalLocation.pathname}
        robots="index, follow"
        article={{
          headline: maxxZip.descriptiveTitle,
          description: maxxZip.blogSummary,
          image: veranda.src,
        }}
        imageAlt="Maxxmar exterior roller shades surrounding a covered pool patio"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          {
            name: "Maxx-Zip exterior shades",
            path: maxxZip.path,
          },
        ]}
      />

      <Header3 />

      <main className="maxx-zip-article">
        <MaxxZipGuide />
        <RelatedBlogSection currentPath={maxxZip.path} />
      </main>

      <Footer />
    </>
  );
};

function formatScreenNames(text) {
  return text.split(/(PetScreen|TuffScreen)®/).map((part, index) =>
    index % 2 === 1 ? (
      <strong className="text-nowrap" key={index}>{part}<sup>®</sup></strong>
    ) : part
  );
}

function GuideList({ items }) {
  return (
    <dl className="maxx-zip-guide-list">
      {items.map(({ title, copy }) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>{copy}</dd>
        </div>
      ))}
    </dl>
  );
}

function MaxxZipGuide() {
  return (
      <article className="page-content maxx-zip-page" aria-labelledby="maxx-zip-title">
        <section className="maxx-zip-hero" aria-labelledby="maxx-zip-title">
          <img
            className="maxx-zip-hero__image"
            {...veranda}
            sizes="100vw"
            alt={maxxZip.imageAlt}
            loading="eager"
            fetchpriority="high"
          />
          <div className="maxx-zip-hero__shade" />
          <div className="container maxx-zip-hero__content">
            <p className="maxx-zip-eyebrow">Maxxmar Maxx-Zip</p>
            <h1 id="maxx-zip-title" className="hatton maxx-zip-hero__title--banner">
              Maxx-Zip exterior shades,{" "}
              <br />
              built for outdoor living.
            </h1>
            <p className="maxx-zip-hero__intro">
              {maxxZip.blogSummary}
            </p>
            <div className="maxx-zip-hero__actions">
              <a
                className="maxx-zip-hero__explore"
                href="#how-it-works"
              >
                How It Works
              </a>
              <a className="maxx-zip-hero__contact" href="#fabrics">
                Screen Options
              </a>
            </div>
          </div>
        </section>

        <div className="container">
          <BlogBreadcrumbs title="Maxx-Zip exterior shades" />
        </div>

        <section className="maxx-zip-section maxx-zip-introduction">
          <div className="container">
            <div className="row maxx-zip-editorial-row">
              <div className="col-md-5 col-sm-12 maxx-zip-copy maxx-zip-copy--intro">
                <p className="maxx-zip-kicker">Retractable patio shades</p>
                <h2>Make more of your outdoor space.</h2>
                <p>
                  It’s easy to lose track of time when you’re sitting
                  outside with a good book. Then the sun dips a little
                  lower and you find yourself shifting your chair every
                  few pages to escape the glare that seems determined
                  to follow you.
                </p>
                <p>
                  Full disclosure. I love that glare. And I absolutely look
                  forward to putting my sunglasses on in those moments and
                  soaking it all up. Though I suspect there are fewer of me
                  out there than there are those who would adore a little
                  shade instead.
                </p>
              </div>
              <div className="col-md-7 col-sm-12">
                <GuidePhoto
                  image={poolPatioImage}
                  sizes="(max-width: 991px) 100vw, 600px"
                  alt="Three Maxxmar exterior shades fitted around a bright covered patio"
                />
              </div>
            </div>

            <div className="maxx-zip-note">
              <div>
                <p>
                  Sometimes this plays out when you go out for breakfast.
                  The hostess seats you at a lovely spot out on the patio,
                  and either you or the person across from you ends up getting
                  that first morning sun right in the eyes. Naturally...
                  “Shall we lower the shade? Or maybe switch tables?”
                  Don’t bother, because I’ll be the one offering to switch
                  spots with you! I don’t mind wearing my sunnies, and if
                  I’ve forgotten them, I’d happily squint while chatting
                  the morning away with my breakfast guests.
                </p>
                <p>
                  For the rest of the world, the majority who would prefer
                  not to squint, there are great options. We can fit
                  a Maxx-Zip shade, and install it along the side of your
                  home that catches that sun, so you can lower it just
                  enough to keep your favourite spots comfortable.
                  Mosquitos are out? Shade down!
                </p>
              </div>
              <div>
                <p>
                  There’s something so lovely about stepping out onto a porch,
                  patio or balcony and feeling as comfortable as you do in
                  your living room. So much of life at home happens in that
                  space between indoors and out.
                </p>
                <p>
                  When you’ve put that much care into designing your outdoor
                  space, you want the same quality and attention to detail in
                  your shades. That’s what we like about Maxx-Zip. Each shade
                  is made to fit its opening, so it looks as though it was
                  always part of the design.
                </p>
              </div>
            </div>

            <dl className="maxx-zip-fact-strip">
              <div>
                <dt>Where it fits</dt>
                <dd>Patios, pergolas, balconies and windows</dd>
              </div>
              <div>
                <dt>Screen options</dt>
                <dd>Solar, insect and heavy-duty mesh</dd>
              </div>
              <div>
                <dt>Max widths</dt>
                <dd>Up to 20 feet (motorized)</dd>
              </div>
              <div>
                <dt>Controls</dt>
                <dd>By hand or with a remote</dd>
              </div>
            </dl>

            <section className="maxx-zip-guide-block" id="applications">
              <p className="maxx-zip-kicker">Patios, pergolas and balconies</p>
              <h2>Where does <span className="text-nowrap">Maxx-Zip</span> work best?</h2>
              <GuideList items={applications} />
            </section>
          </div>
        </section>

        <section id="how-it-works" className="maxx-zip-section maxx-zip-system">
          <div className="container">
            <div className="maxx-zip-section-heading maxx-zip-section-heading--narrow">
              <p className="maxx-zip-kicker">How Maxx-Zip works</p>
              <h2>What makes a zip shade different?</h2>
              <p>
                {maxxZip.definition} As you lower it, both edges slide
                into slim tracks that hold the mesh taut. When a breeze
                picks up, you can feel it through the screen while the
                sides stay snug against the frame, closing off the gaps
                where mosquitoes could slip in.
              </p>
            </div>

            <div className="maxx-zip-system-grid">
              <figure className="maxx-zip-system-render maxx-zip-system-render--angle">
                <img
                  src={systemAngleImage}
                  alt="Angled product view of the Maxxmar Maxx-Zip headrail, screen, side channels and bottom rail"
                  width="1620"
                  height="1620"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <div className="maxx-zip-system-copy">
                <GuideSteps items={[
                  { title: "Headrail", copy: "Holds and protects the fabric when your shade is rolled up." },
                  { title: "Side tracks", copy: "Hold the fabric securely along both sides of the opening." },
                  { title: "Screen fabric", copy: "The weave affects how much sunlight gets through and how clearly you can see outside." },
                  { title: "Bottom rail", copy: "Keeps the lower edge straight as you raise and lower the shade." },
                ]} />
              </div>
            </div>
          </div>
        </section>

        <section id="outdoor-living" className="maxx-zip-benefits">
          <div className="container">
            <div className="row maxx-zip-benefits__intro">
              <div className="col-md-5 col-sm-12">
              <p className="maxx-zip-kicker maxx-zip-kicker--light">Outdoor living in Ontario</p>
                <h2>Less glare at lunch, fewer bugs at dinner.</h2>
              </div>
              <div className="col-md-6 col-md-offset-1 col-sm-12">
                <p>
                  There’s a stretch of summer in Ontario when you can
                  finish supper, clear the table and still have hours of
                  daylight ahead of you. It’s a shame to give up the porch
                  just as the mosquitoes come out.
                </p>
                <p>
                  With the screens down, you can still feel the breeze
                  and enjoy your space until dusk and beyond.
                </p>
              </div>
            </div>
            <div className="maxx-zip-benefit-grid">
              {benefits.map((benefit) => (
                <article className="maxx-zip-benefit" key={benefit.number}>
                  <span>{benefit.number}</span>
                  <h3>{benefit.title}</h3>
                  <p>{benefit.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="fabrics" className="maxx-zip-section maxx-zip-fabrics">
          <div className="container">
            <div id="fabric-openness" className="row maxx-zip-fabric-intro">
              <div className="col-md-4 col-sm-12">
                <p className="maxx-zip-kicker">Fabric openness</p>
                <h2>More shade or a clearer view?</h2>
              </div>
              <div className="col-md-6 col-md-offset-2 col-sm-12">
                <p>
                  On a screen with 5% openness, the gaps between the threads
                  make up about 5% of the fabric. A tighter 1% weave gives
                  you more shade and daytime privacy. At 10%, you’ll see
                  more of the view and let in more light.
                </p>
                <p>
                  If you’re torn between 3% and 5%, take two samples in the
                  same colour to your favourite seat when the glare bothers
                  you most. Start with 5%. If it’s still too bright, try
                  the 3% sample for a little more shade and see how the
                  view compares.
                </p>
              </div>
            </div>

            <div className="maxx-zip-table-wrap" role="region" aria-label="Fabric openness guide" tabIndex="0">
              <table className="maxx-zip-table">
                <caption className="sr-only">Maxx-Zip screen openness, sun control and outward view</caption>
                <thead>
                  <tr>
                    <th scope="col">Openness</th>
                    <th scope="col">Sun control</th>
                    <th scope="col">Outward view</th>
                    <th scope="col">When to consider it</th>
                  </tr>
                </thead>
                <tbody>
                  {opennessRows.map((row) => (
                    <tr key={row.value}>
                      <th scope="row">{row.value}</th>
                      <td>{row.light}</td>
                      <td>{row.view}</td>
                      <td>{formatScreenNames(row.use)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div id="fabric-options">
              <div className="row maxx-zip-swatch-heading">
                <div className="col-md-5 col-sm-12">
                  <p className="maxx-zip-kicker">Screen colours</p>
                  <h3 className="maxx-zip-section-title">Why dark mesh can be easier to see through.</h3>
                </div>
                <div className="col-md-6 col-md-offset-1 col-sm-12">
                  <p>
                    A black screen can be easier to see through than a
                    light grey one, even when both have the same openness.
                    Light grey threads reflect more sunlight back towards
                    you, making the weave stand out. Black threads reflect
                    less light, so you notice more of the view and less
                    of the screen.
                  </p>
                  <p>
                    Explore the colours below for a close-up look at each
                    fabric. When it comes to your view, though, there’s
                    no substitute for looking through the samples side
                    by side from your favourite spot outside.
                  </p>
                </div>
              </div>
              <GuideList items={screenColours} />
            </div>

            <EmblaCarousel
              ariaLabel="Popular Maxxmar Externo-Screen fabric swatches"
              className="maxx-zip-swatch-carousel"
              slideClassName="guide-card-slide"
              options={{ align: "start", containScroll: "trimSnaps" }}
              navigationAction={
                <Link className="maxx-zip-button" to="/contact">
                  Ask About Fabric Samples
                </Link>
              }
              showNavigation
            >
              {popularFabrics.map((fabric) => (
                <article className="guide-card" key={fabric.code}>
                  <div className="guide-card__image maxx-zip-swatch__image">
                    <img
                      src={fabric.image}
                      alt={`${fabric.colour} Externo-Screen fabric with ${fabric.openness}`}
                      width="482"
                      height="595"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="guide-card__label maxx-zip-swatch__label">
                    <p>{fabric.openness}</p>
                    <h4>{fabric.colour}</h4>
                    <span>{fabric.code}</span>
                  </div>
                </article>
              ))}
            </EmblaCarousel>
          </div>
        </section>

        <section id="specifications" className="maxx-zip-section maxx-zip-specifications">
          <div className="container">
            <div className="maxx-zip-specification-row">
              <div>
                <p className="maxx-zip-kicker">Shade sizes</p>
                <h2>How wide can one shade be?</h2>
                <p>
                  With the right fabric, a single motorized Maxx-Zip shade
                  can cover an opening up to <strong>20 feet wide</strong>.
                  The maximum width is 13 feet for a cordless shade and
                  12 feet for a hand crank.
                </p>
                <p>
                  Sometimes it’s the fabric you like best that helps
                  determine how wide your shade can be. We could cover an
                  8-foot opening with a single {formatScreenNames("TuffScreen®")} shade, for
                  example. With {formatScreenNames("PetScreen®")}, the maximum width is 94 inches,
                  just two inches shy of that same opening.
                </p>
              </div>
              <figure className="maxx-zip-system-front">
                <img
                  src={systemFrontImage}
                  alt="Front product view of a black-framed Maxxmar Maxx-Zip exterior roller shade"
                  width="1321"
                  height="1321"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>

            <section className="maxx-zip-example" id="sizing-example">
              <div>
                <h3>When Do Separate Shades Make Sense?</h3>
                <p>
                  With the right fabric, we can span an opening up to
                  20 feet wide with a single motorized shade, leaving
                  the view uninterrupted from post to post.
                </p>
              </div>
              <div>
                <p>
                  You might, however, enjoy having a little more control
                  over different parts of your outdoor space. With separate
                  shades, you can keep the afternoon sun off the dining
                  table while leaving the steps to the yard open for
                  everyone coming and going.
                </p>
                <div className="maxx-zip-example__actions">
                  <Link className="maxx-zip-button" to="/contact">Talk to Marilyn</Link>
                  <a
                    className="maxx-zip-button maxx-zip-button--outline maxx-zip-spec-link"
                    href={PRODUCT_SPECS_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                    >
                      <path d="M2.5 1.5h7l4 4v9h-11z M9.5 1.5v4h4 M5 8.5h6 M5 11h6" />
                    </svg>
                    View Product Specs
                  </a>
                </div>
              </div>
            </section>

            <section id="controls" className="maxx-zip-guide-block">
              <p className="maxx-zip-kicker">Choosing your controls</p>
              <h3 className="maxx-zip-section-title">Hand crank, cordless or motorized?</h3>
              <GuideList items={operatingDimensions} />
              <p>
                With the right fabric, a 12-foot opening gives you the
                choice of all three controls. Just one foot wider and
                you’re choosing between cordless and motorized. Beyond
                13 feet, you’ll need a motor to cover the opening with
                a single shade.
              </p>
            </section>

            <div className="maxx-zip-table-wrap maxx-zip-size-table-wrap" role="region" aria-label="Maxx-Zip operating system dimensions" tabIndex="0">
              <table className="maxx-zip-table maxx-zip-size-table">
                <caption className="sr-only">Maxx-Zip shade sizes in feet and inches, width by height</caption>
                <thead>
                  <tr>
                    <th scope="col">Control</th>
                    <th scope="col">Minimum (width × height)</th>
                    <th scope="col">Maximum (width × height)</th>
                  </tr>
                </thead>
                <tbody>
                  {operatingDimensions.map((row) => (
                    <tr key={row.title}>
                      <th scope="row">{row.title}</th>
                      <td>{row.minimum}</td>
                      <td>{row.maximum}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="maxx-zip-spec-notes" data-spec-notes="">
              <p>
                The <strong>frame</strong> comes in black only.
              </p>
              <p>
                <strong>Shades wider than 12 feet</strong> (144 inches) have
                a joint in the centre of the aluminum.
              </p>
              <p>
                We can <strong>mount the shade</strong> inside the opening
                or on the outside face of the frame.
              </p>
            </div>
          </div>

          <div className="maxx-zip-image-pause" role="group" aria-label="Maxx-Zip exterior shade installations">
            <figure>
              <img
                {...cornerPatioImage}
                sizes="(max-width: 767px) 100vw, 50vw"
                alt="Exterior roller shade over a dining patio facing the water and mountains"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Keep the view. Take the edge off the sun.</figcaption>
            </figure>
            <figure>
              <img
                {...eveningPatioImage}
                sizes="(max-width: 767px) 100vw, 50vw"
                alt="Maxxmar exterior shade lowered over a poolside dining area at dusk"
                loading="lazy"
                decoding="async"
              />
              <figcaption>Settle in for dinner with fewer mosquitoes.</figcaption>
            </figure>
          </div>
        </section>

        <section id="care" className="maxx-zip-section maxx-zip-care">
          <div className="container maxx-zip-guide-block">
            <p className="maxx-zip-kicker maxx-zip-kicker--light">Weather and maintenance</p>
            <h2>Caring for your shade through the seasons.</h2>
            <GuideList items={seasonalCare} />
          </div>
        </section>

        <section id="consultation" className="maxx-zip-section maxx-zip-consultation">
          <div className="container">
            <div className="maxx-zip-system-grid">
              <div className="maxx-zip-copy">
                <p className="maxx-zip-kicker">Working with Marilyn</p>
                <h2>From consultation to installation.</h2>
                <p>
                  We bring fabric samples to your home and install Maxx-Zip
                  shades throughout Halton and the surrounding area,
                  including Milton, Oakville and Burlington.
                </p>
                <div className="maxx-zip-consultation__actions">
                  <Link className="maxx-zip-button" to="/contact">Talk to Marilyn</Link>
                  <Link className="maxx-zip-button maxx-zip-button--outline" to="/services">
                    Other Services
                  </Link>
                </div>
              </div>
              <GuideSteps items={installationSteps} />
            </div>
          </div>
        </section>

        <section id="faq" className="maxx-zip-section maxx-zip-faq">
          <div className="container">
            <div className="row maxx-zip-faq__layout">
              <div className="col-md-4 col-sm-12 maxx-zip-faq__heading">
                <p className="maxx-zip-kicker">Maxx-Zip FAQs</p>
                <h2>Questions about fit, privacy and care.</h2>
              </div>
              <div className="col-md-7 col-md-offset-1 col-sm-12 maxx-zip-faq__items">
                {faqGroups.map(({ title, questions }) => (
                  <section key={title}>
                    <h3>{title}</h3>
                    {questions.map(({ question, answer }) => (
                      <details key={question}>
                        <summary>
                          <span>{question}</span>
                          <span className="maxx-zip-faq__symbol" aria-hidden="true" />
                        </summary>
                        <p>{formatScreenNames(answer)}</p>
                      </details>
                    ))}
                  </section>
                ))}
              </div>
            </div>
          </div>
        </section>
      </article>
  );
}

export default MaxxZip;
