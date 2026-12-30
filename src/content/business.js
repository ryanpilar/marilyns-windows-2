import { BUSINESS_IMAGES } from "./seoImages";

export const CANONICAL_ORIGIN = "https://www.marilynswindows.com";
export const SITE_NAME = "Marilyn's Windows & Interiors";

export const BUSINESS_ID = `${CANONICAL_ORIGIN}/#business`;
export const WEBSITE_ID = `${CANONICAL_ORIGIN}/#website`;
const BUSINESS_DESCRIPTION =
  "A Milton-based custom drapery and window treatment workroom serving residential clients and partnering with interior designers across Halton and surrounding areas.";

export const business = {
  "@type": "LocalBusiness",
  "@id": BUSINESS_ID,
  name: SITE_NAME,
  alternateName: "Marilyn's Windows",
  description: BUSINESS_DESCRIPTION,
  url: `${CANONICAL_ORIGIN}/`,
  logo: `${CANONICAL_ORIGIN}/logo512.png`,
  image: BUSINESS_IMAGES,
  telephone: "+1-905-878-0626",
  email: "marilyn@marilynswindows.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "468 Valleyview Cr.",
    addressLocality: "Milton",
    addressRegion: "ON",
    postalCode: "L9T 3L2",
    addressCountry: "CA",
  },
  areaServed: [
    { "@type": "City", name: "Milton" },
    { "@type": "City", name: "Burlington" },
    { "@type": "City", name: "Oakville" },
    { "@type": "City", name: "Mississauga" },
    { "@type": "City", name: "Georgetown" },
    { "@type": "AdministrativeArea", name: "Halton Region" },
    { "@type": "AdministrativeArea", name: "Greater Toronto Area" },
  ],
  sameAs: [
    "https://www.facebook.com/marilynswindows/",
    "https://www.instagram.com/marilynwindowsandinteriors/",
  ],
};
