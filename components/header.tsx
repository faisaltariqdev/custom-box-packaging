import { BRAND_NAME } from "@/lib/brand";
import { Fragment } from "react";
import Link from "next/link";
import { LinkButton } from "./link-button";
import { Glyph } from "./glyph";
import Pic from "./pic";
import { CloseMenus, NavLinks } from "./route-watch";
import { Logo } from "./ui";
import { categories } from "@/lib/categories";
import { toolLinks } from "@/lib/tools";
import { inCategory } from "@/lib/products";
import { img, site, wa } from "@/lib/site";

type Item = [href: string, label: string, text: string];
const MAIN: [string, string][] = [["/industries/", "Industries"], ["/manufacturing/", "Manufacturing"]], MARKETS: [string, string][] = [["/usa/", "USA"], ["/uk/", "UK"]];
const RESOURCES: Item[] = [["/how-it-works/", "How ordering works", "Eight steps from enquiry to delivery"], ["/blog/", "Packaging guides", "Sizes, materials, finishes and artwork"], ...toolLinks, ["/request-sample/", "Request a sample", "Check the board and print in your hand"], ["/faqs/", "FAQs", "Minimums, artwork and shipping"]];
const COMPANY: Item[] = [["/about-us/", "About us", "Who we are and how we work"], ["/compliance/", "Compliance and certifications", "Standards, scope and documents"], ["/sustainability/", "Sustainability", "Each material and how it is recycled"], ["/quality-control/", "Quality control", "Checks before shipping and how issues are fixed"], ["/case-studies/", "Case studies", "Projects from brief to result"], ["/book-a-call/", "Book a call", "15 minutes, at a time that suits you"], ["/contact/", "Contact", "Phone, email and WhatsApp"]];

/** Up to three product names; a category with one product shows what that product is for. */
function line(slug: string) {
  const items = inCategory(slug);
  if (items.length === 1) return items[0].uses.slice(0, 2).join(", ");
  return items.slice(0, 3).map((p) => p.name.replace(/^Custom /, "").replace(/ Box(es)?$/, "")).join(", ");
}

/** The menus use the browser's own popover, so they open before any JavaScript has loaded. */
export function Header() {
  const brand = <Link className="logo" href="/"><Logo />{BRAND_NAME}</Link>;
  return (
    <header className="top">
      <div className="wrap bar">
        {brand}
        <nav className="desk" aria-label="Main">
          <button type="button" popoverTarget="mega">Products<Glyph name="down" /></button>
          <NavLinks links={MAIN} />
          <button type="button" popoverTarget="res">Resources<Glyph name="down" /></button>
          <NavLinks links={MARKETS} />
          <button type="button" popoverTarget="co">Company<Glyph name="down" /></button>
        </nav>
        <div className="cta"><LinkButton label="Request a custom quote" variant="primary" href="/get-quote/" /></div>
        <div className="mob">
          <a className="ib" href={`tel:${site.tel}`} aria-label={`Call ${site.phone}`}><Glyph name="phone" /></a>
          <button type="button" className="ib" popoverTarget="menu" aria-label="Open menu"><Glyph name="menu" /></button>
        </div>
      </div>
      <nav id="mega" className="mega" popover="auto" aria-label="Products">
        {categories.map((c) => <Link key={c.slug} href={`/product-category/${c.slug}/`} prefetch={false}><b>{c.short}</b><span>{line(c.slug)}</span></Link>)}
        <Link href="/all-products/" prefetch={false}><b>See all products</b><span>Every box and print item in one list</span></Link>
      </nav>
      {([["res", "Resources", RESOURCES], ["co", "Company", COMPANY]] as const).map(([id, label, items]) => (
        <nav key={id} id={id} className="mega" popover="auto" aria-label={label}>{items.map(([href, name, text]) => <Link key={href} href={href} prefetch={false}><b>{name}</b><span>{text}</span></Link>)}</nav>
      ))}
      <nav id="menu" popover="auto" aria-label="Menu">
        <div className="mtop">{brand}<button type="button" className="ib" popoverTarget="menu" popoverTargetAction="hide" aria-label="Close menu"><Glyph name="close" /></button></div>
        <div className="mbody">
          <h2>Products</h2>
          <ul className="mcats">{categories.map((c) => <li key={c.slug}><Link href={`/product-category/${c.slug}/`} prefetch={false}><Pic src={img(c.image)} alt="" width={1000} height={1000} sizes="56px" />{c.short}</Link></li>)}
            <li><Link className="all" href="/all-products/" prefetch={false}>See all 45 products<Glyph name="right" /></Link></li></ul>
          {([["Markets and factory", [...MAIN, ...MARKETS]], ["Resources", RESOURCES], ["Company", COMPANY]] as [string, (Item | [string, string])[]][]).map(([title, items]) => (
            <Fragment key={title}><h2>{title}</h2><ul className="mlinks">{items.map(([href, label]) => <li key={href}><Link href={href} prefetch={false}>{label}<Glyph name="right" /></Link></li>)}</ul></Fragment>
          ))}
        </div>
        <div className="mfoot"><LinkButton label="Request a custom quote" variant="primary" size="lg" href="/get-quote/" /><LinkButton label="WhatsApp" size="lg" href={wa()} rel="noopener" /></div>
      </nav>
      <CloseMenus />
    </header>
  );
}
