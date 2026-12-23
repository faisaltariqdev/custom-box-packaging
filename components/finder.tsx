"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

type Item = [slug: string, name: string, words: string];
const simple = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\b(\w{3,}?)(e?s)\b/g, "$1");
const skip = new Set(["custom", "box", "packaging", "printed", "with", "logo", "for", "the", "and", "my", "of", "a", "in"]);
/** Finds a product by any name a buyer might use, such as "postal box" or "crash lock". Links from elsewhere can pass ?q= */
export function Finder({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar exists only in the browser
  useEffect(() => { const x = new URLSearchParams(location.search).get("q"); if (x) setQ(x.slice(0, 80)); }, []);
  const words = simple(q).split(" ").filter(Boolean), key = words.filter((w) => !skip.has(w)), use = key.length ? key : words;
  const found = q.trim().length < 2 ? [] : items.map((it) => {
    const name = ` ${simple(it[1])}`, all = ` ${simple(it[2])}`;
    return { it, score: use.reduce((n, w) => n + (name.includes(` ${w}`) ? 3 : all.includes(` ${w}`) ? 2 : 0), 0), at: Math.min(...use.map((w) => all.indexOf(` ${w}`)).filter((n) => n >= 0), 999), hits: use.filter((w) => name.includes(` ${w}`) || all.includes(` ${w}`)).length };
  }).filter((x) => x.hits > 0 && x.hits >= Math.ceil(use.length * 0.6)).sort((a, b) => b.hits - a.hits || b.score - a.score || a.at - b.at).slice(0, 6);
  return (
    <div className="finder" role="search">
      <label htmlFor="finder">Find a box by name or product</label>
      <input id="finder" type="search" autoComplete="off" enterKeyHint="search" placeholder="For example: postal box, crash lock, lip balm" value={q} onChange={(e) => setQ(e.target.value)} />
      <div aria-live="polite">
        {found.length > 0 && <ul>{found.map(({ it: [slug, name, w] }) => <li key={slug}><Link href={`/product/${slug}/`} prefetch={false}>{name}<span>{w.split(", ").slice(0, 3).join(", ")}</span></Link></li>)}</ul>}
        {q.trim().length > 2 && !found.length && <p>No exact match. We make boxes to order, so <Link href={`/get-quote/?notes=${encodeURIComponent(q.trim())}`} prefetch={false}>ask us for “{q.trim()}”</Link>.</p>}
      </div>
    </div>
  );
}
