import "./GuideElements.css";

export function GuidePhoto({ image, sizes, alt }) {
  return (
    <figure className="guide-framed-photo">
      <img {...image} sizes={sizes} alt={alt} loading="lazy" decoding="async" />
    </figure>
  );
}

export function GuideSteps({ items }) {
  return (
    <ol className="guide-steps">
      {items.map(({ title, copy }, index) => (
        <li key={title}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div>
            <h3>{title}</h3>
            <p>{copy}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
