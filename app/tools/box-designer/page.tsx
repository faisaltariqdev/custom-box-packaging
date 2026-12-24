import Link from "next/link";
import { LazyBuilder } from "@/components/lazy-builder";
import { Banner, Crumbs, Faqs, H1, Head, Table, Three, JsonLd } from "@/components/ui";
import { DIM_DIVISOR, PADS, ROYAL_MAIL, STYLES } from "@/lib/box-design";
import { MODELS } from "@/lib/box-products";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Custom Box Designer: Add Your Logo in 3D, Free", path: "/tools/box-designer/", image: "/images/tools/box-designer.jpg", description: "Design a custom box online for free. Put your logo, text, social icons and QR code on any side, choose colors, foil and finish, then share it on WhatsApp." });
const small = ROYAL_MAIL.small.cm.join(" × "), medium = ROYAL_MAIL.medium.cm.join(" × ");
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Resources", "/blog/"], ["Box designer", "/tools/box-designer/"]]} /><div className="phead"><p className="eyebrow">Free, no sign-up</p><H1>Custom box designer</H1><p className="lead">Choose a box, put your logo, text, social icons or QR code on any side, and see it in 3D. Then send the design to us or to a friend on WhatsApp.</p></div>
    <LazyBuilder now /></div>
    <section className="sec"><div className="wrap"><Head title="How to design a box with your logo" text="It takes a few minutes, on a phone or a computer. Nothing is printed or ordered until you approve a proof." /><Three items={[
      { title: "1. Choose the box", body: <p>Pick one of {MODELS.length} boxes and bags, such as a mailer, candle, gift or bakery box. Enter your product size and the designer works out the box around it.</p> },
      { title: "2. Set the look", body: <p>Choose the box color, a matte, gloss or soft-touch finish, a texture and a pattern. Color the inside and add a message under the lid.</p> },
      { title: "3. Add your logo and text", body: <p>Upload a logo and drag it into place on the front, back, left, right or top. Add text, social media icons and a QR code, in printed color, foil, embossing or spot UV.</p> },
      { title: "4. Read the design check", body: <p>The designer warns you about a blurry logo, tiny letters, colors that are hard to read and a QR code that is too small to scan.</p> },
      { title: "5. Send or share it", body: <p>Send the full order to us on WhatsApp, or share a picture and a link with your team. Anyone with the link can open the design and change their own copy.</p> },
      { title: "6. Approve the proof", body: <p>We check your files and send a digital proof. See <Link href="/how-it-works/" prefetch={false}>how ordering works</Link>.</p> }]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="Which logo file should you use?" text="Use what you have for the preview. For printing, send the best file you own." />
      <Table caption="Logo files for box printing" rows={[["File", "In the designer", "For printing"], ["SVG", "Yes", "Very good. It stays sharp at any size."], ["PNG", "Yes", "Good if it is large: about 300 pixels for each inch on the box."], ["JPG or WebP", "Yes. A plain white background is removed for you.", "Usable if it is large. A drawing file is better."], ["AI, EPS or PDF", "Send it with your order", "Best. Printers work from these files."], ["HEIC (iPhone photo)", "Save it as JPG first", "Not suitable for a logo."]]} />
      <p className="fine">Not sure about your file? The <Link href="/tools/artwork-checker/" prefetch={false}>artwork checker</Link> reads it and tells you what to fix.</p></div></section>
    <section className="sec"><div className="wrap"><Head title="What the designer checks" text="Each check uses the size you enter. The results are estimates to plan with, and your quote confirms the final figures." />
      <Table caption="Checks made by the box designer" rows={[["Check", "How it is worked out", "Keep in mind"],
        ["Inside size", `Your product size plus an allowance: ${PADS.map((p) => `${p.label.toLowerCase()} ${p.add} in`).join(", ")}, in each direction.`, "Allowances are starting points. Confirm the fit with a sample."],
        ["Outside size", `Inside size plus two board thicknesses. ${STYLES.map((s) => `${s.label}: ${s.board.replace(/^.*?(about [\d.]+ mm)$/, "$1")}`).join(". ")}.`, "Folds and double walls add a little more on some styles."],
        ["Space used", "The volume of your product divided by the inside volume of the box.", "Fragile goods need empty space for padding."],
        ["Dimensional weight (US)", `Outside length × width × height in inches ÷ ${DIM_DIVISOR}, rounded up to the next pound.`, "This is the UPS and FedEx daily-rate divisor. Other services and contracts differ."],
        ["Royal Mail size (UK)", `Small Parcel: up to ${small} cm and 2 kg. Medium Parcel: up to ${medium} cm and 20 kg.`, "Check Royal Mail's current size guide before you fix the size."],
        ["Logo sharpness", "Pixels in your picture divided by its printed width.", "A drawing file such as SVG or AI has no such limit."],
        ["Text and QR size", "The height of the letters in points and the width of the code, at the real size of the box.", "Test the printed code on the proof with two phones."]]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="How to measure your product" /><Three items={[
      { title: "Measure the widest points", body: <p>Include caps, handles, pumps and anything that sticks out. Length is the longest side of the opening, width is the shorter side and height runs from base to top.</p> },
      { title: "Measure it as it ships", body: <p>If the product travels in a pouch, sleeve or tissue, measure it wrapped. For a set, arrange the items as they will sit and measure the whole group.</p> },
      { title: "Weigh it packed", body: <p>Carriers bill the packed box, so add the box, padding and any leaflet. Then compare that weight with the dimensional weight in the designer.</p> }]} />
      <p className="fine">Not sure which style suits you? Use the <Link href="/tools/box-selector/" prefetch={false}>box selector</Link> or read the <Link href="/blog/how-to-measure-a-box/" prefetch={false}>guide to measuring a box</Link>.</p></div></section>
    <section className="sec"><div className="wrap"><Faqs title="Box designer questions" faqs={[
      ["Is the outside size exact?", "No. It is the inside size plus two board thicknesses, which is close enough to plan shipping. The exact outside size comes from the dieline we prepare for your order."],
      ["What is dimensional weight?", `Carriers can bill a parcel by the space it takes up instead of its weight. UPS and FedEx daily rates divide the outside volume in cubic inches by ${DIM_DIVISOR}. If that figure is higher than the packed weight, it becomes the billable weight.`],
      ["Can I put my logo on every side of the box?", "Yes. Choose the front, back, left, right or top, add your logo, and drag it into place. Use “Put a copy on” to repeat it on another side."],
      ["Can I add Instagram, TikTok and other social media icons?", "Yes. There are icons for Instagram, Facebook, TikTok, X, YouTube, WhatsApp, Pinterest and LinkedIn, and you can write your account name beside them. A QR code can open your shop or profile. The icons belong to their owners, so follow their brand rules."],
      ["Can I send my design on WhatsApp?", "Yes. In the Send step, one button opens WhatsApp with your order written out for us, and another sends the design to a friend. A website cannot attach files to WhatsApp by itself, so add your logo file and the order sheet in the chat."],
      ["Is my logo uploaded to your website?", "No. Your logo stays on your own device while you design. We only receive it when you send it to us. A copied link shows where the logo goes, but not the logo."],
      ["Will the printed box look exactly like the screen?", "No screen can match print exactly. Foil, embossing and textures are shown as an idea of the effect. We confirm what suits your board, match your brand color on the proof, and you can ask for a sample."],
      ["Can I change the design shown in a product picture?", "Yes. Open a product page and click Customize this design. The designer opens the same kind of box with that design on it. Change the size, colors and words, add your logo, and send it to us. The brand names in our pictures are made up, so replace them with your own."],
      ["Can I enter my own box size?", "Yes. Type the length, width and depth in inches, centimeters or millimeters, and the box is drawn at that size. The Dieline view shows the size of each side. If your box is too large for the designer, send us the size with the quote form."],
      ["Can a box have more than one color?", "Yes. The Look step has two-tone, band, wave, diagonal and other multi-color designs. Pick each color and set how much of the box it covers. You can also add a pattern and your own artwork on top."],
      ["Does the designer give a price?", "No. Every box is made to order, so we confirm the price and the minimum order in your quote. The designer sends your size and choices to the quote form for you."]]} /></div></section><Banner /><JsonLd data={webApp("Custom box designer", metadata.description!, "/tools/box-designer/", ["3D box preview", "Logo on any side of the box", "Text, social media icons and QR codes", "Foil, embossing and spot UV preview", "Print quality check", "Share by link or WhatsApp", "Inside and outside size", "Dimensional weight", "Royal Mail parcel size"], "/images/tools/box-designer.jpg")} /></>);
}
