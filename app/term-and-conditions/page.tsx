import { BRAND_NAME } from "@/lib/brand";
import { ContactBlock, Crumbs, H1 } from "@/components/ui";
import { meta } from "@/lib/site";
export const metadata = meta({ title: "Terms and Conditions", path: "/term-and-conditions/", description: `Terms for using the ${BRAND_NAME} website and requesting custom packaging quotes, including proofs, artwork rights and order-specific terms.` });
export default function Page() { return (<div className="wrap" style={{ paddingBottom: 100 }}><Crumbs items={[["Terms and conditions", "/term-and-conditions/"]]} /><div className="prose"><H1>Terms and conditions</H1>
  <h2>Using this website</h2><p>Information on this website is general guidance. Sizes, materials and finishes are confirmed in your written quote.</p>
  <h2>Quotes and orders</h2><p>Sending a form is not an order. The price, delivery terms, payment terms and timeline for your job are those in the written quote you accept.</p>
  <h2>Artwork and proofs</h2><p>You are responsible for checking the proof, including spelling, barcodes and legal text. You must have the right to use every logo, image and font you supply.</p>
  <h2>Product rules</h2><p>You are responsible for making sure your packaging meets the rules for your product in each place you sell it.</p>
  <h2>Pictures</h2><p>Product and process pictures are 3D renders of sample designs. Printed colors and finishes can differ from a screen.</p>
  <h2>Questions</h2><ContactBlock /></div></div>); }
