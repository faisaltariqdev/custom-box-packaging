import { BRAND_NAME } from "@/lib/brand";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head, ProductGrid, Three } from "@/components/ui";
import { bySlug } from "@/lib/products";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Packaging Miami: Printed Boxes", path: "/custom-packaging-miami/", description: "Custom packaging in Miami, FL from a local team. Printed boxes for beauty, food, gift and ecommerce brands, made to your size with free design help." });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Custom packaging Miami", "/custom-packaging-miami/"]]} /><div className="phead"><H1>Custom packaging in Miami</H1><p className="lead">{BRAND_NAME} is based in Miami, Florida. We help South Florida brands plan, design and order printed boxes, with a team in your own time zone.</p><div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Book a call" size="lg" href="/book-a-call/" /></div></div>
    <Three items={[{ title: "Heat and humidity", body: <><p>Humid storage can soften board and lift labels. For South Florida, we suggest lamination or corrugated board when stock sits in a warm space.</p></> }, { title: "Selling to Latin America", body: <><p>Many Miami brands export. Plan a panel for Spanish or Portuguese text before the artwork is final, not after.</p></> }, { title: "Events and pop-ups", body: <><p>For trade shows and markets, order displays and bags with your boxes so the full set matches on the day.</p></> }]} /></div>
    <section className="sec"><div className="wrap"><Head title="Useful for Miami brands" /><ProductGrid items={["custom-cosmetic-boxes", "custom-food-boxes", "custom-gift-boxes", "custom-ecommerce-boxes"].map((s) => bySlug(s)!)} /></div></section>
    <section><div className="wrap"><Faqs faqs={[["Can I visit your Miami office?", "Please call or email first. Most orders are handled by phone, email and WhatsApp."], ["Do you only serve Miami?", "No. We supply customers across the United States and in the United Kingdom."], ["What is the minimum order for Miami businesses?", "It depends on the box style, size and print, not on where you are. We confirm the minimum for your box in your quote."]]} /></div></section><Banner /></>);
}
