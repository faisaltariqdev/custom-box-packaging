import { BRAND_NAME } from "./brand";
import type { Metadata } from "next";
/** Business facts. Everything here appears in public copy and schema, so keep it true. */
export const site = {
  name: BRAND_NAME,
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://youcustomboxes.com").replace(/\/$/, ""),
  phone: "+1 786 386 1988", tel: "+17863861988", whatsapp: "17863861988",
  email: "sales@youcustomboxes.com",
  city: "Miami", region: "FL", postal: "33101", country: "US",
  /** Year the company started and the office street. Schema includes them once they are filled in. */
  founded: null as string | null, // [TODO: client to confirm]
  street: null as string | null, // [TODO: client to confirm]
  // [TODO: client to confirm] this page and add any other official profile. Never list a profile that has not been checked.
  profiles: ["https://www.facebook.com/youcustomboxes/"],
  /** Change a date only when that group of pages really changes. It feeds the sitemap, which Bing and Google use to decide what to crawl again. */
  updated: { pages: "2026-12-23", products: "2026-12-23", categories: "2026-12-23" },
};
export const wa = (text = "Hi, I would like a quote for custom boxes.") => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
export const img = (slug: string) => `/images/products/${slug}.webp`;

export function meta({ title, description, path, image = "/og.jpg", type = "website", languages }: {
  title: string; description: string; path: string; image?: string; type?: "website" | "article"; languages?: Record<string, string>;
}): Metadata {
  return {
    title: { absolute: title.length <= 41 ? `${title} | ${site.name}` : title }, description,
    alternates: { canonical: path, languages, types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { title, description, url: path, siteName: site.name, type, images: [{ url: image, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
