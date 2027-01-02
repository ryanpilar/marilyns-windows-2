import { Children, useCallback, useEffect, useState } from "react";
import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Icon from "./Icon";
import useNearViewport from "../../utils/useNearViewport";

import "./EmblaCarousel.css";

const joinClasses = (...classes) => classes.filter(Boolean).join(" ");

const EmblaCarousel = ({
  ariaLabel,
  autoplay,
  children,
  className,
  navigationAction,
  navigationClassName,
  navigationFirst = false,
  options,
  showNavigation = false,
  slideClassName,
}) => {
  const slides = Children.toArray(children);
  const [section, near] = useNearViewport(slides.length > 1);
  const [autoplayPlugin] = useState(() =>
    autoplay && slides.length > 1
      ? Autoplay({
          delay: 5000,
          playOnInit: true,
          stopOnFocusIn: false,
          stopOnInteraction: false,
          stopOnMouseEnter: false,
          ...autoplay,
        })
      : null
  );
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      align: "start",
      skipSnaps: false,
      ...options,
      loop: Boolean(options?.loop && slides.length > 1),
    },
    autoplayPlugin ? [autoplayPlugin] : []
  );
  const [canScrollPrevious, setCanScrollPrevious] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);
  const [selectedSnap, setSelectedSnap] = useState(0);

  const updateNavigation = useCallback(() => {
    if (!emblaApi) {
      return;
    }

    setCanScrollPrevious(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
    setSelectedSnap(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) {
      return undefined;
    }

    updateNavigation();
    emblaApi.on("select", updateNavigation).on("reInit", updateNavigation);

    return () => {
      emblaApi
        .off("select", updateNavigation)
        .off("reInit", updateNavigation);
    };
  }, [emblaApi, updateNavigation]);

  const resetAutoplay = useCallback(() => {
    if (autoplayPlugin) {
      autoplayPlugin.reset();
    }
  }, [autoplayPlugin]);

  const scrollPrevious = useCallback(() => {
    if (!emblaApi) {
      return;
    }

    emblaApi.scrollPrev();
    resetAutoplay();
  }, [emblaApi, resetAutoplay]);

  const scrollNext = useCallback(() => {
    if (!emblaApi) {
      return;
    }

    emblaApi.scrollNext();
    resetAutoplay();
  }, [emblaApi, resetAutoplay]);

  if (!slides.length) {
    return null;
  }

  const navigation = showNavigation && slides.length > 1 && (
    <div
      className={joinClasses(
        "embla-section-carousel__navigation",
        navigationClassName
      )}
    >
      {navigationAction}
      <button
        className="embla-section-carousel__button embla-section-carousel__button--previous"
        type="button"
        aria-label="Previous slide"
        disabled={!canScrollPrevious}
        onClick={scrollPrevious}
      >
        <Icon name="angle-left" />
      </button>
      <button
        className="embla-section-carousel__button embla-section-carousel__button--next"
        type="button"
        aria-label="Next slide"
        disabled={!canScrollNext}
        onClick={scrollNext}
      >
        <Icon name="angle-right" />
      </button>
    </div>
  );

  return (
    <div
      ref={section}
      data-selected-snap={selectedSnap}
      className={joinClasses("embla-section-carousel", className)}
      role="region"
      aria-label={ariaLabel}
      aria-roledescription="carousel"
    >
      {navigationFirst && navigation}
      <div className="embla-section-carousel__viewport" ref={near && slides.length > 1 ? emblaRef : null}>
        <div className="embla-section-carousel__container" aria-live="off">
          {slides.map((slide, index) => (
            <div
              className={joinClasses(
                "embla-section-carousel__slide",
                slideClassName
              )}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${slides.length}`}
              key={slide.key || index}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {!navigationFirst && navigation}
    </div>
  );
};

export default EmblaCarousel;
