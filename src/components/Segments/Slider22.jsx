import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Fade from "embla-carousel-fade";
import { heroSlides } from "../../content/heroSlides";
import SliderSingle from "./SliderSingle";

const AUTOPLAY_DELAY = 8000;
const PREFETCH_DELAY = 3500;

const Slider22 = () => {
  const heroRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [status, setStatus] = useState({});
  const [loadSecondarySlides, setLoadSecondarySlides] = useState(false);
  const [requestedId, setRequestedId] = useState(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const slides = heroSlides.filter(slide => status[slide.id] !== "failed");
  const firstReady = status[slides[0]?.id] === "loaded";
  const ready = slides.length > 1 && slides.every(slide => status[slide.id] === "loaded");
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: slides.length > 1, duration: 38, watchDrag: ready },
    [Fade(), Autoplay({
      active: ready && !prefersReducedMotion,
      delay: AUTOPLAY_DELAY,
      stopOnInteraction: false,
    })]
  );

  useEffect(() => {
    if (!emblaApi) return;
    const selectSlide = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    selectSlide();
    emblaApi.on("select", selectSlide).on("reInit", selectSlide);

    return () => {
      emblaApi.off("select", selectSlide).off("reInit", selectSlide);
    };
  }, [emblaApi]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () =>
      setPrefersReducedMotion(mediaQuery.matches);

    updateMotionPreference();

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", updateMotionPreference);
      return () =>
        mediaQuery.removeEventListener("change", updateMotionPreference);
    }

    mediaQuery.addListener(updateMotionPreference);
    return () => mediaQuery.removeListener(updateMotionPreference);
  }, []);

  // Give the first photo a head start unless someone interacts first.
  useEffect(() => {
    if (!firstReady || loadSecondarySlides || prefersReducedMotion || slides.length < 2) return;
    const timer = window.setTimeout(() => setLoadSecondarySlides(true), PREFETCH_DELAY);
    return () => window.clearTimeout(timer);
  }, [firstReady, loadSecondarySlides, prefersReducedMotion, slides.length]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) {
      return undefined;
    }

    if (prefersReducedMotion) {
      hero.style.setProperty("--hero-parallax-y", "0px");
      return undefined;
    }

    let animationFrame = 0;

    const updateParallax = () => {
      animationFrame = 0;
      const bounds = hero.getBoundingClientRect();

      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) {
        return;
      }

      const distance = Math.min(Math.max(-bounds.top, 0), bounds.height);
      const maximumOffset = window.innerWidth < 779 ? 28 : 48;
      const offset = (distance / bounds.height) * maximumOffset;
      hero.style.setProperty("--hero-parallax-y", `${offset.toFixed(2)}px`);
    };

    const requestParallaxUpdate = () => {
      if (!animationFrame) {
        animationFrame = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
    window.addEventListener("resize", requestParallaxUpdate);

    return () => {
      window.removeEventListener("scroll", requestParallaxUpdate);
      window.removeEventListener("resize", requestParallaxUpdate);
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, [prefersReducedMotion]);

  const onImageStatus = useCallback((id, result) => {
    setStatus(current => current[id] === result ? current : { ...current, [id]: result });
  }, []);

  const scrollTo = (index) => {
    setLoadSecondarySlides(true);
    setRequestedId(slides[index].id);
  };

  // An early click can beat the download. Failed slides can also shift indexes.
  const requestedIndex = slides.findIndex(slide => slide.id === requestedId);
  useEffect(() => {
    if (!emblaApi || !requestedId || !status[requestedId]) return;
    if (requestedIndex !== -1) {
      emblaApi.scrollTo(requestedIndex);
      emblaApi.plugins().autoplay.reset();
    }
    setRequestedId(null);
  }, [emblaApi, status, requestedId, requestedIndex]);

  const scrollPrevious = () => scrollTo((selectedIndex + slides.length - 1) % slides.length);
  const scrollNext = () => scrollTo((selectedIndex + 1) % slides.length);

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollPrevious();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollNext();
    }
  };

  if (!slides.length) {
    return null;
  }

  return (
    <section
      ref={heroRef}
      id="welcome_wrapper"
      className="hero-slider hero-carousel"
      aria-label="Featured interior design projects"
      aria-roledescription="carousel"
      onPointerDownCapture={() => setLoadSecondarySlides(true)}
      onFocusCapture={() => setLoadSecondarySlides(true)}
      onKeyDown={handleKeyDown}
    >
      <div className="hero-carousel__viewport" ref={emblaRef}>
        <div className="hero-carousel__container" aria-live="off">
          {slides.map((slide, index) => (
            <div
              className="hero-carousel__slide"
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              aria-hidden={selectedIndex !== index}
            >
              <div className="hero-carousel__media">
                <SliderSingle
                  slide={slide}
                  isPriority={index === 0}
                  shouldLoad={index === 0 || loadSecondarySlides}
                  onImageStatus={onImageStatus}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="hero-carousel__frame" aria-hidden="true" />

      {slides.length > 1 && (
        <>
          <button
            className="hero-carousel__arrow hero-carousel__arrow--previous"
            type="button"
            aria-label="Show previous slide"
            onClick={scrollPrevious}
          >
            <span aria-hidden="true" />
          </button>
          <button
            className="hero-carousel__arrow hero-carousel__arrow--next"
            type="button"
            aria-label="Show next slide"
            onClick={scrollNext}
          >
            <span aria-hidden="true" />
          </button>
          <div className="hero-carousel__dots" aria-label="Choose a slide">
            {slides.map((slide, index) => (
              <button
                className={`hero-carousel__dot${
                  selectedIndex === index ? " is-selected" : ""
                }`}
                key={slide.id}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={selectedIndex === index ? "true" : undefined}
                onClick={() => scrollTo(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default Slider22;
