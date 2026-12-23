import { MaterialTool } from "@/components/tools";
import { Banner, Crumbs, Faqs, H1, Head, Table, JsonLd } from "@/components/ui";
import { bySlug } from "@/lib/products";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
import { kinds } from "@/lib/tools";
export const metadata = meta({ title: "Packaging Material Selector", path: "/tools/material-selector/", description: "Choose a box type and see the board, flute and print method that usually suit it, with a link to the matching product and a sample request." });
const items = kinds.map((k) => { const p = bySlug(k.product)!; return { ...k, name: p.name, stock: p.stock }; });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Resources", "/blog/"], ["Material selector", "/tools/material-selector/"]]} /><div className="phead"><H1>Packaging material selector</H1><p className="lead">Pick a box type to see a sensible starting material. Product weight and how the box travels can change the answer.</p></div>
    <MaterialTool items={items} /></div>
    <section className="sec"><div className="wrap"><Head title="All box types compared" /><Table caption="Material, flute and print method by box type" rows={[["Box type", "Material", "Flute", "Print method"], ...items.map((i) => [i.label, i.stock, i.flute, i.print])]} /></div></section>
    <section className="sec pale"><div className="wrap"><Faqs title="Choosing a material" faqs={[["What does pt mean?", "Points measure card thickness. One point is one thousandth of an inch, so 18 pt card is 0.018 in or 0.46 mm thick."], ["When do I need corrugated board?", "Use it when the box travels without an outer carton, carries weight or is stacked. For store shelves, flat card usually prints better and takes less space."], ["Can I change the material after I see a sample?", "Yes. Tell us what you want to change before you approve production, and we will update the quote."]]} /></div></section><Banner /><JsonLd data={webApp("Material selector", metadata.description!, "/tools/material-selector/", ["Board suggestion by box type", "Flute", "Print method"])} /></>);
}
