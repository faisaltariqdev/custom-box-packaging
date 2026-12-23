import { BRAND_NAME } from "@/lib/brand";
import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Header } from "@/components/header";
import { OriginWatch } from "@/components/origin";
import { Dock } from "@/components/route-watch";
import { ContactBlock, JsonLd, RENDER_NOTE } from "@/components/ui";
import { categories } from "@/lib/categories";
import { products } from "@/lib/products";
import { organization, website } from "@/lib/schema";
import { site } from "@/lib/site";
import "./globals.css";

// Serif for large headings, sans for everything else. The serif has one weight, so never set it bold.
const disp = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-disp", display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url), applicationName: site.name, appleWebApp: { title: site.name, statusBarStyle: "default" }, formatDetection: { telephone: false, address: false, email: false },
  alternates: { types: { "application/rss+xml": [{ url: "/feed.xml", title: `${BRAND_NAME} packaging guides` }] } },
  // Add these two codes in the hosting settings to prove ownership in Google Search Console and Bing Webmaster Tools.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
};
// "cover" lets the page reach the screen edges; globals.css keeps content clear of the notch and home bar. Zoom stays enabled.
export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light", width: "device-width", initialScale: 1, viewportFit: "cover", interactiveWidget: "resizes-content" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US" data-scroll-behavior="smooth" data-theme="light" data-astryx-theme="ycb" className={`${disp.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer><div className="wrap">
          <div className="fcols">
            <div><h2>{BRAND_NAME}</h2><ContactBlock /></div>
            <nav aria-label="Product categories"><h2>Products</h2><ul>{categories.map((c) => <li key={c.slug}><Link href={`/product-category/${c.slug}/`} prefetch={false}>{c.short}</Link></li>)}</ul></nav>
            <nav aria-label="Popular products"><h2>Popular</h2><ul>{[["custom-mailer-boxes", "Mailer boxes"], ["custom-candle-boxes", "Candle boxes"], ["custom-rigid-boxes", "Rigid boxes"], ["custom-cosmetic-boxes", "Cosmetic boxes"], ["custom-soap-boxes", "Soap boxes"], ["custom-bakery-boxes", "Bakery boxes"], ["custom-shipping-boxes", "Shipping boxes"]].map(([s, n]) => <li key={s}><Link href={`/product/${s}/`} prefetch={false}>{n}</Link></li>)}</ul></nav>
            <nav aria-label="Company"><h2>Company</h2><ul>{[["/about-us/", "About us"], ["/manufacturing/", "Manufacturing"], ["/how-it-works/", "How ordering works"], ["/meeting/", "Book a consultation"], ["/quality-control/", "Quality control"], ["/compliance/", "Compliance"], ["/sustainability/", "Sustainability"], ["/case-studies/", "Case studies"], ["/request-sample/", "Request a sample"], ["/tools/", "Free packaging tools"], ["/tools/dieline-generator/", "Dieline generator"], ["/tools/artwork-checker/", "Artwork checker"], ["/tools/pallet-calculator/", "Pallet calculator"], ["/tools/box-designer/", "Box designer"], ["/tools/material-selector/", "Material selector"], ["/tools/box-selector/", "Box selector"], ["/tools/moq-estimator/", "MOQ tier guide"], ["/industries/", "Industries"], ["/usa/", "US orders"], ["/custom-packaging-miami/", "Custom packaging Miami"], ["/uk/", "UK orders"], ["/blog/", "Packaging guides"], ["/faqs/", "FAQs"], ["/contact/", "Contact"], ["/book-a-call/", "Book a call"]].map(([h, n]) => <li key={h}><Link href={h} prefetch={false}>{n}</Link></li>)}</ul></nav>
          </div>
          <p className="rnote">{RENDER_NOTE}</p>
          <div className="legal"><span>© {new Date().getFullYear()} {BRAND_NAME}</span><Link href="/privacy-policy/" prefetch={false}>Privacy policy</Link><Link href="/term-and-conditions/" prefetch={false}>Terms and conditions</Link><a href={site.profiles[0]} rel="noopener">Facebook</a></div>
        </div></footer>
        <OriginWatch />
        <Dock names={Object.fromEntries(products.map((p) => [p.slug, p.name]))} />
        <JsonLd data={[organization, website]} />
      </body>
    </html>
  );
}
