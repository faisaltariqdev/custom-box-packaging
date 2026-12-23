import { BRAND_NAME } from "@/lib/brand";
import { Banner, Crumbs, H1, Head, JsonLd, PhotoCard } from "@/components/ui";
import { catBySlug } from "@/lib/categories";
import { covered, industries } from "@/lib/industries";
import { itemList } from "@/lib/schema";
import { img, meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Packaging by Industry", path: "/industries/", description: "Custom packaging by industry: beauty, food, ecommerce, supplements, electronics, clothing, subscription, pet and home goods. See which box suits yours." });
export default function Page() {
  const all = [...covered.map(([n, c, t]) => ({ n, t, href: `/product-category/${c}/`, image: catBySlug(c)!.image })), ...industries.map((i) => ({ n: i.name, t: i.description.split(/(?<=\.) /)[0], href: `/industries/${i.slug}/`, image: i.image }))];
  return (<><div className="wrap"><Crumbs items={[["Industries", "/industries/"]]} /><div className="phead"><H1>Custom packaging by industry</H1><p className="lead">{BRAND_NAME} manufactures packaging for businesses in every industry. Start with yours to see the box styles that suit it and the details to print.</p></div>
    <h2 className="hp">Industries</h2><div className="tiles">{all.map((x) => <PhotoCard key={x.href} href={x.href} src={img(x.image)} alt="" sizes="(max-width:640px) 48vw, (max-width:1000px) 48vw, 400px" title={x.n} text={x.t} />)}</div></div>
    <section className="sec last"><div className="wrap split"><Head title="Is your industry missing?" /><div><p className="lead">We make boxes to your product, not to a list. Send the size, weight and how you sell it, and we will suggest a style. Toys, stationery, automotive parts, medical supplies and craft products all start the same way.</p></div></div></section>
    <Banner /><JsonLd data={itemList(all.map((x) => [x.n, x.href]))} /></>);
}
