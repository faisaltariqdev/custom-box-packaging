import { BRAND_NAME } from "@/lib/brand";
import Pic from "@/components/pic";
import Link from "next/link";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, designUrl, Faqs, H1, Head, JsonLd, ProductGrid, RenderNote, Table, Three } from "@/components/ui";
import { catBySlug } from "@/lib/categories";
import { industries } from "@/lib/industries";
import { extra, make } from "@/lib/product-extra";
import { Glyph } from "@/components/glyph";
import { guides } from "@/lib/guides";
import { bySlug, inCategory, products } from "@/lib/products";
import { service } from "@/lib/schema";
import { badges } from "@/lib/compliance";
import { facts, specs } from "@/lib/specs";
import { show } from "@/lib/todo";
import { img, meta } from "@/lib/site";
import { files } from "@/lib/video-files";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => products.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const p = bySlug((await params).slug);
  return p ? meta({ title: p.title, description: p.description, path: `/product/${p.slug}/`, image: img(p.slug) }) : {};
}
export default async function Page({ params }: Props) {
  const p = bySlug((await params).slug); if (!p) notFound();
  const c = catBySlug(p.category)!, print = p.category === "labels-and-marketing", path = `/product/${p.slug}/`;
  const same = inCategory(p.category).filter((x) => x !== p);
  const related = [...same, ...["custom-mailer-boxes", "custom-rigid-boxes", "custom-box-inserts", "custom-labels-stickers", "custom-cosmetic-boxes"].map((s) => bySlug(s)!).filter((x) => x !== p && !same.includes(x))].slice(0, 4);
  const e = extra[p.slug], m = make[e.build], used = industries.filter((i) => i.products.includes(p.slug)), low = p.name.toLowerCase();
  const faqs: [string, string][] = [...p.faqs, [`What is the minimum order for ${low}?`, `${m.minimum} Send your size and rough quantity, and we will confirm it in your quote.`]];
  const make1 = designUrl(p.slug), guide = guides.find((g) => g.related.includes(p.slug)) || guides[1];
  return (
    <>
      <div className="wrap">
        <Crumbs items={[["Products", "/all-products/"], [c.name, `/product-category/${c.slug}/`], [p.name, path]]} />
        <div className="pd">
          <div><div className="ph1"><Pic className="shot" src={img(p.slug)} alt={`${p.name} with printed sample branding, 3D product render`} width={1000} height={1000} sizes="(max-width:640px) 92vw, 47vw" preload />{make1 && <Link className="mk on" href={make1} prefetch={false} rel="nofollow"><Glyph name="pen" />Customize this design</Link>}</div><RenderNote /></div>
          <div><p className="eyebrow"><Link href={`/product-category/${c.slug}/`} prefetch={false}>{c.name}</Link></p><H1>{p.name}</H1><p className="lead">{p.answer}</p>
            <p className="also"><b>Also called:</b> {e.also.join(", ")}</p>
            <dl className="spec">
              {([["Made by", `${BRAND_NAME}, in-house`], ["Minimum", "Depends on size, material and print"], ["Size", "Made to your dimensions, in inches or millimeters"], ["Material", <>{p.stock}{badges(p.stock).map((b) => <Link key={b} className="tag" href="/compliance/#materials" prefetch={false}>{b}</Link>)}</>], ["Print", `Full color, ${print ? "one or both sides" : "outside, inside or both"}`], ["Finishes", "Matte or gloss lamination, foil, embossing, spot UV"], ["Price", "Quoted for your order"], ["Delivery", "United States and United Kingdom"]] as [string, ReactNode][]).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}
            </dl>
            <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href={`/get-quote/?product=${p.slug}`} />{make1 && <LinkButton label="Customize this design" size="lg" href={make1} />}</div>
            {make1 && <p className="fine">Opens this box in the 3D designer with this design on it, ready to edit. Change anything and add your logo, or <Link href={`/tools/box-designer/?product=${p.slug}`} prefetch={false} rel="nofollow">start with a blank box</Link>.</p>}
            <p className="fine">Prefer to talk? <Link href="/book-a-call/" prefetch={false}>Book a 15-minute call</Link>. Want to feel the board first? <Link href={`/request-sample/?product=${p.slug}`} prefetch={false}>Request a sample</Link>. Have a designer? <Link href="/tools/dieline-generator/" prefetch={false}>Make a free dieline</Link>.</p>
          </div>
        </div>
      </div>
      <section className="assure" aria-label="What is included"><div className="wrap"><ul>{["Made in-house", "No die or plate charges", "Free design help", "Proof before production"].map((t) => <li key={t}>{t}</li>)}</ul></div></section>
      <section className="sec"><div className="wrap"><Head eyebrow="Buying guide" title={`How to order ${low}`} /><Three items={[
        { title: "Best for", body: <><ul className="list">{p.uses.map((u) => <li key={u}>{u}</li>)}</ul>{used.length > 0 && <p>See {used.map((i, n) => <span key={i.slug}>{n > 0 && ", "}<Link href={`/industries/${i.slug}/`} prefetch={false}>{i.name.toLowerCase()}</Link></span>)}</p>}</> },
        { title: "Versions we make", body: <ul className="list">{e.versions.map((u) => <li key={u}>{u}</li>)}</ul> },
        { title: "How we make it", body: <><p>{m.steps}</p><p><Link href="/manufacturing/" prefetch={false}>See the full process</Link></p></> },
        { title: "Which material to choose", body: <><p>We usually suggest {p.stock.charAt(0).toLowerCase() + p.stock.slice(1)}. Tell us the product weight and how it will be sold, and we will confirm the right thickness.</p><p>See the <Link href="/tools/material-selector/" prefetch={false}>material selector</Link>, <Link href="/compliance/#materials" prefetch={false}>material compliance</Link> and <Link href="/sustainability/" prefetch={false}>end-of-life advice</Link>.</p></> },
        { title: "Get the size right", body: <><p>{p.sizing}</p><p><Link href={`/blog/${guide.slug}/`} prefetch={false}>{guide.title}</Link></p></> },
        { title: "What to send for a quote", body: <><p>{e.brief}</p><p><Link href={`/get-quote/?product=${p.slug}`} prefetch={false}>Open the quote form</Link></p><p><Link href="/how-it-works/#video" prefetch={false}>{files("how-to-order").ready ? "Watch: How ordering works" : "See how ordering works"} →</Link></p></> },
      ]} /></div></section>
      <section className="sec pale"><div className="wrap"><Head eyebrow="Specifications" title="Technical specifications" text="Thickness is worked out from the stock we usually suggest. The figures for your order are confirmed with your quote." />
        <Table pairs caption={`${p.name}: technical specifications`} rows={[["Property", "Value"], ...specs(p).map((r) => [r.label, show(r.value, "Confirmed with your quote")]), ["MOQ", "Depends on product — discuss with our team"], ["Sampling", <Link key="s" href={`/request-sample/?product=${p.slug}`} prefetch={false}>Request a sample</Link>]]} />
      </div></section>
      <section className="sec"><div className="wrap"><Faqs title={`${p.name}: common questions`} faqs={faqs} /></div></section>
      <Banner title={`Get a quote for your ${p.name.replace(/^Custom /, "").toLowerCase()}`} product={p.slug} />
      <section className="sec pale"><div className="wrap"><Head title="Often ordered together" href={`/product-category/${c.slug}/`} link={c.name} /><ProductGrid rail items={related} /></div></section>
      <JsonLd data={service(p.name, p.description, path, img(p.slug), ["US", "GB"], e, { material: p.stock, facts: facts(p) })} />
    </>
  );
}
