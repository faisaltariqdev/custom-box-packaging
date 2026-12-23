import { LeadForm } from "@/components/lead-form";
import { ContactBlock, Crumbs, H1 } from "@/components/ui";
import { categories } from "@/lib/categories";
import { inCategory } from "@/lib/products";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Request a Custom Quote for Boxes", path: "/get-quote/", description: "Request a custom quote for printed boxes in three short steps. Tell us the product, size and quantity. For US and UK businesses of every size." });
const groups = categories.map((c) => ({ name: c.name, items: inCategory(c.slug).map(({ slug, name }) => ({ slug, name })) })).filter((g) => g.items.length);
export default function Page() {
  return (<div className="wrap" style={{ paddingBottom: 100 }}><Crumbs items={[["Request a quote", "/get-quote/"]]} /><div className="split">
    <div className="aside"><H1>Request a custom quote</H1><p className="lead">Three short steps. You only need a product, a quantity and an email address.</p>
      <div><h2>For a more exact price</h2><ul className="list"><li>Measure the product, not an old box.</li><li>Tell us if it is glass, heavy or food.</li><li>Say whether it will be mailed or sold in a store.</li></ul></div>
      <div><h2>Prefer to talk?</h2><ContactBlock /></div></div>
    <LeadForm mode="quote" groups={groups} /></div></div>);
}
