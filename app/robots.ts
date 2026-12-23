import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
/** Search engines and AI assistants are named so the permission is explicit. */
const bots = ["Googlebot", "Google-Extended", "Bingbot", "Applebot", "Applebot-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "DuckAssistBot", "Amazonbot", "meta-externalagent", "CCBot"];
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: "/api/" }, { userAgent: bots, allow: "/", disallow: "/api/" }], sitemap: `${site.url}/sitemap.xml` };
}
