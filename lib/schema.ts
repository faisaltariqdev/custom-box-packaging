import { BRAND_LEGAL_NAME, LEGAL_NAME_CONFIRMED } from "./brand";
import { confirmed } from "./compliance";
import { site } from "./site";
const id = `${site.url}/#organization`;
export const organization = {
  "@context": "https://schema.org", "@type": "Organization", "@id": id, name: site.name, url: `${site.url}/`,
  logo: { "@type": "ImageObject", url: `${site.url}/icon-512.png`, width: 512, height: 512 }, image: `${site.url}/og.jpg`, email: site.email, telephone: site.tel,
  description: `${site.name} is an in-house manufacturer of custom packaging with UK & USA delivery. It makes custom printed boxes in-house for businesses in the United States and United Kingdom.`,
  address: { "@type": "PostalAddress", ...(site.street && { streetAddress: site.street }), addressLocality: site.city, addressRegion: site.region, postalCode: site.postal, addressCountry: site.country },
  contactPoint: { "@type": "ContactPoint", contactType: "sales", telephone: site.tel, email: site.email, areaServed: ["US", "GB"], availableLanguage: "en" },
  areaServed: [{ "@type": "Country", name: "United States" }, { "@type": "Country", name: "United Kingdom" }],
  knowsAbout: ["Custom packaging manufacturing", "Custom boxes", "Folding cartons", "Corrugated boxes", "Rigid boxes", "Packaging inserts", "Packaging printing"],
  sameAs: site.profiles,
  ...(LEGAL_NAME_CONFIRMED && { legalName: BRAND_LEGAL_NAME }), ...(site.founded && { foundingDate: site.founded }),
  // Only certificates with a real number in lib/compliance.ts. [TODO: client to confirm]
  ...(confirmed.length > 0 && { hasCredential: confirmed.map((c) => ({ "@type": "Certification", name: c.name, certificationIdentification: c.certificate, ...(c.url && { url: c.url }) })) }),
};
export const website = { "@context": "https://schema.org", "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: `${site.url}/`, publisher: { "@id": id } };
export const crumbs = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: site.url + path })),
});
export const faqPage = (faqs: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});
/** Service, not Product: Google requires a price or genuine reviews for Product rich results, and boxes are quoted to order. */
export const service = (name: string, description: string, path: string, image: string, areas: ("US" | "GB")[] = ["US", "GB"], more?: { also: string[]; versions: string[] }, output?: { material: string; facts: [string, string][] }) => ({
  "@context": "https://schema.org", "@type": "Service", "@id": `${site.url + path}#service`, name, ...(more && { alternateName: more.also, hasOfferCatalog: { "@type": "OfferCatalog", name: `${name}: versions`, itemListElement: more.versions.map((v) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: v } })) } }), description, url: site.url + path, image: site.url + image,
  // What the service produces. Only facts that the page states; no price, rating or minimum.
  ...(output && { serviceOutput: { "@type": "Product", name, image: site.url + image, material: output.material, manufacturer: { "@id": id }, additionalProperty: output.facts.map(([n, value]) => ({ "@type": "PropertyValue", name: n, value })) } }),
  serviceType: name, provider: { "@id": id }, areaServed: areas.map((a) => ({ "@type": "Country", name: a === "US" ? "United States" : "United Kingdom" })), audience: { "@type": "BusinessAudience", audienceType: "Businesses" },
});
export const article = (title: string, description: string, path: string, image: string, date: string) => ({
  "@context": "https://schema.org", "@type": "Article", headline: title, description, image: site.url + image, datePublished: date, dateModified: date,
  author: { "@id": id }, publisher: { "@id": id }, mainEntityOfPage: site.url + path,
});
export const itemList = (items: [string, string][]) => ({
  "@context": "https://schema.org", "@type": "ItemList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, url: site.url + path })),
});
/** A free tool that runs in the browser. No price or rating is stated, because none exists. */
export const webApp = (name: string, description: string, path: string, features: string[], image = "/og.jpg") => ({
  "@context": "https://schema.org", "@type": "WebApplication", "@id": `${site.url + path}#app`, name, description, url: site.url + path, image: site.url + image, applicationCategory: "BusinessApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", isAccessibleForFree: true, inLanguage: "en", featureList: features, publisher: { "@id": id }, provider: { "@id": id },
});
