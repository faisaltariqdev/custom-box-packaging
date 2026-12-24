import Pic from "@/components/pic";
import Link from "next/link";
import type { ReactNode } from "react";
import { LinkButton } from "./link-button";
import { Card } from "@astryxdesign/core/Card";
import { Grid } from "@astryxdesign/core/Grid";
import { Glyph } from "./glyph";
import { hasTemplate } from "@/lib/box-templates";
import { DataTable } from "./data-table";
import type { Faq, Product } from "@/lib/products";
import type { Guide } from "@/lib/guides";
import { toolLinks } from "@/lib/tools";
import { img, site, wa } from "@/lib/site";
import { crumbs, faqPage } from "@/lib/schema";

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
);
export const Logo = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4 58 18 32 32 6 18Z" fill="#f4c95d" /><path d="M6 22 29.5 35v25L6 47Z" fill="#e8512b" /><path d="M58 22 34.5 35v25L58 47Z" fill="#101a2c" stroke="#fff" strokeWidth=".8" /></svg>
);
export const H1 = ({ children }: { children: ReactNode }) => <h1 className="d1">{children}</h1>;
export const H2 = ({ children }: { children: ReactNode }) => <h2 className="d2">{children}</h2>;
export const H3 = ({ children }: { children: ReactNode }) => <h3 className="d3">{children}</h3>;

/** Section title with an optional line of text and an optional link on the right. */
export function Head({ title, text, href, link, eyebrow }: { title: string; text?: string; href?: string; link?: string; eyebrow?: string }) {
  return (
    <div className="head"><div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}<H2>{title}</H2>{text && <p>{text}</p>}</div>{href && link && <LinkButton label={link} href={href} size="lg" />}</div>
  );
}
export function Crumbs({ items }: { items: [string, string][] }) {
  const all: [string, string][] = [["Home", "/"], ...items];
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <ol>{all.map(([n, p], i) => <li key={p}>{i < all.length - 1 ? <Link href={p} prefetch={false}>{n}</Link> : <span aria-current="page">{n}</span>}</li>)}</ol>
      <JsonLd data={crumbs(all)} />
    </nav>
  );
}
export function Faqs({ faqs, title = "Questions buyers ask" }: { faqs: Faq[]; title?: string }) {
  return (
    <div className="split">
      <H2>{title}</H2>
      <div className="faq">
        {faqs.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}<Glyph name="down" /></summary><p>{a}</p></details>)}
      </div>
      <JsonLd data={faqPage(faqs)} />
    </div>
  );
}
/** Address that opens the design in a product picture in the box designer. Labels, cards and other flat items have none. */
export const designUrl = (slug: string) => (hasTemplate(slug) ? `/tools/box-designer/?product=${slug}&design=1` : undefined);
/** Photo card. The heading holds a real text link that covers the whole card, so search engines read the link text. */
export function PhotoCard({ href, src, alt, sizes, title, text, make, level: H = "h3" }: { href: string; src: string; alt: string; sizes: string; title: string; text?: string; /** Opens the design in the picture in the box designer. */ make?: string; level?: "h2" | "h3" }) {
  return (
    <Card padding={0} className="pcard" height="100%">
      <div className="ph"><Pic src={src} alt={alt} width={1000} height={1000} sizes={sizes} /></div>
      <div className="pt"><H className="d3"><Link href={href} prefetch={false}>{title}</Link></H>{text && <p>{text}</p>}{make && <Link className="mk" href={make} prefetch={false} rel="nofollow" aria-label={`Customize the ${title} design`}><Glyph name="pen" />Customize</Link>}</div>
    </Card>
  );
}
/** `rail` turns the grid into a swipeable row on phones. */
export function ProductGrid({ items, rail }: { items: Product[]; rail?: boolean }) {
  return (
    <div className={rail ? "grid rail" : "grid"}>
      {items.map((p) => <PhotoCard key={p.slug} href={`/product/${p.slug}/`} src={img(p.slug)} alt={`${p.name} printed with a sample brand design`} sizes="(max-width:640px) 46vw, (max-width:1000px) 31vw, 296px" title={p.name} text={p.uses.slice(0, 2).join(", ")} make={designUrl(p.slug)} />)}
    </div>
  );
}
export function GuideGrid({ items, rail }: { items: Guide[]; rail?: boolean }) {
  return (
    <Grid columns={{ minWidth: 300, max: 3 }} gap={5} className={rail ? "wide rail" : "wide"}>
      {items.map((g) => <PhotoCard key={g.slug} href={`/blog/${g.slug}/`} src={img(g.image)} alt="" sizes="(max-width:1000px) 92vw, 400px" title={g.title} text={g.description} />)}
    </Grid>
  );
}
export const Table = DataTable;
/** Shown wherever 3D renders appear. */
export const RENDER_NOTE = "3D render for illustration — real production samples available on request.";
export const RenderNote = () => <p className="fine note">{RENDER_NOTE} <Link href="/request-sample/" prefetch={false}>Request a sample</Link></p>;

/** Three short points side by side. */
export function Three({ items }: { items: { title: string; body: ReactNode }[] }) {
  return (
    <Grid columns={{ minWidth: 280, max: 3 }} gap={5}>
      {items.map((x) => <Card key={x.title} variant="muted" padding={8} height="100%"><div className="flow"><h2 className="d3">{x.title}</h2>{x.body}</div></Card>)}
    </Grid>
  );
}
/** `only` shows the tools that suit the page, in that order. */
export const ToolCards = ({ only }: { only?: string[] }) => <Three items={(only ? only.map((id) => toolLinks.find(([h]) => h === `/tools/${id}/`)!) : toolLinks).map(([href, name, text]) => ({ title: name, body: <><p>{text}</p><p><Link href={href} prefetch={false}>Open the {name.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())}</Link></p></> }))} />;
export function Banner({ title = "Tell us what goes in the box", text = "Send your product size and quantity. We will reply with a custom quote, a material suggestion and free design help.", product }: { title?: string; text?: string; product?: string }) {
  return (
    <section className="sec"><div className="wrap"><div className="banner" data-astryx-media="dark">
      <div><H2>{title}</H2><p>{text}</p></div>
      <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href={`/get-quote/${product ? `?product=${product}` : ""}`} /><LinkButton label="Ask on WhatsApp" size="lg" href={wa()} rel="noopener" /></div>
    </div></div></section>
  );
}
export const ContactBlock = () => (
  <address>
    <a href={`tel:${site.tel}`}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a><a href={wa()} rel="noopener">Message us on WhatsApp</a>
    <span>Miami, Florida 33101, United States</span>
  </address>
);
