import { Helmet } from "react-helmet-async";
import { business, CANONICAL_ORIGIN, SITE_NAME, BUSINESS_ID, WEBSITE_ID } from "../../content/business";
import maxxZip from "../../content/maxxZip.json";

export { CANONICAL_ORIGIN, SITE_NAME };

function normalizeCanonicalPath(inputPath) {
  if (!inputPath) {
    return "/";
  }

  let candidatePath = String(inputPath).trim();
  if (!candidatePath) {
    return "/";
  }

  try {
    candidatePath = new URL(candidatePath, CANONICAL_ORIGIN).pathname || "/";
  } catch (error) {
    // Keep the raw path when parsing fails; it is normalized below.
  }

  const withLeadingSlash = candidatePath.startsWith("/")
    ? candidatePath
    : `/${candidatePath}`;
  const withoutDuplicateSlashes = withLeadingSlash.replace(/\/{2,}/g, "/");

  if (withoutDuplicateSlashes === "/") {
    return "/";
  }

  return withoutDuplicateSlashes.replace(/\/+$/, "");
}

function toAbsoluteUrl(value) {
  if (!value) {
    return undefined;
  }

  try {
    return new URL(value, `${CANONICAL_ORIGIN}/`).href;
  } catch (error) {
    return undefined;
  }
}

function createBreadcrumbJsonLd(breadcrumbs, canonicalUrl) {
  const validBreadcrumbs = Array.isArray(breadcrumbs)
    ? breadcrumbs.filter((breadcrumb) => breadcrumb?.name && breadcrumb?.path)
    : [];

  if (validBreadcrumbs.length < 2) {
    return null;
  }

  return {
    "@type": "BreadcrumbList",
    "@id": `${canonicalUrl}#breadcrumb`,
    itemListElement: validBreadcrumbs.map((breadcrumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: breadcrumb.name,
      item: `${CANONICAL_ORIGIN}${normalizeCanonicalPath(breadcrumb.path)}`,
    })),
  };
}

function createArticleJsonLd(article, canonicalUrl, fallbackDescription) {
  if (!article?.headline) {
    return null;
  }

  const rawImages = Array.isArray(article.image)
    ? article.image
    : [article.image];
  const images = rawImages.map(toAbsoluteUrl).filter(Boolean);

  return {
    "@type": "BlogPosting",
    "@id": `${canonicalUrl}#article`,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: article.headline,
    description: article.description || fallbackDescription || undefined,
    image: images.length ? images : undefined,
    datePublished: article.datePublished || undefined,
    dateModified: article.dateModified || article.datePublished || undefined,
    author: article.author ? {
      "@type": "Person",
      name: article.author,
      ...(article.author === "Marilyn Pilarczyk" && {
        "@id": CANONICAL_ORIGIN + "/aboutme#marilyn",
        url: CANONICAL_ORIGIN + "/aboutme",
      }),
    } : {
      "@type": "Organization",
      "@id": BUSINESS_ID,
      name: SITE_NAME,
      url: CANONICAL_ORIGIN + "/",
    },
    publisher: {
      "@id": BUSINESS_ID,
    },
    inLanguage: "en-CA",
  };
}

export default function SEO({
  title = SITE_NAME,
  description = "",
  location,
  robots = "index, follow",
  missing = false,
  breadcrumbs = [],
  article = null,
  image,
  imageAlt,
}) {
  const fallbackPath =
    typeof window !== "undefined" && window.location
      ? window.location.pathname
      : "";
  const rawPath =
    typeof location === "string"
      ? location
      : location && typeof location.pathname === "string"
        ? location.pathname
        : fallbackPath;
  const normalizedPath = normalizeCanonicalPath(rawPath);
  const canonicalUrl = `${CANONICAL_ORIGIN}${normalizedPath}`;
  const safeTitle =
    typeof title === "string" && title.trim() ? title.trim() : SITE_NAME;
  const safeDescription =
    typeof description === "string" && description.trim()
      ? description.trim()
      : "";
  const articleImage = Array.isArray(article?.image)
    ? article.image[0]
    : article?.image;
  const socialImage = toAbsoluteUrl(image || articleImage);

  const websiteJsonLd = {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: `${CANONICAL_ORIGIN}/`,
    publisher: {
      "@id": BUSINESS_ID,
    },
    inLanguage: "en-CA",
  };
  const breadcrumbJsonLd = createBreadcrumbJsonLd(
    breadcrumbs,
    canonicalUrl
  );
  const articleJsonLd = createArticleJsonLd(
    article,
    canonicalUrl,
    safeDescription
  );
  if (missing) {
    return (
      <Helmet>
        <title>{safeTitle}</title>
        <meta name="description" content={safeDescription} />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
    );
  }

  const serviceName = {
    "/services": "Custom window treatments, measurement and installation",
    [maxxZip.path]: "Maxxmar Maxx-Zip exterior shade installation",
  }[normalizedPath];
  const service = serviceName ? {
    "@type": "Service",
    "@id": canonicalUrl + "#service",
    name: serviceName,
    ...(normalizedPath === maxxZip.path && {
      serviceType: "Custom exterior roller shade measurement and installation",
      description: maxxZip.serviceDescription,
      isRelatedTo: { "@id": maxxZip.manufacturerUrl, name: maxxZip.title },
    }),
    url: canonicalUrl,
    provider: { "@id": BUSINESS_ID },
    areaServed: business.areaServed,
  } : null;
  const person = normalizedPath === "/aboutme" ? {
    "@type": "Person",
    "@id": canonicalUrl + "#marilyn",
    name: "Marilyn Pilarczyk",
    url: canonicalUrl,
    worksFor: { "@id": BUSINESS_ID },
  } : null;
  const subject = articleJsonLd || service || person;
  if (articleJsonLd && service) {
    articleJsonLd.about = { "@id": service["@id"] };
  }

  const page = {
    "@type": {
      "/contact": "ContactPage", "/aboutme": "AboutPage",
      "/gallery": "CollectionPage", "/blog": "CollectionPage",
    }[normalizedPath] || "WebPage",
    "@id": canonicalUrl,
    url: canonicalUrl,
    name: safeTitle,
    description: safeDescription,
    inLanguage: "en-CA",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": BUSINESS_ID },
    breadcrumb: breadcrumbJsonLd ? { "@id": breadcrumbJsonLd["@id"] } : undefined,
    mainEntity: subject ? { "@id": subject["@id"] } : undefined,
    primaryImageOfPage: socialImage ? {
      "@type": "ImageObject", contentUrl: socialImage, caption: imageAlt,
    } : undefined,
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      business,
      page,
      websiteJsonLd,
      breadcrumbJsonLd,
      articleJsonLd,
      service,
      person,
    ].filter(Boolean),
  };

  return (
    <Helmet>
      <title>{safeTitle}</title>
      {safeDescription && (
        <meta name="description" content={safeDescription} />
      )}
      <link rel="canonical" href={canonicalUrl} />

      <meta name="robots" content={robots} />
      <meta property="og:type" content={articleJsonLd ? "article" : "website"} />
      <meta property="og:locale" content="en_CA" />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={safeTitle} />
      {safeDescription && (
        <meta property="og:description" content={safeDescription} />
      )}
      {socialImage && <meta property="og:image" content={socialImage} />}
      {socialImage && imageAlt && (
        <meta property="og:image:alt" content={imageAlt} />
      )}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={safeTitle} />
      {safeDescription && (
        <meta name="twitter:description" content={safeDescription} />
      )}
      {socialImage && <meta name="twitter:image" content={socialImage} />}
      {socialImage && imageAlt && (
        <meta name="twitter:image:alt" content={imageAlt} />
      )}
      <script type="application/ld+json">
        {JSON.stringify(structuredData).replace(/</g, "\\u003c")}
      </script>
    </Helmet>
  );
}
