import { LinkButton } from "@/components/link-button";
import { H1 } from "@/components/ui";
export default function NotFound() { return <div className="wrap sec"><H1>That page is not here</H1><p className="lead" style={{ margin: "20px 0" }}>It may have moved when we rebuilt the site. Try the product list, or tell us what you need.</p><div className="row"><LinkButton label="See all products" variant="primary" size="lg" href="/all-products/" /><LinkButton label="Get a quote" size="lg" href="/get-quote/" /></div></div>; }
