import { BRAND_NAME } from "@/lib/brand";
import Link from "next/link";
import Pic from "@/components/pic";
import { Banner, Crumbs, H1, Three } from "@/components/ui";
import { img, meta } from "@/lib/site";
export const metadata = meta({ title: "About Us: Custom Packaging Manufacturer", path: "/about-us/", description: `${BRAND_NAME} is a custom packaging manufacturer with a sales office in Miami, Florida. We make printed boxes in-house for US and UK businesses.` });
export default function Page() {
  return (<><div className="wrap"><Crumbs items={[["About us", "/about-us/"]]} /><div className="pd"><div><H1>A custom packaging manufacturer you can talk to</H1><p className="lead">{BRAND_NAME} makes custom printed boxes, labels and inserts in-house and sells directly to businesses in the United States and United Kingdom. Our sales office is in Miami, Florida.</p>
    <p>We work with businesses of every size and in every industry. The minimum order depends on the product, so we look at your box first and then confirm what is practical.</p><p>We help with the parts that slow most people down: choosing a style, working out the size, preparing the dieline and checking the artwork.</p><p><Link href="/manufacturing/" prefetch={false}>See how we make your boxes</Link>, check our <Link href="/compliance/" prefetch={false}>compliance page</Link> or read about <Link href="/sustainability/" prefetch={false}>materials and end of life</Link>.</p></div>
    <Pic className="shot" src={img("custom-presentation-boxes")} alt="Open presentation box with two jars inside and a matching closed box" width={1000} height={1000} sizes="(max-width:640px) 85vw, (max-width:1000px) 94vw, 600px" preload /></div></div>
    <section className="sec"><div className="wrap"><Three items={[{ title: "We advise first", body: <><p>If a simpler box will do the job, we will say so. A plain box with a good sleeve is sometimes the right answer.</p></> }, { title: "You approve the proof", body: <><p>You see the design on the dieline before anything is printed.</p></> }, { title: "No setup surprises", body: <><p>We do not add die or plate charges to your order.</p></> }]} />
    <p className="fine">Product and process pictures on this website are 3D renders of sample designs. They are not photographs of customer orders or of our factory.</p></div></section><Banner /></>);
}
