import Link from "next/link";
import { LinkButton } from "./link-button";
import { LazyBuilder } from "./lazy-builder";
import { VideoCards } from "./video-block";
import { Journey } from "./hero-visuals";
import "./hero.css";
import { Process } from "./process";
import { Banner, Faqs, GuideGrid, H1, Head, PhotoCard, ProductGrid, RenderNote, Table, Three } from "./ui";
import { Promises } from "./promises";
import { toolLinks } from "@/lib/tools";
import { categories } from "@/lib/categories";
import { guides } from "@/lib/guides";
import { bySlug, inCategory, type Faq } from "@/lib/products";
import { img } from "@/lib/site";

export type HomeCopy = { h1: string; lead: string; ticks: string[]; popular: string[]; compare: string[][]; faqs: Faq[]; steps: [string, string][]; uk?: boolean; extra?: React.ReactNode };
export const steps: [string, string][] = [["Send the basics", "Tell us the product, size and quantity. If you do not know the box size, send the product size."], ["Get your custom quote", "We reply with a quote, a material suggestion and the minimum for your box. Ask for two quantities to compare."], ["Approve the design", "We prepare the dieline and help with artwork. Nothing is printed until you approve the proof."], ["We make and ship", "We make your boxes in-house, check them and send them to your door, normally flat to save space."]];

export function Home({ h1, lead, ticks, popular, compare, faqs, steps, uk, extra }: HomeCopy) {
  return (
    <>
      <section className="hx"><div className="wrap"><div className="hxgrid"><div>
        <p className="eyebrow">{uk ? "In-house manufacturer · Delivery across the UK" : "In-house manufacturer · Sales office in Miami, FL"}</p>
        <H1>{h1}</H1><p className="lead">{lead}</p>
        <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Design your box" size="lg" href="#build" /></div>
        <ul className="ticks">{ticks.map((t) => <li key={t}>{t}</li>)}</ul>
        </div><Journey uk={uk} /></div>
      </div></section>
      <section className="assure" aria-label="What is included"><div className="wrap"><ul>{["Made in-house", "No die or plate charges", "Free design help", "Proof before production"].map((t) => <li key={t}>{t}</li>)}</ul></div></section>
      <section className="sec" style={{ paddingBottom: 0 }}><div className="wrap"><Head eyebrow="How it works" title="How ordering, meetings and fixes work" text="Three short explainers for first-time buyers." /><VideoCards /></div></section>
      <section className="sec"><div className="wrap">
        <Head eyebrow="Products" title={uk ? "Packaging for what you sell" : "Custom boxes for what you sell"} href="/all-products/" link="See all 45 products" />
        <div className="tiles">{categories.map((c) => <PhotoCard key={c.slug} href={`/product-category/${c.slug}/`} src={img(c.image)} alt="" sizes="(max-width:640px) 48vw, (max-width:1000px) 48vw, 400px" title={c.short} text={inCategory(c.slug).slice(0, 3).map((p) => p.name.replace(/^Custom /, "").replace(/ Boxes$/, "")).join(", ")} />)}</div>
      </div></section>
      <section className="sec pale" id="build"><div className="wrap">
        <Head eyebrow="Box designer" title="Put your logo on a box and see it in 3D" text="Choose a box, add your logo, text or social icons to any side, and send the design to us or a friend on WhatsApp." href="/tools/box-designer/" link="Open the full designer" />
        <LazyBuilder uk={uk} />
      </div></section>
      <section className="sec"><div className="wrap"><Head eyebrow="Most requested" title={uk ? "Most requested by UK brands" : "Popular custom boxes with logo"} /><ProductGrid rail items={popular.map((s) => bySlug(s)!)} /></div></section>
      <section className="sec" style={{ paddingTop: 0 }}><div className="wrap"><Head eyebrow="Our factory" title="Made in-house, stage by stage" text="One team handles the dieline, print, finish, cutting, gluing and checks." href="/manufacturing/" link="See how we make boxes" /><Process /><RenderNote /></div></section>
      {extra}
      <section className="sec pale"><div className="wrap"><Head eyebrow="Compare" title="Which box do you need?" text="Start with how your customer receives the product. That narrows the choice quickly." /><Table rows={compare} caption="Box types compared" /></div></section>
      <section className="sec dark"><div className="wrap"><Head eyebrow="Ordering" title="How ordering works" text="Four steps from first message to delivery. Nothing is printed until you approve the proof." href="/get-quote/" link="Start with a quote" />
        <ol className="steps">{steps.map(([t, d]) => <li key={t}><h3 className="d3">{t}</h3><p>{d}</p></li>)}</ol>
      </div></section>
      <section className="sec"><div className="wrap"><Head eyebrow="Before you order" title="Check before you order" /><Three items={[
        { title: "Hold a sample first", body: <><p>Ask for a sample to check the board, print and fit before you commit to a full run.</p><p><Link href="/request-sample/" prefetch={false}>Request a sample</Link></p></> },
        { title: "Work it out yourself", body: <ul className="list">{toolLinks.map(([href, name]) => <li key={href}><Link href={href} prefetch={false}>{name}</Link></li>)}</ul> },
        { title: "Ask for the documents", body: <><p>See which packaging standards apply to you and whether a document is published for each.</p><p><Link href="/compliance/" prefetch={false}>Compliance</Link>, <Link href="/sustainability/" prefetch={false}>sustainability</Link> and <Link href="/case-studies/" prefetch={false}>case studies</Link></p></> },
      ]} /></div></section>
      <Promises />
      <section className="sec pale"><div className="wrap"><Head eyebrow="Guides" title="Plan your packaging" href="/blog/" link="All guides" /><GuideGrid rail items={guides.slice(0, 3)} /></div></section>
      <section className="sec last"><div className="wrap"><Faqs faqs={faqs} /></div></section>
      <Banner />
    </>
  );
}
