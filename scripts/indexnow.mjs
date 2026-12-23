// Tells Bing and other IndexNow search engines which pages changed. Run after a deploy, when the live site is up:
//   npm run indexnow                          lists the pages dated today in the live sitemap
//   npm run indexnow -- --send                sends them
//   npm run indexnow -- --since 2026-12-20 --send
//   npm run indexnow -- --send /product/custom-mailer-boxes/   sends only the pages named (also use this for deleted pages)
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
const site = (process.env.NEXT_PUBLIC_SITE_URL || "https://youcustomboxes.com").replace(/\/$/, ""), args = process.argv.slice(2);
const send = args.includes("--send"), i = args.indexOf("--since"), since = i >= 0 ? args[i + 1] : new Date().toISOString().slice(0, 10);
const pub = path.join(import.meta.dirname, "../public"), file = (await readdir(pub)).find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!file) throw new Error("The IndexNow key file is missing from public/.");
const key = (await readFile(path.join(pub, file), "utf8")).trim();
let urls = args.filter((a) => a.startsWith("/")).map((p) => site + p);
if (!urls.length) {
  const r = await fetch(`${site}/sitemap.xml`);
  if (!r.ok) throw new Error(`The live sitemap answered ${r.status}.`);
  urls = [...(await r.text()).matchAll(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)].filter((m) => m[2].slice(0, 10) >= since).map((m) => m[1]);
}
console.log(`${urls.length} pages\n${urls.join("\n")}`);
if (!urls.length || !send) { console.log(send ? "Nothing to send." : "Not sent. Add --send to notify search engines."); process.exit(); }
const live = await fetch(`${site}/${file}`);
if (!live.ok || (await live.text()).trim() !== key) throw new Error("The key file is not live yet. Deploy first.");
const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: new URL(site).host, key, keyLocation: `${site}/${file}`, urlList: urls.slice(0, 10_000) }) });
console.log(`IndexNow answered ${r.status} (200 or 202 means received).`);
if (!r.ok) process.exit(1);
