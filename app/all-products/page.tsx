import { Banner, Crumbs, H1, Head, ProductGrid } from "@/components/ui";
import { Finder } from "@/components/finder";
import { extra } from "@/lib/product-extra";
import { industries } from "@/lib/industries";
import { categories } from "@/lib/categories";
import { inCategory, products } from "@/lib/products";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Boxes: All 45 Box & Packaging Products", path: "/all-products/", description: "Browse 45 custom boxes and print products: mailer, rigid, candle, cosmetic, food, retail and display packaging. All made to order for US and UK businesses." });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Products", "/all-products/"]]} /><div className="phead" style={{ paddingBottom: 20 }}><H1>All custom boxes and packaging</H1><p className="lead">Every product is made to your size and printed with your design. Pick the closest match, and we will adjust it.</p><Finder items={products.map((p) => [p.slug, p.name, [...extra[p.slug].also, ...p.uses, ...industries.filter((i) => i.products.includes(p.slug)).flatMap((i) => [i.name, i.title, ...i.table.slice(1).filter((r) => i.products.length && r[1].toLowerCase().includes(p.name.toLowerCase().replace(/^custom | box(es)?$/g, ""))).map((r) => r[0])])].join(", ")])} /></div></div>
    <nav className="catnav" aria-label="Jump to category"><div className="wrap">{categories.map((c) => <a key={c.slug} href={`#${c.slug}`}>{c.short}</a>)}</div></nav>
    {categories.map((c) => <section key={c.slug} id={c.slug} className="catsec"><div className="wrap"><Head title={c.name} /><ProductGrid items={inCategory(c.slug)} /></div></section>)}<Banner /></>);
}
