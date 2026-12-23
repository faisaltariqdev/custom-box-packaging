import { BRAND_NAME } from "@/lib/brand";
import Pic from "@/components/pic";
import { notFound } from "next/navigation";
import { Banner, Crumbs, Faqs, H1, Head, JsonLd, ProductGrid, Table, ToolCards } from "@/components/ui";
import { guideBySlug, guides } from "@/lib/guides";
import { bySlug } from "@/lib/products";
import { article } from "@/lib/schema";
import { img, meta } from "@/lib/site";
type Props = { params: Promise<{ slug: string }> };
/** The three tools that help most with each guide. */
const TOOLS: Record<string, string[]> = {
  "how-much-do-custom-boxes-cost": ["box-designer", "pallet-calculator", "moq-estimator"], "how-to-measure-a-box": ["box-designer", "dieline-generator", "pallet-calculator"], "mailer-box-vs-shipping-box": ["box-selector", "pallet-calculator", "dieline-generator"], "rigid-box-vs-folding-carton": ["material-selector", "dieline-generator", "box-designer"], "packaging-artwork-checklist": ["artwork-checker", "dieline-generator", "box-designer"],
  "how-to-choose-a-custom-packaging-manufacturer": ["box-selector", "dieline-generator", "moq-estimator"], "what-is-moq-in-custom-packaging": ["moq-estimator", "pallet-calculator", "material-selector"], "custom-box-materials-guide": ["material-selector", "dieline-generator", "pallet-calculator"], "box-finishes-guide": ["artwork-checker", "material-selector", "box-designer"], "us-and-uk-packaging-terms": ["dieline-generator", "pallet-calculator", "box-selector"],
};
export const dynamicParams = false;
export const generateStaticParams = () => guides.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const g = guideBySlug((await params).slug);
  return g ? meta({ title: g.metaTitle, description: g.description, path: `/blog/${g.slug}/`, image: img(g.image), type: "article" }) : {};
}
export default async function Page({ params }: Props) {
  const g = guideBySlug((await params).slug); if (!g) notFound();
  return (<><article className="wrap"><Crumbs items={[["Guides", "/blog/"], [g.title, `/blog/${g.slug}/`]]} />
    <div className="pd"><div className="prose"><H1>{g.title}</H1><p style={{ color: "var(--mute)", margin: 0 }}>By {BRAND_NAME}. Updated <time dateTime={g.date}>{new Date(g.date).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</time></p><p className="answer">{g.answer}</p></div>
      <Pic className="shot" src={img(g.image)} alt={`Sample ${bySlug(g.image)?.name.toLowerCase()} used to illustrate this guide`} width={1000} height={1000} sizes="(max-width:640px) 85vw, (max-width:1000px) 94vw, 600px" preload /></div>
    <div className="prose">{g.blocks.map((b) => <section key={b.h}><h2>{b.h}</h2>{b.p?.map((x) => <p key={x}>{x}</p>)}{b.table && <Table rows={b.table} caption={b.h} />}{b.list && <ul className="list">{b.list.map((x) => <li key={x}>{x}</li>)}</ul>}</section>)}</div></article>
    <section className="sec"><div className="wrap"><Faqs title="Related questions" faqs={g.faqs} /></div></section>
    <section className="sec" style={{ paddingTop: 0 }}><div className="wrap"><Head title="Work it out for your product" href="/tools/" link="See all tools" /><ToolCards only={TOOLS[g.slug]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="Boxes in this guide" /><ProductGrid items={g.related.map((s) => bySlug(s)!)} /></div></section><Banner />
    <JsonLd data={article(g.title, g.description, `/blog/${g.slug}/`, img(g.image), g.date)} /></>);
}
