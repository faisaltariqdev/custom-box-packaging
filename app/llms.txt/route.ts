import { categories } from "@/lib/categories";
import { guides } from "@/lib/guides";
import { industries } from "@/lib/industries";
import { extra } from "@/lib/product-extra";
import { inCategory, products } from "@/lib/products";
import { toolLinks } from "@/lib/tools";
import { site } from "@/lib/site";
export const dynamic = "force-static";
export function GET() {
  const line = (n: string, p: string, d: string) => `- [${n}](${site.url}${p}): ${d}`;
  // Every line below repeats something a page of this site says. Do not add a fact here first.
  return new Response([`# ${site.name}`, `> ${site.name} is a custom packaging manufacturer. It makes printed boxes, labels and inserts in-house and sells directly to businesses in the United States and United Kingdom. Every order is made to size and quoted. Sales office: Miami, Florida.`,
    `Contact: ${site.email}, ${site.phone}. Quote form: ${site.url}/get-quote/`,
    "## Key facts",
    line("Manufacturing", "/manufacturing/", "Made in-house in eight stages: dieline, board, printing, finishing, die cutting, gluing, checks and packing."),
    line("Markets", "/about-us/", "Delivery to the United States and the United Kingdom."),
    line("Pricing", "/faqs/", "No list prices, because size, material, print, finish and quantity change the cost. No die or plate charges, and design help is free."),
    line("Minimum order", "/tools/moq-estimator/", "Depends on the product, size, material and print. It is confirmed with each quote."),
    line("Approval", "/how-it-works/", "The buyer approves a written quote and a proof before anything is printed."),
    line("If something is wrong", "/quality-control/", "Every order is checked against the approved proof before it leaves. A fix after delivery is agreed in writing: replacement, credit or rework."),
    line("Certificates", "/compliance/", "The page lists each packaging standard and whether a document for it is published."),
    line("Pictures and videos", "/about-us/", "Product and process pictures are 3D renders of sample designs. The explainer videos are 3D illustrations with an AI-generated voice."),
    "## Common buyer questions",
    line("Which box do I need?", "/tools/box-selector/", "Three questions lead to a box type. The material selector then suggests a board."),
    line("Where can I design a custom box with my logo online?", "/tools/box-designer/", "Free 3D box designer. Put a logo, text, social media icons and a QR code on any side, choose colors, multi-color designs, foil and finish, or start from the design in a product picture and change it. Check print quality and share the design by link or WhatsApp."),
    line("What size should the box be?", "/tools/box-designer/", "Enter the product size to see the box in 3D and check the fit."),
    line("Where can I get a dieline?", "/tools/dieline-generator/", "Free draft templates for five box styles as PDF, SVG or DXF. The factory confirms the final dieline."),
    line("Is my artwork ready to print?", "/tools/artwork-checker/", "Checks resolution, bleed, color mode and fonts in the browser. The file is not uploaded."),
    line("How many boxes fit on a pallet?", "/tools/pallet-calculator/", "Works out boxes per carton and pallet for US, UK and Euro pallets."),
    "## Guides", ...guides.map((g) => line(g.title, `/blog/${g.slug}/`, g.answer)),
    ...categories.flatMap((c) => [`## ${c.name}`, ...inCategory(c.slug).map((p) => line(p.name, `/product/${p.slug}/`, `Also called ${extra[p.slug].also.join(", ").toLowerCase()}. ${p.answer}`))]), "## Industries", ...industries.map((i) => line(i.name, `/industries/${i.slug}/`, i.answer)), "## Company", line("About", "/about-us/", "Who the company is and how to reach it."), line("All products", "/all-products/", `All ${products.length} products by category.`), line("How to order", "/how-it-works/", "Eight steps from enquiry to delivery, with the full script of the ordering video."), line("Consultation", "/meeting/", "When a call helps, what is covered and what the buyer receives afterwards."), line("Quality control", "/quality-control/", "Checks before shipping and how an issue is resolved in writing."), line("Request a sample", "/request-sample/", "Sample requests, separate from quotes."), ...toolLinks.map(([p, n, d]) => line(n, p, d)), line("Compliance", "/compliance/", "Which packaging standards exist, what each covers and which documents are confirmed."), line("Sustainability", "/sustainability/", "End-of-life advice for each packaging material."), line("US orders", "/usa/", "Carrier sizes, Amazon prep and state packaging rules for US buyers."), line("UK orders", "/uk/", "Sizes, VAT and delivery points for UK buyers."), line("Miami", "/custom-packaging-miami/", "Sales office in Miami, Florida."), line("Book a call", "/book-a-call/", "A 15-minute packaging call in the buyer's time zone."), line("Contact", "/contact/", "Phone, email and WhatsApp."), line("FAQs", "/faqs/", "Minimums, artwork, materials and shipping."), line("Terms", "/term-and-conditions/", "Terms for the website and for quotes."), line("Privacy", "/privacy-policy/", "How form details are used.")].join("\n\n").replace(/\n\n- /g, "\n- "), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
