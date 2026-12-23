import { BRAND_NAME } from "@/lib/brand";
import { Banner, Crumbs, Faqs, H1 } from "@/components/ui";
import type { Faq } from "@/lib/products";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Box FAQs: Minimums, Artwork, Shipping", path: "/faqs/", description: "Answers about custom boxes: minimum order, cost, artwork files, dielines, materials, finishes, proofs, samples and shipping to the US and UK." });
const faqs: Faq[] = [
  ["What is the smallest order I can place?", "The minimum order quantity (MOQ) depends on the product, size, material and print. Tell us what you need and we will confirm the minimum in your quote."],
  ["Do you make the boxes yourselves?", `Yes. ${BRAND_NAME} is a custom packaging manufacturer, and we make boxes in-house. The manufacturing page explains each stage.`],
  ["Why are there no prices on the website?", "Every box is made to order. Size, material, print, finish and quantity all change the price, so we quote each job instead of showing a figure that would not match yours."],
  ["Do you work with small businesses?", "Yes. We work with businesses of every size and in every industry, from new brands to large buyers."],
  ["What do I need to get a price?", "The product or box size, quantity, delivery country and any finish you want. If you are unsure about the box, describe the product."],
  ["Are there setup, die or plate charges?", "No. We do not add die or plate charges."],
  ["Is design help really free?", "Yes. We help place your logo and text on the dieline and send a proof for approval."],
  ["What is a dieline?", "It is a flat template that shows where a box is cut and folded. We supply one for your size."],
  ["Which materials do you offer?", "Cardboard from 12 to 24 pt, kraft, recycled buxboard, corrugated and rigid board."],
  ["What finishes can I choose?", "Matte or gloss lamination, foil stamping, embossing and spot UV. You can also add windows and inserts."],
  ["Do boxes arrive flat?", "Most do, which saves freight and storage. Rigid boxes normally arrive assembled."],
  ["How long will my order take?", "It depends on quantity, box style, finish and destination. Your quote will give a timeline, so tell us your deadline at the start."],
  ["Is shipping free?", "Shipping is free on qualifying orders. Your quote will confirm whether yours qualifies."],
  ["Do you ship to the United Kingdom?", "Yes. Import VAT and duty may apply, so ask us to state delivery terms on your quote."],
];
export default function Page() { return (<><div className="wrap"><Crumbs items={[["FAQs", "/faqs/"]]} /><div className="phead"><H1>Custom box questions, answered</H1><p className="lead">Short answers about ordering. If yours is missing, send it on WhatsApp or by email.</p></div><Faqs title="Before you order" faqs={faqs} /></div><Banner /></>); }
