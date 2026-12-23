import type { MetadataRoute } from "next";
import { isComplete, studies } from "@/lib/case-studies";
import { toolLinks } from "@/lib/tools";
import { categories } from "@/lib/categories";
import { guides } from "@/lib/guides";
import { industries } from "@/lib/industries";
import { products } from "@/lib/products";
import { img, site } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string, image?: string, date = site.updated.pages) => ({ url: site.url + p, lastModified: date, ...(image && { images: [site.url + image] }) });
  const languages = { "en-US": `${site.url}/`, "en-GB": `${site.url}/uk/`, "x-default": `${site.url}/` };
  return [
    { ...u("/", "/images/process/custom-box-dieline.webp"), alternates: { languages } }, { ...u("/uk/"), alternates: { languages } }, u("/manufacturing/", "/images/process/custom-box-folding-gluing.webp"),
    ...["/all-products/", "/industries/", "/usa/", "/get-quote/", "/book-a-call/", "/custom-packaging-miami/", "/about-us/", "/contact/", "/faqs/", "/blog/", "/compliance/", "/sustainability/", "/request-sample/", "/how-it-works/", "/meeting/", "/quality-control/", "/tools/", ...toolLinks.map(([p]) => p), "/privacy-policy/", "/term-and-conditions/"].map((p) => u(p)),
    // Case studies join the sitemap when their facts are complete; until then they carry noindex.
    ...(studies.some(isComplete) ? [u("/case-studies/")] : []), ...studies.filter(isComplete).map((s) => u(`/case-studies/${s.slug}/`)),
    ...industries.map((i) => u(`/industries/${i.slug}/`, img(i.image))),
    ...categories.map((c) => u(`/product-category/${c.slug}/`, img(c.image), site.updated.categories)), ...products.map((p) => u(`/product/${p.slug}/`, img(p.slug), site.updated.products)), ...guides.map((g) => u(`/blog/${g.slug}/`, img(g.image), g.date)),
  ];
}
