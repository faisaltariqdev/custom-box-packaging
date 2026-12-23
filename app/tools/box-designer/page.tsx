import Link from "next/link";
import { LazyBuilder } from "@/components/lazy-builder";
import { Banner, Crumbs, Faqs, H1, Head, Table, Three, JsonLd } from "@/components/ui";
import { DIM_DIVISOR, PADS, ROYAL_MAIL, STYLES } from "@/lib/box-design";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Box Designer: Size, Fit and Shipping Check", path: "/tools/box-designer/", description: "Enter your product size and see the box in 3D. The designer works out inside and outside size, empty space, dimensional weight and Royal Mail parcel size." });
const small = ROYAL_MAIL.small.cm.join(" × "), medium = ROYAL_MAIL.medium.cm.join(" × ");
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Resources", "/blog/"], ["Box designer", "/tools/box-designer/"]]} /><div className="phead"><p className="eyebrow">Free tool, no email needed</p><H1>Custom box designer</H1><p className="lead">Enter your product size. The designer works out the box, shows the fit in 3D and checks the outside size against carrier rules before you ask for a quote.</p></div>
    <LazyBuilder now /></div>
    <section className="sec"><div className="wrap"><Head title="What the designer checks" text="Each check uses the size you enter. The results are estimates to plan with, and your quote confirms the final figures." />
      <Table caption="Checks made by the box designer" rows={[["Check", "How it is worked out", "Keep in mind"],
        ["Inside size", `Your product size plus an allowance: ${PADS.map((p) => `${p.label.toLowerCase()} ${p.add} in`).join(", ")}, in each direction.`, "Allowances are starting points. Confirm the fit with a sample."],
        ["Outside size", `Inside size plus two board thicknesses. ${STYLES.map((s) => `${s.label}: ${s.board.replace(/^.*?(about [\d.]+ mm)$/, "$1")}`).join(". ")}.`, "Folds and double walls add a little more on some styles."],
        ["Space used", "The volume of your product divided by the inside volume of the box.", "Fragile goods need empty space for padding."],
        ["Dimensional weight (US)", `Outside length × width × height in inches ÷ ${DIM_DIVISOR}, rounded up to the next pound.`, "This is the UPS and FedEx daily-rate divisor. Other services and contracts differ."],
        ["Royal Mail size (UK)", `Small Parcel: up to ${small} cm and 2 kg. Medium Parcel: up to ${medium} cm and 20 kg.`, "Check Royal Mail's current size guide before you fix the size."],
        ["Text on the front", "The height of your text if it runs on one line across the front panel.", "Your artwork can split text over two lines."]]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="How to measure your product" /><Three items={[
      { title: "Measure the widest points", body: <p>Include caps, handles, pumps and anything that sticks out. Length is the longest side of the opening, width is the shorter side and height runs from base to top.</p> },
      { title: "Measure it as it ships", body: <p>If the product travels in a pouch, sleeve or tissue, measure it wrapped. For a set, arrange the items as they will sit and measure the whole group.</p> },
      { title: "Weigh it packed", body: <p>Carriers bill the packed box, so add the box, padding and any leaflet. Then compare that weight with the dimensional weight in the designer.</p> }]} />
      <p className="fine">Not sure which style suits you? Use the <Link href="/tools/box-selector/" prefetch={false}>box selector</Link> or read the <Link href="/blog/how-to-measure-a-box/" prefetch={false}>guide to measuring a box</Link>.</p></div></section>
    <section className="sec"><div className="wrap"><Faqs title="Box designer questions" faqs={[
      ["Is the outside size exact?", "No. It is the inside size plus two board thicknesses, which is close enough to plan shipping. The exact outside size comes from the dieline we prepare for your order."],
      ["What is dimensional weight?", `Carriers can bill a parcel by the space it takes up instead of its weight. UPS and FedEx daily rates divide the outside volume in cubic inches by ${DIM_DIVISOR}. If that figure is higher than the packed weight, it becomes the billable weight.`],
      ["Can I send my design to a colleague?", "Yes. Use Copy link in the designer. The link opens the same size, style, color and text, and nothing is stored on our side."],
      ["Does the designer give a price?", "No. Every box is made to order, so we confirm the price and the minimum order in your quote. The designer sends your size and choices to the quote form for you."]]} /></div></section><Banner /><JsonLd data={webApp("Custom box designer", metadata.description!, "/tools/box-designer/", ["3D box preview", "Inside and outside size", "Dimensional weight", "Royal Mail parcel size"])} /></>);
}
