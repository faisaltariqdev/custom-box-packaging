import { BRAND_NAME } from "@/lib/brand";
import Link from "next/link";
import Pic from "@/components/pic";
import { StagePic, stages } from "@/components/process";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head, JsonLd, ProductGrid, RenderNote, Table } from "@/components/ui";
import { slots } from "@/lib/factory";
import { bySlug } from "@/lib/products";
import { SHOW_TODO } from "@/lib/todo";
import { service } from "@/lib/schema";
import { meta } from "@/lib/site";
const lead = stages.find((s) => s.id === "fold")!;
const path = "/manufacturing/", description = `How ${BRAND_NAME} makes custom packaging in-house: dieline, board, printing, finishing, die cutting, gluing, quality checks and US and UK delivery.`;
export const metadata = meta({ title: "Custom Packaging Manufacturing Process", path, description, image: lead.pic });
export default function Page() {
  return (<><div className="cathead"><div className="wrap"><Crumbs items={[["Manufacturing", path]]} />
    <div className="in"><div className="phead"><H1>How we manufacture custom packaging</H1><p className="lead">{BRAND_NAME} makes custom boxes in-house. Each order moves through eight stages: dieline, board, printing, finishing, cutting, gluing, checks and packing.</p><div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Book a 15-minute call" size="lg" href="/book-a-call/" /></div></div>
      <Pic src={lead.pic} alt={lead.alt} width={1200} height={900} sizes="(max-width:640px) 92vw, 47vw" preload /></div></div></div>
    <div className="wrap sec">    <Head title="From flat drawing to finished box" text="Eight stages, in the order your boxes go through them." />
    <ol className="made">{stages.map((s) => <li key={s.id} id={s.id}><StagePic id={s.id} sizes="(max-width:1000px) 92vw, 600px" /><div><h3 className="d3">{s.name}</h3><p>{s.body}</p><p className="you"><b>Your part:</b> {s.you}</p></div></li>)}</ol>
    <p className="fine" style={{ marginTop: 18 }}>These pictures are 3D illustrations of each stage with sample designs. They are not photographs of our factory.</p><RenderNote /></div>
    <section className="sec" style={{ paddingTop: 0 }}><div className="wrap"><div className="bcard"><h3>Quality and issue resolution</h3><p>Every order is checked against your approved proof before it ships. If something is still not right, the fix is agreed with you in writing.</p><LinkButton label="How we check and fix" size="lg" href="/quality-control/" /></div></div></section>
    <section className="sec pale" id="inside-the-factory"><div className="wrap"><Head title="Inside the factory" text={slots.every((s) => s.src) ? "Photographs from our own production floor." : "Real production photography coming soon — contact us for a live video walkthrough."} {...(slots.every((s) => s.src) ? {} : { href: "/contact/", link: "Contact us" })} />
      {/* Real photos only: fill the slots in lib/factory.ts. [TODO: upload real factory photo] for every slot without a src. */}
      <ul className="slots">{slots.map((s) => <li key={s.id}><figure>{s.src ? <Pic src={s.src} alt={s.alt} width={s.width} height={s.height} sizes="(max-width:1000px) 46vw, 296px" /> : <div className="hole">{SHOW_TODO ? "[TODO: upload real factory photo]" : "Photo to follow"}</div>}<figcaption>{s.caption}</figcaption></figure></li>)}</ul></div></section>
    <section className="sec"><div className="wrap"><Head title="Which construction suits your product?" text="The construction decides the board, the way the box is glued and how it travels." />
      <Table caption="Box constructions compared" rows={[["Construction", "Made from", "Travels", "Good for"], ["Folding carton", "Paperboard, about 12 to 24 pt", "Flat", "Cosmetics, food, supplements and shelf products"], ["Corrugated box", "Fluted board with paper liners", "Flat", "Mailers, shipping boxes and heavier goods"], ["Rigid box", "Thick chipboard wrapped in paper", "Usually assembled", "Gifts, jewelry, perfume and premium sets"], ["Insert", "Card, corrugated board or foam", "Flat or fitted", "Glass, sets and fragile parts"]]} />
      <p className="fine" style={{ marginTop: 18 }}>For board thickness and flute sizes, read the <Link href="/blog/custom-box-materials-guide/" prefetch={false}>custom box materials guide</Link>. For lamination, foil and embossing, read the <Link href="/blog/box-finishes-guide/" prefetch={false}>box finishes guide</Link>. For standards and documents, see <Link href="/compliance/" prefetch={false}>compliance</Link>.</p></div></section>
    <section className="sec pale"><div className="wrap"><Head title="Boxes we manufacture most" href="/all-products/" link="See all 45 products" /><ProductGrid rail items={["custom-mailer-boxes", "custom-shipping-boxes", "custom-rigid-boxes", "folding-carton-boxes"].map((s) => bySlug(s)!)} /></div></section>
    <section className="sec last"><div className="wrap"><Faqs title="Manufacturing questions" faqs={[["Do you manufacture boxes in-house?", `Yes. ${BRAND_NAME} makes custom boxes in-house and sells directly to businesses in the United States and United Kingdom.`], ["What decides the minimum order quantity?", "The product, size, material, print and finish. A simple carton and a hand-finished rigid box need different setups, so we confirm the minimum in your quote."], ["Can I see a sample before production?", "Ask for sample options in your quote request. We will tell you what is available for your box style."], ["How long does production take?", "It depends on the quantity, construction and finish. Your quote gives a timeline, so tell us your deadline at the start."], ["Can you repeat an order later?", "Yes. Quote your earlier order when you ask, and tell us if the size, artwork or quantity has changed."]]} /></div></section>
    <Banner title="Start with your product size" /><JsonLd data={service("Custom packaging manufacturing", description, path, lead.pic)} /></>);
}
