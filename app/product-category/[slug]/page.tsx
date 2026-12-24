import Link from "next/link";
import { Glyph } from "@/components/glyph";
import Pic from "@/components/pic";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, designUrl, Faqs, H1, H2, Head, JsonLd, ProductGrid } from "@/components/ui";
import { catBySlug, categories } from "@/lib/categories";
import { inCategory, bySlug } from "@/lib/products";
import { itemList } from "@/lib/schema";
import { img, meta } from "@/lib/site";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => categories.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const c = catBySlug((await params).slug);
  return c ? meta({ title: c.title, description: c.description, path: `/product-category/${c.slug}/`, image: img(c.image) }) : {};
}
const EXTRA: Record<string, string[]> = { "ecommerce-packaging": ["custom-mailer-boxes", "custom-shipping-boxes", "custom-box-inserts"], "custom-cannabis-boxes": ["custom-display-boxes", "custom-labels-stickers", "custom-box-inserts"] };
export default async function Page({ params }: Props) {
  const c = catBySlug((await params).slug); if (!c) notFound();
  const make = designUrl(c.image), items = [...inCategory(c.slug), ...(EXTRA[c.slug] || []).map((s) => bySlug(s)!)];
  return (
    <>
      <div className="cathead"><div className="wrap"><Crumbs items={[["Products", "/all-products/"], [c.name, `/product-category/${c.slug}/`]]} />
        <div className="in"><div className="phead"><H1>{c.name}</H1><p className="lead">{c.intro[0]}</p><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /></div>
          <div className="ph1"><Pic src={img(c.image)} alt={`${bySlug(c.image)?.name ?? c.name} with printed sample branding, 3D product render`} width={1000} height={1000} sizes="(max-width:1000px) 94vw, 590px" preload fetchPriority="high" />{make && <Link className="mk on" href={make} prefetch={false} rel="nofollow"><Glyph name="pen" />Customize this design</Link>}</div></div></div></div>
      <section className="sec"><div className="wrap"><Head title="Choose a product" /><ProductGrid items={items} /></div></section>
      <section className="sec pale"><div className="wrap split"><H2>How to choose</H2><div><p className="lead">{c.intro[1]}</p><ul className="list">{c.choose.map((x) => <li key={x}>{x}</li>)}</ul></div></div></section>
      <section className="sec last"><div className="wrap"><Faqs faqs={c.faqs} /></div></section>
      <Banner />
      <JsonLd data={itemList(items.map((p) => [p.name, `/product/${p.slug}/`]))} />
    </>
  );
}
