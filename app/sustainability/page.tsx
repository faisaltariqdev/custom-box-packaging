import Link from "next/link";
import { LinkButton } from "@/components/link-button";
import { Banner, Crumbs, Faqs, H1, Head, Table, Three } from "@/components/ui";
import { materials } from "@/lib/compliance";
import { meta } from "@/lib/site";
import { show } from "@/lib/todo";
export const metadata = meta({ title: "Packaging Sustainability by Material", path: "/sustainability/", description: "How each packaging material is recycled or reused: paperboard, kraft, corrugated, rigid chipboard and foam, with recycled content and certificate status." });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Sustainability", "/sustainability/"]]} /><div className="phead"><H1>Packaging materials and end of life</H1>
    <p className="lead">We describe each material instead of making one claim for all of them. Recycled content and certificates are stated only when a supplier document supports them.</p>
    <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="Compare materials" size="lg" href="/tools/material-selector/" /></div></div>
    <Table caption="Packaging materials, recycled content, certifications and end of life" rows={[["Material", "Recycled content %", "Certifications", "End-of-life"], ...materials.map((m) => [m.name, show(m.recycled, "Not published yet"), show(m.certificates, "None claimed"), m.end])]} />
    <p className="fine">Local rules differ. In the US, check the city or county guide. In the UK, check the council or the label on the pack.</p></div>
    <section className="sec"><div className="wrap"><Head title="Choices that make the biggest difference" /><Three items={[
      { title: "Use less box", body: <p>A closer fit uses less board, needs less filler and takes less space in the truck. Start from the product size, not from an old box.</p> },
      { title: "Keep it one material", body: <p>Plastic lamination, foil, magnets and foam make recycling harder. An uncoated or water-based finish with a card insert is simpler to sort.</p> },
      { title: "Word claims with care", body: <p>Say what is true of the pack, such as its recycled percentage. The FTC Green Guides in the US and the Green Claims Code in the UK both warn against broad claims without proof.</p> },
    ]} /></div></section>
    <section className="sec pale"><div className="wrap"><Faqs title="Sustainability questions" faqs={[
      ["Is kraft board always recycled board?", "No. Kraft describes how the pulp is made and the brown color it leaves. Kraft board can be new fiber, recycled fiber or a mix, so ask for the percentage."],
      ["Can laminated boxes be recycled?", "It depends on the film and the local facility. An uncoated or water-based finish is accepted more widely."],
      ["Can you tell me the recycled content of my box?", "Ask in your quote request. We will confirm the figure for the board you choose, or tell you if the supplier does not state one."],
    ]} /><p className="fine">For certificates and standards, see <Link href="/compliance/" prefetch={false}>compliance and certifications</Link>.</p></div></section>
    <Banner title="Tell us your material goal" text="Send the product size and the claim you want to make on the pack. We will suggest a board and confirm what can be supported." /></>);
}
