import { BoxTool } from "@/components/tools";
import { Banner, Crumbs, H1, Head, Table, JsonLd } from "@/components/ui";
import { categories } from "@/lib/categories";
import { products } from "@/lib/products";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Box Selector: Which Box Do You Need?", path: "/tools/box-selector/", description: "Answer three questions about your product, how fragile it is and where you sell it. Get a box category and matching custom box products to compare." });
const pick = (x: { slug: string; name: string }) => ({ slug: x.slug, name: x.name });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Resources", "/blog/"], ["Box selector", "/tools/box-selector/"]]} /><div className="phead"><H1>Which box do you need?</H1><p className="lead">Three questions, no email. You get a category and the products to look at first.</p></div>
    <BoxTool products={products.map(pick)} categories={categories.map(pick)} /></div>
    <section className="sec"><div className="wrap"><Head title="How the suggestion is made" text="Where the box is used decides the board. What goes inside decides the style and the insert." />
      <Table caption="How each answer changes the box" rows={[["Your answer", "What it changes", "Usual starting point"], ["Sold in a store", "Print, shelf size and barcode matter most", "Folding carton in card"], ["Sold online", "The box has to survive alone", "Corrugated mailer or shipping box"], ["Sold both ways", "One box cannot do both jobs well", "Retail box inside a mailer"], ["Fragile", "The product must not touch the walls", "Add a card, corrugated or foam insert"]]} /></div></section><Banner /><JsonLd data={webApp("Box selector", metadata.description!, "/tools/box-selector/", ["Box category suggestion", "Matching products"])} /></>);
}
