import { categories } from "@/lib/categories";
import { guides } from "@/lib/guides";
import { industries } from "@/lib/industries";
import { extra } from "@/lib/product-extra";
import { inCategory } from "@/lib/products";
import { toolLinks } from "@/lib/tools";
import { site } from "@/lib/site";
export const dynamic = "force-static";
export function GET() {
  const line = (n: string, p: string, d: string) => `- [${n}](${site.url}${p}): ${d}`;
  return new Response([`# ${site.name}`, `> Custom packaging manufacturer. Makes custom printed boxes in-house for businesses of every size in the United States and United Kingdom. The minimum order depends on the product. Prices are not published; every order is quoted. Sales office: Miami, Florida.`,
    `Contact: ${site.email}, ${site.phone}. Quote form: ${site.url}/get-quote/`, "## Guides", ...guides.map((g) => line(g.title, `/blog/${g.slug}/`, g.answer)),
    ...categories.flatMap((c) => [`## ${c.name}`, ...inCategory(c.slug).map((p) => line(p.name, `/product/${p.slug}/`, `Also called ${extra[p.slug].also.join(", ").toLowerCase()}. ${p.answer}`))]), "## Industries", ...industries.map((i) => line(i.name, `/industries/${i.slug}/`, i.answer)), "## Company", line("Manufacturing", "/manufacturing/", "The eight stages from dieline to delivery."), line("How to order", "/how-it-works/", "Eight steps from enquiry to delivery, with the full script of the ordering video."), line("Consultation", "/meeting/", "When a call helps, what is covered and what the buyer receives afterwards."), line("Quality control", "/quality-control/", "Checks before shipping and how an issue is resolved in writing."), line("Request a sample", "/request-sample/", "Sample requests, separate from quotes."), ...toolLinks.map(([p, n, d]) => line(n, p, d)), line("Compliance", "/compliance/", "Which packaging standards exist, what each covers and which documents are confirmed."), line("Sustainability", "/sustainability/", "End-of-life advice for each packaging material."), line("US orders", "/usa/", "Carrier sizes, Amazon prep and state packaging rules for US buyers."), line("UK orders", "/uk/", "Sizes, VAT and delivery points for UK buyers."), line("FAQs", "/faqs/", "Minimums, artwork, materials and shipping.")].join("\n\n").replace(/\n\n- /g, "\n- "), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
