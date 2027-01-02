import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import Header3 from "../Common/Header3";
import Footer from "../Common/Footer";
import BlogBreadcrumbs from "../Common/BlogBreadcrumbs";
import EmblaCarousel from "../Common/EmblaCarousel";
import { GuidePhoto } from "../Common/GuideElements";
import SEO from "../Segments/SEO";
import { RelatedBlogSection } from "../Segments/RelatedBlog";
import guide from "../../content/shutters.json";
import maxxZip from "../../content/maxxZip.json";
import dining from "../../content/gallery/elegant-dining-room";
import photos from "../../generated/responsive/shutters.json";
import { articlePath } from "../../utils/articlePath";
import { responsivePhoto } from "../../utils/responsiveCloudinaryImage";
import ShutterDog from "./ShutterDog";
import ShutterMechanism from "./ShutterMechanism";
import "./Shutters.css";

const { slug, title, metaDescription, blogAuthor, images, dateCreated, updatedAt } = guide;
const path = articlePath(slug);
const halfPage = "(min-width: 1200px) 560px, (min-width: 992px) 46vw, 100vw";

const sections = [
  ["privacy", "Styles & privacy"],
  ["louvres", "Louvre sizes"],
  ["materials", "Materials & finishes"],
  ["hardware", "Tilt controls"],
  ["shapes", "Specialty shapes"],
  ["doors", "Patio & French doors"],
  ["drapery", "Shutters & drapery"],
  ["questions", "Common questions"],
];

function Introduction() {
  return (
    <div className="shutter-intro">
      <header className="shutter-cover">
        <img {...photos.kitchen} sizes="(min-width: 992px) 68vw, 100vw"
          loading="eager" fetchpriority="high" data-article-hero=""
          alt="Looking down the kitchen towards full-height shutters, with café shutters above the sink on the right" />
        <div className="container">
          <p className="shutter-label">Interior shutters</p>
          <h1 className="hatton">{title}</h1>
          <p className="shutter-lead">
            Compare shutter styles, materials and finishes, and see how the
            size and placement of each panel affect your light, privacy and view.
          </p>
          <div className="shutter-actions">
            <a href="#contents">Table of Contents</a>
            <a href="#doors">Slide or Fold?</a>
          </div>
        </div>
      </header>
      <div className="container">
        <BlogBreadcrumbs title={title} />
        <div className="shutter-pair shutter-thoughts">
          <div>
            <p>
              I have a habit of looking at people’s windows when I’m out for
              a walk. Occupational hazard, I suppose. I’m particularly fond of
              homes with beautifully fitted shutters. There’s a certain
              permanence to them, as though they were part of the original
              plans for the house.
            </p>
            <p>
              Of course, there’s a different appreciation for those
              shutters when you’re the one sitting on the other side of them.
              Perhaps you’d like a little privacy from those of us out for our
              evening walks? Maybe you’d still like to see the garden, or enjoy
              the morning sunshine and open the windows on a beautiful day.
              And ideally, you’d like to do all of that without rearranging
              the furniture.
            </p>
          </div>
          <div>
            <p>
              There’s quite a bit to consider when designing a shutter. How
              wide should the louvres be? Where should the panels meet? Should
              they cover the entire window? And how do you introduce all that
              beautiful woodwork without losing the architectural details you
              loved about the window in the first place?
            </p>
            <p>And for that matter, what even is a louvre?</p>
          </div>
        </div>
        <nav className="shutter-index" id="contents" aria-labelledby="contents-title">
          <h2 id="contents-title" className="shutter-label">Table of Contents</h2>
          {sections.map(([id, label], i) => (
            <a key={id} href={"#" + id}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

function WindowLouvres({ x, y, width, height, rows, fixedTop = false }) {
  const pitch = height / rows;
  return (
    <g transform={`translate(${x} ${y})`} stroke="none">
      <rect className="shutter-louvre-backing" width={width} height={height} fill="#fffdf9" />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i} className={fixedTop && i === 0 ? "shutter-fixed-blade" : undefined}
          transform={`translate(0 ${(i + 0.5) * pitch})`}>
          <g className="shutter-blade">
            {/* At 45 degrees the face covers the lower 70% of the opening. */}
            <rect y={-pitch * 0.3} width={width} height={pitch} fill="#e0d5c5" />
          </g>
          <path className="shutter-blade-edge" d={`M0 0h${width}`} stroke="currentColor" strokeWidth="1" />
        </g>
      ))}
    </g>
  );
}

function RaisedPanel({ x, y, width, height }) {
  return (
    <g transform={`translate(${x} ${y})`} strokeWidth="1">
      <rect width={width} height={height} fill="#ede6da" />
      <path d={`M0 0H${width}l-3 3H3V${height - 3}l-3 3Z`} fill="#d8ccba" stroke="none" />
      <rect x="3" y="3" width={width - 6} height={height - 6} fill="#f6f2ea" />
    </g>
  );
}

// Each leaf hinges at x and meets its mirrored partner at the centre of the window.
function WindowPanel({ x = 24, y, height, rows, divided, solid, upper }) {
  const width = 70 - x;
  const inset = { x: x + 4, width: width - 8 };
  const rail = 7;
  const sectionHeight = divided ? (height - 8 - rail) / 2 : height - 8;
  const lower = { ...inset, y: y + height - 4 - sectionHeight, height: sectionHeight };
  return (
    <g className={upper ? "shutter-upper" : "shutter-leaf"}>
      <rect className="shutter-panel-edge" x={x} y={y} width="3.2" height={height} fill="#d8ccba" strokeWidth="1" />
      <g className="shutter-panel">
        {/* Leave the centre clear so the glass shows through the tilted louvres. */}
        <rect x={x + 2} y={y + 2} width={width - 4} height={height - 4}
          stroke="#f6f2ea" strokeWidth="4" fill="none" />
        {divided && (
          <g className={solid ? undefined : "shutter-split-upper"}>
            <WindowLouvres {...inset} y={y + 4} height={sectionHeight} rows={rows} />
            <rect {...inset} y={lower.y - rail} height={rail} fill="#f6f2ea" strokeWidth="1.1" />
          </g>
        )}
        {solid ? <RaisedPanel {...lower} /> : <WindowLouvres {...lower} rows={rows} />}
        <rect {...inset} y={y + 4} height={height - 8} fill="none" strokeWidth="1.1" />
        <rect className="shutter-panel-face" x={x} y={y} width={width} height={height} fill="currentColor" />
      </g>
      {[y + 8, y + height - 14].map(top => (
        <rect key={top} x={x - 1.15} y={top} width="2.3" height="6" rx=".8" stroke="none" fill="currentColor" />
      ))}
    </g>
  );
}

function WindowSill({ x, y }) {
  return (
    <g strokeLinejoin="round">
      <path d={`M${x + 3} ${y + 5}H${137 - x}`} stroke="#d5cfc5" strokeWidth="2" />
      <rect x={x} y={y} width={140 - x * 2} height="4" fill="#eae6df" stroke="#837767" />
    </g>
  );
}

function SillPlant() {
  return (
    <g transform="translate(119 130)" strokeWidth="1" strokeLinejoin="round">
      <g fill="#b6b99a" stroke="#60644e">
        <path d="M-1 -11Q-3 -21 -10 -25M1 -11Q1 -22 7 -28M1 -11L-1 -27" fill="none" />
        <path d="M-1 -24Q-8 -30 -3 -37Q3 -33 -1 -24ZM-3 -17Q-11 -16 -15 -22Q-6 -24 -3 -17Z" />
        <path d="M-6 -22Q-14 -23 -14 -31Q-6 -30 -6 -22ZM3 -21Q1 -30 11 -32Q11 -24 3 -21Z" fill="#949b79" />
        <path d="M1 -14Q3 -23 13 -22Q11 -15 1 -14Z" />
      </g>
      <path d="M-7 -11H7L5 0H-5Z" fill="#d6b39a" stroke="#87664f" />
      <rect x="-8" y="-13" width="16" height="3" rx=".8" fill="#e6cab3" stroke="#87664f" />
    </g>
  );
}

// Use the same opening for each elevation so the panel layouts can be compared.
function WindowStyle({ layout }) {
  const halfHeight = layout === "cafe" || layout === "tier";
  const divided = layout === "split" || layout === "combination";
  return (
    <svg className={`shutter-elevation shutter-elevation--${layout}`} viewBox="0 0 140 140"
      fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <rect x="18" y="5" width="104" height="125" fill="#eae6df" stroke="#837767" />
      <rect x="24" y="11" width="92" height="115" fill="#fffefa" stroke="#837767" />
      <path d="M35 33l11-11m-9 18l17-17M86 90l8-8m-6 14 13-13" stroke="#c8bfb2" strokeWidth="1.7" />
      {["left", "right"].map(side => (
        <g key={side} className={`shutter-${side}`} transform={side === "right" ? "translate(140 0) scale(-1 1)" : undefined}>
          <WindowPanel y={halfHeight ? 69 : 11} height={halfHeight ? 57 : 115}
            rows={halfHeight || divided ? 7 : 15} divided={divided}
            solid={layout === "solid" || layout === "combination"} />
          {layout === "tier" && <WindowPanel y={11} height={58} rows={7} upper />}
        </g>
      ))}
      <WindowSill x={10} y={130} />
      {layout === "cafe" && <SillPlant />}
    </svg>
  );
}

function useShutterPreview() {
  const [open, setOpen] = useState(false);
  const hoverStart = useRef(null);
  return {
    open,
    hoverProps: {
      onPointerEnter: event => {
        if (event.pointerType !== "mouse") return;
        hoverStart.current = event.timeStamp;
        setOpen(true);
      },
      onPointerLeave: event => {
        if (event.pointerType !== "mouse") return;
        hoverStart.current = null;
        setOpen(false);
      },
    },
    toggleProps: {
      "aria-pressed": open,
      onClick: event => {
        // A click straight after mouse entry should let the opening motion finish.
        const justEntered = hoverStart.current !== null && event.timeStamp - hoverStart.current < 500;
        hoverStart.current = null;
        if (event.detail && open && justEntered) return;
        setOpen(value => !value);
      },
      onBlur: () => setOpen(false),
    },
  };
}

function ShutterCard({ layout, title, children }) {
  const { open, hoverProps, toggleProps } = useShutterPreview();
  return (
    <div className={open ? "guide-card shutter-active" : "guide-card"} {...hoverProps}>
      <div className="guide-card__image">
        <WindowStyle layout={layout} />
      </div>
      <div className="guide-card__label">
        <h4>
          <button type="button" className="shutter-toggle" {...toggleProps}>
            {title}
          </button>
        </h4>
        <p>{children}</p>
      </div>
    </div>
  );
}

function Privacy() {
  return (
    <section id="privacy" className="shutter-section shutter-cream">
      <div className="container">
        <div className="shutter-pair shutter-opening">
          <div>
            <p className="shutter-label">Shutter styles for light &amp; privacy</p>
            <h2>Daylight Above, Privacy Below.</h2>
            <p>
              Take a look at the two windows in this kitchen. See the horizontal
              slats you can tilt to let in the light? Each one is a <strong>louvre</strong>.
              Over the sink, the café shutters come up just high enough to give
              you a little privacy without shading the potted plants.
            </p>
            <p>
              Now look at the taller window on the left. See the wide rail
              across the middle? With <strong>split tilt</strong>, you can
              close the louvres below it for privacy and leave the ones above
              it open to the daylight. When the lights go on in the evening,
              you can close the top half, too.
              Two windows in the very same kitchen, each dressed a little differently.
            </p>
          </div>
          <GuidePhoto image={photos.detail} sizes="(min-width: 992px) 1000px, 165vw"
            alt="Full-height shutters with a horizontal divider on the left and café shutters below the plants over the sink on the right" />
        </div>
        <div className="shutter-pair shutter-thoughts">
          <div>
            <p>
              So, what goes into a decision like that?
              Sometimes it’s a matter of finding just the right balance between
              daylight and privacy. And sometimes it comes down to something
              as simple as the kitchen tap.
            </p>
            <p>
              You see, you can tilt the louvres all day without moving the panels.
              But if you’re anything like me and enjoy opening the kitchen window
              to let in fresh air, I’d want to be sure those panels can
              swing past the spout so you can reach the window latch.
            </p>
          </div>
          <div>
            <p>
              Then, of course, there’s the question of what you find beautiful.
              Two very different shutter designs can accomplish much the same
              thing, and you may absolutely adore one over the other.
            </p>
            <p>
              Now that you know your way around louvres and split tilt, take
              a moment to flip through the styles below. There are other
              options, but these are the six I come across most often.
              <span className="shutter-hover-tip"> Hover over or click each shutter to see how they all open.</span>
              <span className="shutter-tap-tip"> Tap a card to see how the shutters open. Tap again to reset.</span>
            </p>
          </div>
        </div>
        <EmblaCarousel
          ariaLabel="Interior shutter styles"
          className="shutter-styles"
          slideClassName="guide-card-slide"
          options={{ align: "start", containScroll: "trimSnaps" }}
          navigationFirst
          navigationAction={<h3>Six Shutter Styles</h3>}
          showNavigation
        >
          <ShutterCard layout="cafe" title="Café Shutters">
            A good choice when you’re happy to leave the upper glass bare
            all the time. You can set the height to suit the view from your
            chair or line it up with a horizontal bar in the window.
          </ShutterCard>
          <ShutterCard layout="split" title="Full Height With Split Tilt">
            Close the lower louvres and angle the upper ones to let in daylight.
            Both groups sit in one tall panel, so they swing away from the
            window together.
          </ShutterCard>
          <ShutterCard layout="tier" title="Tier-on-Tier Shutters">
            You can have the open view of café shutters by day and cover
            the whole window at night. Check that the top panels can swing
            past any shelves or drapery on either side.
          </ShutterCard>
          <ShutterCard layout="full" title="Full-Height Shutters">
            On a window overlooking the backyard, you might like an unbroken run
            of louvres from top to bottom. One adjustment changes the angle of
            every louvre in the panel.
          </ShutterCard>
          <ShutterCard layout="combination" title="Combination Shutters">
            A solid panel below gives you privacy from the street while the louvres
            above let in daylight. If you have wainscoting, the raised panels can
            carry that detail across the window.
          </ShutterCard>
          <ShutterCard layout="solid" title="Solid Panel Shutters">
            These traditional shutters fold back to reveal the whole window.
            With no louvres to tilt, you let in a little morning light by opening
            the panels partway, much as you would a pair of doors.
          </ShutterCard>
          <div className="guide-card">
            <div className="shutter-combinations">
              <h4>Other Options</h4>
              <ul>
                <li><h5>Bypass panels</h5> slide behind one another along a patio door.</li>
                <li><h5>Bi-fold panels</h5> fold in pairs to clear a wide opening.</li>
                <li><h5>French door shutters</h5> fit around the handle and swing with the door.</li>
                <li><h5>Bow window shutters</h5> use narrower panels to follow a gentle curve.</li>
                <li><h5>Arched shutters</h5> follow the rounded top of a window.</li>
              </ul>
            </div>
          </div>
        </EmblaCarousel>
        <details className="shutter-terms">
          <summary>What’s the difference between California and plantation shutters?</summary>
          <p>
            In Ontario, you’ll often hear “California” for narrower louvres and
            “plantation” for wider ones. Shops use those names differently, so
            if you’re matching existing shutters, ask for the width in inches.
          </p>
        </details>
        <details className="shutter-terms">
          <summary>Do all shutters need a divider rail?</summary>
          <p>
            No. Taller panels may need a horizontal rail for support, but some
            shutters offer split tilt without one. If the window has a bar
            where the panes meet, I’d line the rail up with it.
          </p>
        </details>
      </div>
    </section>
  );
}

const widths = [
  { width: 2.5, label: "2½″" },
  { width: 3.5, label: "3½″" },
  { width: 4.5, label: "4½″" },
];

function LouvreComparison() {
  const [size, setSize] = useState(widths[1]);
  const [tilt, setTilt] = useState(0);
  // Fixed window height, proportional slats with a small overlap when closed.
  const count = Math.round(31.5 / size.width);
  const pitch = 315 / count;
  const bladeWidth = size.width * 10.5;
  const edge = bladeWidth / 2;
  const angle = tilt * Math.PI / 180;
  const face = Math.sin(angle) * bladeWidth + Math.cos(angle) * 3;
  return (
    <div className="shutter-comparison">
      <svg viewBox="0 -18 430 388" aria-hidden="true" fill="none">
        <defs>
          <linearGradient id="shutter-louvre-light" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#fff8ec" />
            <stop offset="0.18" stopColor="currentColor" />
            <stop offset="0.9" stopColor="currentColor" stopOpacity={1 - 0.07 * Math.sin(angle)} />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.86" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="312" height="351" stroke="currentColor" strokeWidth="2" />
        <rect x="18" y="19" width="280" height="317" stroke="currentColor" strokeOpacity="0.8"
          fill="currentColor" fillOpacity="0.035" />
        {Array.from({ length: count }, (_, i) => {
          const y = 177.5 + (i - (count - 1) / 2) * pitch;
          return (
            <g key={i} fill="currentColor" stroke="#252521" strokeWidth="1">
              <rect x="18" y={y - face / 2} width="280" height={face} fill="url(#shutter-louvre-light)" />
              <g transform={`translate(382 ${y}) rotate(${tilt})`}>
                <rect x={-edge} y="-2" width={bladeWidth} height="4" rx="2" />
                {i === 0 && (
                  <g transform="translate(0 -1)" stroke="var(--bronze)" strokeLinecap="round">
                    <g opacity="0.7">
                      <path d={`M${-edge} -5V-16 M${edge} -5V-16`} strokeWidth="1.5" />
                      <line x1={-edge} x2={edge} y1="-12" y2="-12"
                        strokeWidth="2.3" strokeDasharray="0 4.5" />
                    </g>
                    <text y="-21" textAnchor="middle" fill="var(--bronze)" stroke="none" fontSize="18" fontWeight="600">
                      {size.label}
                    </text>
                  </g>
                )}
              </g>
            </g>
          );
        })}
      </svg>
      <label className="shutter-tilt">
        <input type="range" min="0" max="85" value={tilt} aria-valuetext={tilt + " degrees"}
          aria-orientation="vertical" onChange={event => setTilt(Number(event.target.value))} />
        <span>Tilt<span className="sr-only"> the louvres</span></span>
      </label>
      <div className="shutter-views"><span>Front view</span><span>Side view</span></div>
      <div className="shutter-sizes" role="group" aria-label="Louvre width in inches">
        {widths.map(item => (
          <button key={item.width} type="button" aria-pressed={size === item}
            aria-label={item.width + " inches"} onClick={() => setSize(item)}>{item.label}</button>
        ))}
      </div>
    </div>
  );
}

function Louvres() {
  return (
    <section id="louvres" className="shutter-section shutter-dark">
      <div className="container shutter-pair">
        <div>
          <p className="shutter-label">Choosing a louvre size</p>
          <h2>How Much Difference Can an Inch Make?</h2>
          <p>
            If you’re holding a 3½-inch louvre in one hand and a 4½-inch
            louvre in the other, you might wonder what all the fuss is about.
            It’s when you take a few steps back and look at the room as a whole
            that you begin to see the difference.
          </p>
          <p>
            On a pair of narrow windows flanking a fireplace, I love how
            the spacing of the louvres can echo the rows of brick in the
            fireplace itself. There is a quiet symmetry there to dial in.
          </p>
          <p>
            Add an inch to the width of those louvres and suddenly we’ve lost
            that harmony. The shutters have now taken on a bolder presence,
            competing with those beautiful wide-plank hardwood floors. And now
            I find my gaze drawn to the lines of the shutters, and that’s not
            quite the experience I had in mind for the room. I swear this is
            the designer in me speaking, not my OCD.
          </p>
          <p>
            Now, in another room, that very same inch might be just what we’re
            looking for. Picture a bay window with bookshelves on either side.
            The shelves already give us plenty of horizontal lines, so I’d
            be quite happy to have fewer of them across the window and
            through the view.
          </p>
        </div>
        <div className="shutter-demo">
          <LouvreComparison />
          <h3 className="shutter-divider-title">Common Questions</h3>
          <details className="shutter-terms">
            <summary>How do I match the louvre size in another room?</summary>
            <p>
              Measure one louvre from edge to edge across its width. Don’t measure
              the gap between louvres. It changes as you tilt them. Common widths are
              2½, 3½ and 4½ inches.
            </p>
          </details>
          <details className="shutter-terms">
            <summary>Do wider louvres let in more light?</summary>
            <p>
              They can. With the louvres fully open in the illustration above,
              switch from 3½ to 4½ inches. You’ll see seven louvres instead
              of nine, leaving a little more glass exposed.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

function Materials() {
  return (
    <section id="materials" className="shutter-section shutter-cream">
      <div className="container shutter-pair">
        <div>
          <p className="shutter-label">Wood, composite &amp; vinyl shutters</p>
          <h2>What Should Your Shutters Be Made Of?</h2>
          <img {...photos.bathroom} sizes="(min-width: 1200px) 640px, (min-width: 992px) 530px, 120vw" loading="lazy"
            alt="White shutters over a bathtub with a second shutter beside the vanity" />
        </div>
        <div className="shutter-materials">
          <h3>Vinyl and Polyresin</h3>
          <p>
            A busy family bathroom can see its fair share of steam and splashes.
            It’s where I’d favour moisture-resistant vinyl or polyresin, with
            hinges and hardware equally suited to the humidity. Over the
            kitchen sink, I’d appreciate being able to wipe the louvres
            clean with a damp cloth, too.
          </p>
          <h3>Natural Wood</h3>
          <p>
            Much of the warmth of stained wood comes from the natural
            variations in the grain. Even with the same stain, no two louvres
            look quite alike. Even if you prefer a painted finish, there’s
            a practical reason to consider hardwood. A lightweight wood
            such as basswood can allow for wider panels, leaving fewer
            vertical lines across your view.
          </p>
          <h3>Composite</h3>
          <p>
            If you love the detailing of a hardwood shutter and prefer a
            painted white finish, composite is well worth considering.
            Beneath that smooth finish you’ll often find a core of wood
            fibres bound together with resin. Some collections offer the
            same decorative frames and dovetail joints as their hardwood
            counterparts, often at a lower cost.
          </p>
          <h3>Matching Whites</h3>
          <p>
            Your trim may have looked perfectly white for years. Then
            along comes a crisp white shutter and suddenly the trim looks
            cream. That’s why I like to hold the samples right up against
            the trim, just where the two whites will meet, and see how they
            look together in daylight and again by lamplight.
          </p>
        </div>
      </div>
      <div className="container">
        <h3 className="shutter-divider-title">Common Questions</h3>
        <details className="shutter-terms">
          <summary>Can I mix wood and vinyl shutters on the front of my house?</summary>
          <p>
            Yes. You might want wood in the bedroom and vinyl in the bathroom
            next door. From the street, the windows will look more alike if
            you match the colour, louvre width and divider rail height.
          </p>
        </details>
        <details className="shutter-terms">
          <summary>Will my shutters fade in direct sunlight?</summary>
          <p>
            They can. For a window that gets hours of direct sun, I’d ask
            for a fade-resistant finish and check whether the warranty covers
            discolouration.
          </p>
        </details>
        <details className="shutter-terms">
          <summary>Can I put shutters inside a shower?</summary>
          <p>
            Only if the manufacturer approves them for direct water exposure.
            Check the frame and hinges as well as the louvres. Some composite
            shutters have plastic louvres in an engineered wood frame.
          </p>
        </details>
        <details className="shutter-terms">
          <summary>Are there outdoor shutters?</summary>
          <p>
            Yes. For a porch, I’d usually start with a <Link to={maxxZip.path}>Maxx-Zip
            exterior shade</Link>. One shade can often span the space between
            posts, filtering sunlight without rows of louvres across your view.
            Fully lowered, it also helps keep mosquitoes out.
          </p>
        </details>
      </div>
    </section>
  );
}

function TiltFeature({ number, title, mechanism, description, children }) {
  const [drawer, setDrawer] = useState("closed");
  const pinned = drawer === "pinned";

  return (
    <div>
      <span className="shutter-feature-number" aria-hidden="true">{number}</span>
      <h3>{title}</h3>
      <p>{children}</p>
      <button
        type="button"
        className="shutter-drawer-toggle"
        aria-label={title}
        aria-describedby={`tilt-${mechanism}`}
        aria-expanded={drawer !== "closed"}
        onPointerEnter={event => {
          if (event.pointerType === "mouse" && !pinned) setDrawer("preview");
        }}
        onPointerLeave={() => {
          if (!pinned) setDrawer("closed");
        }}
        onClick={() => setDrawer(pinned ? "closed" : "pinned")}
        onBlur={() => setDrawer("closed")}
        onKeyDown={event => {
          if (event.key === "Escape") setDrawer("closed");
        }}
      >
        <span className="shutter-drawer" aria-hidden="true">
          <span className="shutter-feature-number">{number}</span>
          <span className="shutter-drawer-title">{title}</span>
          <ShutterMechanism type={mechanism} active={drawer !== "closed"} />
          {pinned && (
            <svg className="shutter-drawer-close" width="22" height="22" viewBox="0 0 22 22">
              <path d="M4 4L18 18M4 18L18 4" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          )}
        </span>
      </button>
      <span id={`tilt-${mechanism}`} hidden>{description}</span>
    </div>
  );
}

function Hardware() {
  return (
    <section id="hardware" className="shutter-section shutter-dark">
      <div className="container">
        <div className="shutter-pair">
          <div>
            <div>
              <p className="shutter-label">Tilt controls &amp; motorization</p>
              <h2>Adjust the Louvres by Hand or by Remote.</h2>
              <p className="shutter-lead">
                With the window right alongside the stairs as it is here,
                you could quite comfortably adjust the louvres by hand
                on your way up. Now imagine that same window
                five feet higher. If I had to stand on my tiptoes halfway
                up the staircase to reach the tilt rod, motorization would
                start to make sense.
              </p>
            </div>
            <p>
              Or perhaps the shutters beside this staircase are among the
              many you have throughout your home. Some motorized systems
              let you group the shutters by room and program the louvres
              to adjust as the sun makes its way across the house. The
              ones facing the street can close automatically at dusk.
              The motor tilts the louvres. You still swing the panels open by hand.
            </p>
          </div>
          <img {...responsivePhoto(images[0], halfPage)} loading="lazy" alt={images[0].alt} />
        </div>
        <div className="shutter-trio shutter-details">
          <TiltFeature number="01" title="Tilt Rods" mechanism="front"
            description="Clips link the centre rod to the front edge of each louvre. The rod slips into a recess in the top rail as the louvres close.">
            I like the traditional look of the centre rods on these
            shutters. An offset rod works the same way, but sits to
            one side so the middle of the glass stays clear.
          </TiltFeature>
          <TiltFeature number="02" title="Rear Tilt" mechanism="rear"
            description="A narrow bar near the hinge links the back edges of the louvres as they tilt.">
            On a bay window with six panels, a centre rod on each one
            adds six vertical lines to the view. With rear tilt, a slim
            bar connects the louvres from behind. Tilt one with your
            fingertips and the others in that section follow.
          </TiltFeature>
          <TiltFeature number="03" title="Geared Shutters" mechanism="geared"
            description="In this cutaway, each louvre turns a small gear inside the side frame. Two toothed strips slide in opposite directions to turn the louvres together.">
            My favourite, though, is the geared shutter. A tilt rod can
            work perfectly for years. When I do see something break,
            it’s usually where the rod meets a louvre. The internal
            gears do away with that connection, and I’ve found them
            very durable.
          </TiltFeature>
        </div>
      </div>
    </section>
  );
}

function ArchExample({ covered = false }) {
  const { open, hoverProps, toggleProps } = useShutterPreview();
  const arch = "M23 64a47 47 0 0 1 94 0Z";
  return (
    <figure className={open ? "shutter-active" : undefined} {...hoverProps}>
      <svg viewBox="0 0 140 170" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 158V65a57 57 0 0 1 114 0v93Z" fill="#eae6df" stroke="#837767" />
        <path d="M19 153V65a51 51 0 0 1 102 0v88Z" stroke="#837767" />
        <path d={arch} fill="#fffefa" stroke="#837767" />
        {covered ? (
          <>
            <defs>
              <clipPath id="fitted-arch"><path d={arch} /></clipPath>
            </defs>
            <g className="shutter-arch-top" clipPath="url(#fitted-arch)">
              <WindowLouvres x={23} y={15} width={94} height={49} rows={7} fixedTop />
            </g>
            <path d={arch} fill="none" />
            <path d="M67 17h6v47h-6Z" />
          </>
        ) : (
          <g stroke="#837767">
            <path d="M70 64 37 31M70 64V17M70 64l33-33" />
            <path d="M60 64a10 10 0 0 1 20 0Z" fill="#eae6df" />
          </g>
        )}
        <rect x="19" y="68" width="102" height="85" fill="#fffefa" stroke="#837767" />
        <path d="M32 92l11-11m-9 18 17-17M88 128l8-8m-6 14 13-13" stroke="#c8bfb2" strokeWidth="1.7" />
        {["left", "right"].map(side => (
          <g key={side} className={`shutter-${side}`} transform={side === "right" ? "translate(140 0) scale(-1 1)" : undefined}>
            <WindowPanel x={19} y={68} height={85} rows={11} />
          </g>
        ))}
        <WindowSill x={7} y={158} />
      </svg>
      <figcaption>
        <button type="button" className="shutter-toggle" {...toggleProps}>
          {covered ? "Fitted Arch" : "Open Arch"}
        </button>
      </figcaption>
    </figure>
  );
}

function Shapes() {
  return (
    <section id="shapes" className="shutter-section">
      <div className="container">
        <p className="shutter-label">Specialty windows &amp; custom shapes</p>
        <h2>Can Shutters Fit Any Window?</h2>
        <div className="shutter-pair">
          <div>
            <p>
              You might be surprised at just how much latitude we have when
              designing custom shutters. From the gentle curve of an eyebrow
              window to the rather dramatic angles of a cathedral ceiling,
              the frame can closely follow the contours of the window.
            </p>
            <p>
              Where things get a little more interesting is in the operation
              of the louvres.
            </p>
          </div>
          <div className="shutter-arches">
            <ArchExample />
            <ArchExample covered />
          </div>
          <div>
            <p>
              Have a look at the fitted arch. Notice how the
              louvres become progressively shorter as they approach the top?
              Eventually, they may become too short to connect to the tilt
              mechanism. Some will operate independently, while others may
              remain fixed in place.
            </p>
            <p>
              Circular, oval, triangular and even octagonal windows can be
              accommodated. And while a 45-degree angle is quite achievable,
              the dimensions of the window and the space available for the
              louvres to operate will ultimately determine what we can do.
            </p>
            <p>
              Picture that window in your front hall. With the shutters
              stopping where the curve begins, you can still see the woodwork
              fanning out across the glass, and there’s daylight while you’re
              putting on your shoes, even with the louvres closed. Now put
              that same window in your east-facing bedroom. If the sun coming
              through the arch wakes you at five, you might want the shutters
              to follow the curve after all.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

// At 216 units for an 80-inch door, the sofa is about 35 inches high
// with an 18-inch seat height. Its right arm ends at the centre.
const sofaWidth = 272;
const sofaLeft = 180 - sofaWidth;
const sofaCushions = [16, 76, 136, 196];

function SofaElevation() {
  return (
    <g transform={`translate(${sofaLeft} 161)`} stroke="#837767" strokeWidth="1.2" fill="#e7dfd2">
      <path d="M0 94H272" stroke="#d5cfc5" strokeWidth="2" />
      <path d="M8 83h10l-1 11H9ZM254 83h10l-1 11h-8Z" fill="#837767" />
      <rect y="36" width={sofaWidth} height="48" rx="6" />
      {sofaCushions.map(x => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 49V10Q0 2 8 1Q30 -1 52 1Q60 2 60 10V49Z" />
          <rect y="46" width="60" height="17" rx="5" fill="#f3eee6" />
        </g>
      ))}
      <rect x="216" y="12" width="37" height="37" rx="6" fill="#d2c3ae" transform="rotate(14 234 30)" />
      <rect x="256" y="31" width="16" height="32" rx="5" />
      <path d="M0 63H272" />
    </g>
  );
}

// The edge nearer the viewer grows slightly taller as each pair folds out.
const panelScale = depth => 1 + depth / 850;

function TrackPanel({ x, width, leftDepth = 0, rightDepth = 0, shade = 0 }) {
  const point = (offset, y) => {
    const depth = leftDepth + (rightDepth - leftDepth) * offset / width;
    return `${offset} ${(y * panelScale(depth)).toFixed(2)}`;
  };
  const band = (top, bottom, inset = 0) => (
    `M${point(inset, top)}L${point(width - inset, top)}L${point(width - inset, bottom)}L${point(inset, bottom)}Z`
  );
  const stile = Math.min(8, width / 10);
  const panel = band(-108, 108);
  const sections = [-96, 6];
  const openings = sections.map(y => band(y, y + 90, stile)).join("");
  // Keep the louvre centres on the panel's perspective lines as it folds.
  const louvres = sections.flatMap(top => Array.from({ length: 9 }, (_, i) => {
    const y = top + 5 + i * 10;
    return `M${point(stile, y)}L${point(width - stile, y)}`;
  })).join("");

  return (
    <g transform={`translate(${x} 130)`} strokeLinejoin="round">
      <path d={panel + openings} fill="#f6f2ea" fillRule="evenodd" stroke="none" />
      <path className="shutter-track-light" d={openings} fill="#fffdf9" stroke="none" />
      <g opacity={Math.min(1, width / 14)}>
        <path className="shutter-track-blades" d={louvres} stroke="#e0d5c5" strokeWidth="7" />
        <path className="shutter-blade-edge" d={louvres} strokeWidth="1.1" />
        <path d={openings} />
      </g>
      <path d={panel} fill="currentColor" fillOpacity={shade} />
    </g>
  );
}

function FoldingPair({ x, face, edge, reach }) {
  const joint = x + face + edge;
  const halfHeight = 108 * panelScale(reach);
  return (
    <g>
      {face > 0 && (
        <>
          <TrackPanel x={x} width={face} rightDepth={reach} />
          <TrackPanel x={joint + edge} width={face} leftDepth={reach} shade={reach / 240} />
        </>
      )}
      {edge > 0 && (
        <g transform={`translate(${joint} 130)`}>
          <rect x={-edge} y={-halfHeight} width={2 * edge} height={2 * halfHeight} rx="1" fill="#f6f2ea" />
          <rect y={-halfHeight} width={edge} height={2 * halfHeight} fill="currentColor" fillOpacity=".1" stroke="none" />
          <path d={`M0 ${-halfHeight}V${halfHeight}`} strokeWidth="1" />
          {[-84, 0, 84].map(y => (
            <rect key={y} x="-1.2" y={y - 5} width="2.4" height="10" rx="1"
              stroke="none" fill="currentColor" opacity={Math.min(1, edge / 3)} />
          ))}
        </g>
      )}
    </g>
  );
}

function PottedPlant({ panelEdge }) {
  // The rim reaches x=51. Pivot around the bottom-left corner of the pot
  // until the advancing hinge tips it past its balance point.
  const push = Math.max(0, 51 - panelEdge);
  const tipped = push >= 10;
  const tilt = tipped ? 77 : push * 1.8;
  return (
    <g transform="translate(22 255)" strokeWidth="1.15" strokeLinejoin="round" strokeLinecap="round">
      <g className={tipped ? "shutter-plant shutter-plant--tipped" : "shutter-plant"}>
        <path className="shutter-plant-shadow" d="M0 0H23" stroke="#d5cfc5" strokeWidth="2" />
        <g className="shutter-plant-pot" style={{ transform: `rotate(${-tilt}deg)` }}>
          <g className="shutter-plant-leaves" stroke="#60644e" fill="#b6b99a">
            <path d="M11 -29Q13 -49 11 -64M9 -29Q7 -49 1 -55M14 -29Q18 -47 24 -55" fill="none" />
            <path d="M11 -63Q6 -75 18 -81Q23 -67 11 -63Z" />
            <path d="M4 -52Q-8 -51 -10 -65Q4 -64 4 -52Z" fill="#949b79" />
            <path d="M12 -52Q11 -65 1 -68Q-2 -56 12 -52Z" />
            <path d="M20 -49Q18 -63 33 -64Q31 -51 20 -49Z" />
            <path d="M12 -54Q10 -66 25 -69Q24 -58 12 -54Z" fill="#949b79" />
            <path d="M8 -35Q-5 -34 -10 -46Q4 -48 8 -35Z" />
            <path d="M15 -36Q21 -52 35 -45Q30 -34 15 -36Z" fill="#949b79" />
            <path d="M11 -36Q9 -58 14 -70M6 -37L-3 -42M17 -37L28 -43" fill="none" strokeWidth=".8" />
          </g>
          <g stroke="#87664f" fill="#d6b39a">
            <path d="M-5 -27H27L22 0H0Z" />
            <path d="M-5 -25H27L26 -21H-4Z" fill="#b5896e" stroke="none" />
            <rect x="-7" y="-31" width="36" height="6" rx="1.5" fill="#e6cab3" />
          </g>
        </g>
      </g>
    </g>
  );
}

function TrackElevation({ fold, slideX, tilted }) {
  const panelEdge = fold && 36 + 4 * fold.pitch;
  return (
    <svg className={fold ? "shutter-bifold" : undefined} viewBox="0 0 360 262"
      fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <g stroke="#837767">
        <path d="M0 245H360M0 237H26M334 237H360" stroke="#bcb3a7" strokeWidth="1" />
        <rect x="36" y="22" width="288" height="216" fill="#fffefa" stroke="none" />
        {fold && <ShutterDog tailVisible={tilted || panelEdge < 313} revealed={panelEdge < 222} />}
        <path d="M26 10H334V245H26Z M36 22H324V238H36Z" fill="#eae6df" fillRule="evenodd" />
        <path d="M174 22h12v216h-12Z" fill="#eae6df" />
        <path d="M180 22V238" />
        <path d="M104 70l20-20m-15 29 29-29M248 70l20-20m-15 29 29-29" stroke="#c8bfb2" strokeWidth="2" />
        {fold ? (
          <path d="M176 129v8m0-4h-13m21-4v8m0-4h13" strokeWidth="2.5" strokeLinecap="round" />
        ) : (
          <path d="M324 120h-7v26h7" strokeWidth="2" />
        )}
      </g>
      {fold ? (
        <>
          <FoldingPair x={36} {...fold} />
          <FoldingPair x={36 + 2 * fold.pitch} {...fold} />
          <PottedPlant panelEdge={36 + fold.face} />
        </>
      ) : (
        <>
          <TrackPanel x={36} width={144} shade={0.09} />
          <rect x={slideX - 4} y="22" width="4" height="216" fill="currentColor" opacity=".16" stroke="none" />
          <TrackPanel x={slideX} width={144} />
          <rect x={slideX + 129} y="128" width="10" height="4" rx="2" fill="currentColor" stroke="none" />
          <SofaElevation />
        </>
      )}
    </svg>
  );
}

// Draw from hinge to latch. The curved recess leaves the lever and the
// space behind it clear of the shutter, even when the blades are tilted.
function MountedLeaf() {
  const frame = "M6 6H130V94H122A21 21 0 0 0 122 136H130V210H6Z";
  const blades = Array.from({ length: 18 }, (_, i) => (
    `M14 ${19 + i * 10 + (i >= 9 ? 12 : 0)}H122`
  )).join("");
  return (
    <g strokeLinejoin="round">
      <rect width="144" height="216" fill="#eae6df" stroke="#837767" />
      <path d={frame} fill="#f6f2ea" />
      <g clipPath="url(#mounted-louvres)">
        <rect x="14" y="14" width="108" height="188" fill="#fffefa" stroke="none" />
        <path d="M34 64l20-20m-15 29 29-29" stroke="#c8bfb2" strokeWidth="2" />
        <rect className="shutter-track-light" x="14" y="14" width="108" height="188" fill="#fffdf9" stroke="none" />
        <path className="shutter-track-blades" d={blades} stroke="#e0d5c5" strokeWidth="7" />
        <path className="shutter-blade-edge" d={blades} strokeWidth="1.1" />
      </g>
      <use href="#mounted-openings" />
      <rect x="130" y="102" width="9" height="27" rx="4" fill="#d9cebb" />
      <circle cx="134.5" cy="121" r="1.6" fill="currentColor" stroke="none" />
      <path d="M134.5 110H112" strokeWidth="4" strokeLinecap="round" />
      {[25, 102, 179].map(y => (
        <rect key={y} x="-1" y={y} width="3" height="12" rx="1" fill="#837767" stroke="none" />
      ))}
    </g>
  );
}

function MountedElevation({ open }) {
  const angle = open * 78;
  const depth = 144 * Math.sin(angle * Math.PI / 180);
  const perspective = 950;
  const scale = perspective / (perspective - depth);
  const latch = 180 + (144 - 144 * Math.cos(angle * Math.PI / 180)) * scale;
  const edge = depth / 18;
  const top = 130 - 108 * scale;
  return (
    <div className="shutter-mounted" aria-hidden="true" style={{ perspective: `${100 * perspective / 360}cqw` }}>
      <svg viewBox="0 0 360 262" fill="none" stroke="currentColor" strokeWidth="1.5">
        <defs>
          <path id="mounted-openings" d="M14 14H122V87Q109 87 101 102H14Z M14 114H94A28 28 0 0 0 122 143V202H14Z" />
          <clipPath id="mounted-louvres"><use href="#mounted-openings" /></clipPath>
        </defs>
        <path d="M0 245H360M0 237H26M334 237H360" stroke="#bcb3a7" strokeWidth="1" />
        <rect x="26" y="10" width="308" height="235" fill="#eae6df" stroke="#837767" />
        <rect x="36" y="22" width="288" height="216" fill="#fffefa" />
        <path d="M180 174Q191 153 212 162Q231 130 257 155Q273 148 284 165Q304 139 324 154V209H180Z"
          fill="#d9dcc7" stroke="#a0a48b" />
        <path d="M180 209H324V238H180Z" fill="#f3eee6" stroke="#bcb3a7" />
        <path d="M180 222H324M218 209l-13 29M264 209l6 29" stroke="#d5cfc5" strokeWidth="1" />
        <g transform="translate(36 22)"><MountedLeaf /></g>
        {/* The latch edge moves towards us while the hinge stays at the jamb. */}
        {open > 0 && (
          <path d={`M${latch} ${top}l${-edge} 1v${214 * scale}l${edge} 1Z`} fill="#c7b9a5" />
        )}
      </svg>
      <div className="shutter-swing" style={{ transform: `rotateY(${angle}deg)` }}>
        <svg viewBox="0 0 360 262" fill="none" stroke="currentColor" strokeWidth="1.5">
          <g transform="translate(324 22) scale(-1 1)"><MountedLeaf /></g>
        </svg>
      </div>
    </div>
  );
}

function DoorExample({ type, open }) {
  const { open: tilted, hoverProps, toggleProps } = useShutterPreview();
  const label = { bypass: "Bypass", fold: "Bi-fold", mounted: "Door-mounted" }[type];
  // Each 72-unit leaf turns edge-on, leaving only its thickness in the stack.
  const face = 72 * (1 - open);
  const edge = 7 * open;
  const fold = type === "fold" && { face, edge, pitch: face + edge, reach: Math.sqrt(72 ** 2 - face ** 2) };
  return (
    <figure className={tilted ? "shutter-active" : undefined} {...hoverProps}>
      <figcaption>
        <button type="button" className="shutter-toggle" aria-label={label + " louvres"} {...toggleProps}>
          {label}
        </button>
      </figcaption>
      {type === "mounted" ? <MountedElevation open={open} /> :
        <TrackElevation fold={fold} slideX={180 - 144 * open} tilted={tilted} />}
    </figure>
  );
}

function DoorComparison() {
  const [closedPercent, setClosedPercent] = useState(30);
  const open = (100 - closedPercent) / 100;
  return (
    <div className="shutter-door-comparison">
      <EmblaCarousel
        ariaLabel="Shutters for patio and French doors"
        className="shutter-plans"
        options={{ loop: true, breakpoints: { "(min-width: 768px)": { active: false } } }}
        showNavigation
        navigationAction={
          <label className="shutter-travel">
            Open
            <input type="range" min="0" max="100" value={closedPercent} aria-label="Open or close the two shutter systems and the right French door"
              aria-valuetext={closedPercent === 0 ? "Fully open" : closedPercent === 100 ? "Closed" : closedPercent + "% closed"}
              onChange={event => setClosedPercent(event.target.valueAsNumber)} />
            Closed
          </label>
        }
      >
        <DoorExample open={open} type="bypass" />
        <DoorExample open={open} type="fold" />
        <DoorExample open={open} type="mounted" />
      </EmblaCarousel>
    </div>
  );
}

function Doors() {
  return (
    <section id="doors" className="shutter-section shutter-cream">
      <div className="container">
        <div className="shutter-pair">
          <div>
            <p className="shutter-label">Shutters for patio &amp; French doors</p>
            <h2>Slide, Fold or Swing?</h2>
          </div>
          <div>
            <p>
              Whether you’re slipping outside to flip the steaks or letting the
              dog in for the fifth time this morning, you shouldn’t have to
              change the way you use your patio door to accommodate your shutters.
            </p>
            <p>
              Depending on the style of door, the space around it and how much
              of the view you’d like to keep, we can have the shutters slide,
              fold or swing with the door itself.
            </p>
          </div>
        </div>
        <DoorComparison />
        <div className="shutter-trio shutter-door-notes">
          <div>
            <h3>Bypass Shutters</h3>
            <p>
              If your patio door opens on the right, we can slide both
              shutter panels to the left, one behind the other. The sofa
              stays put and you have the full width of the opening to walk
              through. Even with the shutters wide open, though, you’re
              still looking through louvres on the left.
            </p>
          </div>
          <div>
            <h3>Bi-Fold Shutters</h3>
            <p>
              How often do you open both French doors? Perhaps most of the year
              you only use the one. But come summertime, when you’re entertaining
              on the patio, it’s rather nice to throw both doors open.
            </p>
            <p>
              With bi-fold shutters, you can fold the panels off to one side
              and make use of almost the entire opening. You’ll just need to
              leave a little room for them to fold into.
            </p>
            <p>I’d move that plant.</p>
          </div>
          <div>
            <h3>Door-Mounted Shutters</h3>
            <p>
              Perhaps your French doors lead out from your bedroom onto a
              balcony. You’d like to leave the louvres tilted for privacy,
              but still be able to step outside with your morning coffee.
              With the shutters mounted directly onto the doors, you can
              do just that.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Drapery() {
  return (
    <section id="drapery" className="shutter-section">
      <div className="container shutter-pair">
        <div>
          <p className="shutter-label">Colour, texture &amp; light control</p>
          <h2>Why Add Drapes to Shutters?</h2>
          <p>
            I love how the black velvet in this dining room carries the colour of
            the chairs right up to the ceiling.
          </p>
          <p>
            Now imagine it without the black velvet panels. The furniture
            hasn’t changed, the artwork is still there, and the room feels…
            <em>different</em>.
          </p>
          <p>
            A relatively small amount of fabric can change the proportions
            of a room, soften the
            architecture and bring together colours you’ve introduced elsewhere.
          </p>
        </div>
        <figure>
          <img {...responsivePhoto(dining.image.original, "(min-width: 992px) 840px, 100vw", 1600)} loading="lazy"
            alt="Black velvet drapery beside pale window coverings in a dining room with dark chairs" />
        </figure>
        <div className="shutter-pair shutter-drapery-notes">
          <p>
            If we switched focus to the bedrooms, I’d ask, “How dark do you
            like it when you sleep?”
            Shutters do a wonderful job of controlling light, but they need a
            little help when it comes to blackout. Even with the louvres closed,
            light can seep through where the louvres overlap, where the panels
            meet and around the edges of the frame.
          </p>
          <div>
            <p>
              To get the room dark enough for you to sleep, you may need a pair of drapes with a
              blackout lining, made wide enough to draw right across the window.
            </p>
            <div className="shutter-actions">
              <Link to="/services">Other Services</Link>
              <Link to="/gallery">Gallery</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CommonQuestions() {
  return (
    <section id="questions" className="shutter-section shutter-cream">
      <div className="container shutter-pair">
        <h2>Common Questions About Shutters</h2>
        <div className="shutter-questions">
          <details>
            <summary>Which shutter manufacturer do you recommend?</summary>
            <p>
              In the 30-plus years I’ve been in this industry, I’ve had the
              opportunity to work with a great many manufacturers and distributors.
              Over time, you get to see which products hold up, which ones give
              you trouble and, just as importantly, who’s there to help when
              something does go wrong.
            </p>
            <p>
              One of my favourites is Maxxmar, a proudly Canadian manufacturer
              right here in Ontario.
            </p>
            <p>
              A lot of manufacturers have moved their facilities overseas over
              the years. I like being able to pick up the phone and speak to the
              people who make your shutters. With Maxxmar, I can visit their
              facility, see and handle the product and, when necessary, get in
              the car and go there myself.
            </p>
            <p>
              You’d be surprised how much of a difference that makes when you
              need something taken care of.
            </p>
          </details>
          <details>
            <summary>Should I have one wide panel or two narrower ones?</summary>
            <p>
              A single panel leaves the centre of the window clear. If there’s
              a chair in front of the window, two equal panels need half the
              room to swing open. When there’s already a vertical bar down the
              middle, I’d have the panels meet there.
            </p>
          </details>
          <details>
            <summary>Will I still be able to use my window crank?</summary>
            <p>
              When we measure, we check that you can turn the crank a full
              circle with the panels open and tilt the louvres past the handle
              with the panels closed. A deeper frame can give you that clearance.
            </p>
          </details>
          <details>
            <summary>How do I compare two shutter quotes?</summary>
            <p>
              Two quotes for “white shutters with 3½-inch louvres” can give you
              quite different views. Ask for a sketch showing where the panels
              meet and which way they open. Compare the material, finish and
              tilt mechanism, then check that both prices include measuring and installation.
            </p>
          </details>
          <details>
            <summary>If a shutter needs repair, who pays for the work?</summary>
            <p>
              Ask whether the warranty covers labour as well as parts.
              <a href="https://maxxmar.com/wp-content/uploads/2025/10/Product-Warranty.pdf#page=3"> Maxxmar’s
              vinyl and wood shutter warranties</a> exclude shipping and the
              labour to remove and reinstall the shutters. You and your installer
              complete the registration together. Maxxmar must receive it within
              30 days of installation.
            </p>
          </details>
          <details>
            <summary>Can I keep the afternoon sun out without losing the view?</summary>
            <p>
              If the sun comes through the top of the window, split tilt lets
              you close the upper louvres and leave the lower ones open. To <a href="https://www.hydroone.com/saving-money-and-energy/residential/tips-and-tools/window-savings">keep the room cooler</a>,
              make that adjustment before the sun reaches the glass.
            </p>
          </details>
          <details id="care">
            <summary>How do I clean the louvres?</summary>
            <p>
              Close the louvres and dust with a soft, dry cloth. Tilt them the
              other way to catch the edges you missed. Keep wood dry. On
              washable vinyl, wipe marks with a lightly damp cloth and dry
              the surface. <Link to={articlePath("fall-cleaning-tips-for-your-window-treatments-and-curtains")}>More cleaning tips</Link>
            </p>
          </details>
          <details>
            <summary>Why does the glass fog up behind my shutters?</summary>
            <p>
              Closed panels can limit the warm air reaching cold glass. If
              moisture forms on the room side, wipe it away, open the panels
              and clear any vents below the window. If it keeps happening,
              check <a href="https://natural-resources.canada.ca/energy-efficiency/product-energy-ratings/condensation">indoor humidity and airflow</a>.
            </p>
          </details>
          <details>
            <summary>What if a louvre won’t stay put?</summary>
            <p>
              Tilt the louvres halfway and let go. Does one drop, or does the
              whole group slowly close? Send your installer a short video
              of the movement and the collection name on your invoice.
            </p>
          </details>
        </div>
      </div>
    </section>
  );
}

export default function Shutters() {
  return (
    <>
      <SEO
        title={title}
        description={metaDescription}
        location={path}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: title, path },
        ]}
        article={{
          headline: title,
          description: metaDescription,
          author: blogAuthor,
          image: images[0].src,
          datePublished: dateCreated,
          dateModified: updatedAt,
        }}
        imageAlt={images[0].alt}
      />
      <Header3 />
      <main>
        <article className="shutter-guide">
          <Introduction />
          <Privacy />
          <Louvres />
          <Materials />
          <Hardware />
          <Shapes />
          <Doors />
          <Drapery />
          <CommonQuestions />
          <section className="shutter-section">
            <div className="container shutter-pair">
              <div>
                <p className="shutter-label">Working with Marilyn</p>
                <h2>Let’s Start With One Window.</h2>
              </div>
              <div>
                <p>
                  Have a window in mind? We’ll bring the samples to you and take
                  care of everything from measuring to installation.
                </p>
                <div className="shutter-actions">
                  <Link to="/contact">Talk to Marilyn</Link>
                  <Link to="/services">Other services</Link>
                </div>
              </div>
            </div>
          </section>
        </article>
        <RelatedBlogSection currentPath={path} />
      </main>
      <Footer />
    </>
  );
}
