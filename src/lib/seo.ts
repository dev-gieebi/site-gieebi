import { AGENCES, mapsHref } from "../data/agences";
import { SITE } from "../data/site";

interface MetaInput {
  title: string;
  description: string;
  path: string;
  /** Image de partage (chemin public). Par défaut : /images/og-image.jpg (1200 × 630). */
  image?: string;
  /** false = page exclue des moteurs de recherche (noindex). */
  index?: boolean;
}

/** Image de partage par défaut (générée par `npm run images`). */
export const OG_IMAGE = { src: "/images/og-image.jpg", width: 1200, height: 630 };

/** Balises <title>, description, robots, Open Graph, Twitter et canonique d'une route. */
export function buildMeta({ title, description, path, image = OG_IMAGE.src, index = true }: MetaInput) {
  const url = `${SITE.url}${path}`;
  const img = image.startsWith("http") ? image : `${SITE.url}${image}`;
  return [
    { title },
    { name: "description", content: description },
    { name: "robots", content: index ? "index, follow, max-image-preview:large" : "noindex, follow" },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "fr_FR" },
    { property: "og:site_name", content: SITE.name },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: img },
    { property: "og:image:width", content: String(OG_IMAGE.width) },
    { property: "og:image:height", content: String(OG_IMAGE.height) },
    { property: "og:image:alt", content: `${SITE.name} — Eau, Électricité, Génie civil` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: img },
    { tagName: "link", rel: "canonical", href: url },
  ];
}

function toE164(phone: string): string {
  return `+241${phone
    .replace(/\(\+241\)/, "")
    .replace(/\D/g, "")
    .replace(/^0/, "")}`;
}

/** Données structurées Organization + LocalBusiness (une entrée par agence). */
export function organizationJsonLd(): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    legalName: SITE.legalName,
    alternateName: SITE.fullName,
    url: SITE.url,
    logo: `${SITE.url}${SITE.logo}`,
    foundingDate: String(SITE.foundingYear),
    email: SITE.email,
    telephone: SITE.phones.map((p) => p.tel),
    areaServed: "GA",
    subOrganization: AGENCES.map((a) => ({
      "@type": "LocalBusiness",
      name: `${SITE.name} — ${a.name}`,
      email: a.email,
      telephone: a.phones.map(toE164),
      address: {
        "@type": "PostalAddress",
        streetAddress: a.address,
        addressRegion: a.region,
        addressCountry: "GA",
      },
      hasMap: mapsHref(a),
    })),
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
