import { BRAND_NAME } from "@/lib/brand";
import { guides } from "@/lib/guides";
import { site } from "@/lib/site";
export const dynamic = "force-static";
const x = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
export function GET() {
  const items = guides.map((g) => { const url = `${site.url}/blog/${g.slug}/`; return `<item><title>${x(g.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(g.date).toUTCString()}</pubDate><description>${x(g.answer)}</description></item>`; }).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${BRAND_NAME} packaging guides</title><link>${site.url}/blog/</link><description>Guides to custom packaging from a box manufacturer.</description><language>en-us</language><atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml"/>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
