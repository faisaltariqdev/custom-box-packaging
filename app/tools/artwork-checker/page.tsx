import Link from "next/link";
import { ArtworkTool } from "@/components/artwork-tool";
import { Banner, Crumbs, Faqs, H1, Head, JsonLd, Table, Three, ToolCards } from "@/components/ui";
import { webApp } from "@/lib/schema";
import { meta } from "@/lib/site";
const path = "/tools/artwork-checker/", image = "/images/tools/artwork-checker.jpg", description = "Free artwork checker for boxes and labels. Check a PDF, SVG, PNG or JPG for resolution, bleed, color mode, fonts and text size. Files stay on your device.";
export const metadata = meta({ title: "Free Packaging Artwork Checker: DPI and Bleed", path, image, description });
const px = (inches: number, dpi: number) => Math.ceil((inches + 0.25) * dpi);
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["Free packaging tools", "/tools/"], ["Artwork checker", path]]} /><div className="phead"><p className="eyebrow">Free tool, nothing is uploaded</p><H1>Packaging artwork checker</H1><p className="lead">Choose your print file and enter the printed size. The checker lists what to fix before you send it: low resolution, missing bleed, RGB color, fonts that are not embedded and very small text.</p></div>
    <ArtworkTool /></div>
    <section className="sec"><div className="wrap prose"><h2 className="d2">What makes packaging artwork print-ready?</h2><p className="answer">Print-ready packaging artwork is supplied at full size on the correct dieline, with 3 mm (1/8 in) of bleed, pictures at 300 dpi, CMYK or named spot colors, and text that is outlined or embedded. Logos and text stay 3 mm inside every cut and fold.</p></div></section>
    <section className="sec pale"><div className="wrap"><Head title="What the checker looks at" text="PDF and AI files can be checked for more than pictures can." /><Table caption="Artwork checks by file type" rows={[["Check", "PDF and AI", "SVG", "PNG and JPG", "What we look for"],
      ["Resolution", "Each picture on page 1, at its placed size", "Counts pictures only", "Yes", "300 dpi. Under 200 is marked to fix"],
      ["Size", "Page and trim size", "Page size", "Shape and pixels", "The size you entered"],
      ["Bleed", "Room around the trim size", "Not checked", "Yes", "3 mm or 1/8 in on every side"],
      ["Color mode", "CMYK, RGB and spot colors", "Always RGB", "RGB, CMYK or grayscale", "CMYK or named spot colors"],
      ["Fonts", "Embedded or not", "Live text", "Not needed", "Outlined or embedded"],
      ["Small text", "Page 1", "Not checked", "Not checked", "6 pt or larger"],
      ["Transparency", "Not checked", "Not checked", "Yes", "Areas where the board shows through"]]} /></div></section>
    <section className="sec"><div className="wrap"><Head title="How many pixels do you need?" text="Pixels = printed size in inches, with bleed, × dpi. The table adds 1/8 in of bleed on every side." /><Table caption="Pixel size needed for common print sizes" rows={[["Printed size", "At 300 dpi", "At 200 dpi (lowest we suggest)"], ...[[2, 3], [4, 6], [5, 7], [8, 10], [12, 18], [24, 36]].map(([w, h]) => [`${w} × ${h} in (${Math.round(w * 25.4)} × ${Math.round(h * 25.4)} mm)`, `${px(w, 300)} × ${px(h, 300)} px`, `${px(w, 200)} × ${px(h, 200)} px`])]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="How to fix the most common problems" /><Three items={[
      { title: "Low resolution", body: <p>Go back to the original photo or ask the designer for it. Enlarging a small file adds pixels but no detail. Logos should come as AI, SVG or PDF, which stay sharp at any size.</p> },
      { title: "No bleed", body: <p>Extend the background past the cut line by 3 mm. Do not stretch the whole design, because that moves the text. In Illustrator, set the bleed in Document Setup and tick it when you export the PDF.</p> },
      { title: "RGB color", body: <p>Change the document to CMYK before you export, then look at bright blues, greens and oranges, which shift the most. For a brand color, give a Pantone reference.</p> }]} />
      <p className="fine">See the full <Link href="/blog/packaging-artwork-checklist/" prefetch={false}>packaging artwork checklist</Link>, including words, barcodes and a paper test.</p></div></section>
    <section className="sec"><div className="wrap"><Faqs title="Artwork checker questions" faqs={[
      ["Is my artwork uploaded?", "No. Your browser reads the file on your own device. We see it only if you send it to us yourself."],
      ["Which files can I check?", "PDF, SVG, PNG and JPG up to 80 MB, and AI files saved with PDF compatibility, which is the usual setting in Illustrator."],
      ["Is 300 dpi always needed?", "It is the usual target for boxes held in the hand. Large shipping boxes seen from further away can look fine with less. Under 200 dpi, soft edges start to show on most retail boxes."],
      ["Why does the file size in megabytes not matter?", "Megabytes depend on compression. Sharpness depends on how many pixels fall in each printed inch, so the checker divides pixels by the printed size."],
      ["Does a clean report mean the file is approved?", "No. The tool finds common technical problems. It cannot judge spelling, legal text or barcodes. We review your file and send a proof for you to approve before printing."]]} /></div></section>
    <section className="sec pale"><div className="wrap"><Head title="Tools that go with it" href="/tools/" link="See all tools" /><ToolCards only={["dieline-generator", "box-designer", "material-selector"]} /></div></section>
    <Banner title="Not sure about your file?" text="Send it with your quote request. We check it, help with the layout and send a proof before printing." />
    <JsonLd data={webApp("Packaging artwork checker", description, path, ["Resolution at printed size", "Bleed check", "CMYK, RGB and spot color detection", "Font embedding check", "Smallest text size", "Files stay on the device"], image)} /></>);
}
