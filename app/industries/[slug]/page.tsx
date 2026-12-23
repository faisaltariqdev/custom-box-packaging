import Pic from "@/components/pic";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, H2, Head, JsonLd, ProductGrid, Table } from "@/components/ui";
import { industries, industryBySlug } from "@/lib/industries";
import { bySlug } from "@/lib/products";
import { service } from "@/lib/schema";
import { img, meta } from "@/lib/site";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => industries.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const i = industryBySlug((await params).slug);
  return i ? meta({ title: i.title, description: i.description, path: `/industries/${i.slug}/`, image: img(i.image) }) : {};
}
export default async function Page({ params }: Props) {
  const i = industryBySlug((await params).slug); if (!i) notFound();
  const path = `/industries/${i.slug}/`;
  return (<><div className="cathead"><div className="wrap"><Crumbs items={[["Industries", "/industries/"], [i.name, path]]} />
      <div className="in"><div className="phead"><H1>{i.h1}</H1><p className="lead">{i.answer}</p><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /></div>
        <Pic src={img(i.image)} alt={`${bySlug(i.image)!.name} with printed sample branding, 3D product render`} width={1000} height={1000} sizes="(max-width:640px) 92vw, 47vw" preload /></div></div></div>
    <section className="sec"><div className="wrap"><Head title="Which box suits your product?" /><Table rows={i.table} caption={`${i.name}: packaging choices compared`} /></div></section>
    <section className="sec pale"><div className="wrap split"><H2>What to print on the box</H2><div><ul className="list">{i.print.map((x) => <li key={x}>{x}</li>)}</ul><h3 className="d3" style={{ marginTop: 28 }}>{i.tip[0]}</h3><p>{i.tip[1]}</p></div></div></section>
    <section className="sec"><div className="wrap"><Head title="Boxes to start with" /><ProductGrid rail items={i.products.map((s) => bySlug(s)!)} /></div></section>
    <section className="sec last" style={{ paddingTop: 0 }}><div className="wrap"><Faqs faqs={i.faqs} /></div></section>
    <Banner /><JsonLd data={service(i.h1, i.description, path, img(i.image))} /></>);
}
