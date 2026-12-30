import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./GalleryCards.css";

function shorten(text, limit) {
  if (text.length <= limit) return text;
  const excerpt = text.slice(0, limit);
  const space = excerpt.lastIndexOf(" ");
  return (space > 0 ? excerpt.slice(0, space) : excerpt) + "...";
}

export default function ProjectCard({ project, variant = "grid", overlayId }) {
  const { title, image, description, path } = project;
  const card = useRef(null);
  const [open, setOpen] = useState(false);
  const [small, setSmall] = useState(false);
  const grid = variant === "grid";
  const related = variant === "related";

  function toggle() {
    if (!open && !grid) setSmall(card.current.getBoundingClientRect().width < 225);
    setOpen(!open);
  }

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  }

  function close(event) {
    event.stopPropagation();
    setOpen(false);
    card.current.focus();
  }

  const thumbnail = (
    <div className="img-opacity">
      <img
        src={image.thumbnail.src}
        alt={image.alt}
        loading="lazy"
        decoding={related ? undefined : "async"}
        fetchpriority={related ? undefined : "low"}
        data-caption={image.caption}
        data-pin-description={image.dataPin}
        width={image.thumbnail.width}
        height={image.thumbnail.height}
      />
    </div>
  );

  return (
    <div
      ref={card}
      className={`wt-img-effect ${grid ? "wt-img-black-bg " : ""}gallery-click-overlay-card`}
      role="button"
      tabIndex={0}
      aria-expanded={grid ? undefined : open}
      aria-controls={overlayId}
      aria-label={`Toggle details for ${title}`}
      onClick={toggle}
      onKeyDown={handleKeyDown}
    >
      {grid ? thumbnail : <div className="wt-img-black-bg">{thumbnail}</div>}
      <div
        id={overlayId}
        className={`overlay-bx-2 gallery-click-overlay${open ? " is-open" : ""}`}
        aria-hidden={!open}
        inert={open ? undefined : ""}
      >
        <div className="line-amiation">
          <div className="text-white font-weight-300 p-a40">
            <button
              type="button"
              className="gallery-click-overlay-close"
              aria-label="Close card details"
              onClick={close}
            >
              <span className="gallery-click-overlay-close-icon" aria-hidden="true" />
            </button>
            <h3 className="text-white font-20 letter-spacing-1 text-uppercase gallery-click-overlay-title">
              {title}
            </h3>
            <p className="gallery-click-overlay-description">
              {small ? shorten(description, related ? 150 : 125) : description}
            </p>
            <Link
              to={path}
              className="gallery-click-overlay-see-more"
              onClick={event => event.stopPropagation()}
            >
              View Project<span className="sr-only">: {title}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
