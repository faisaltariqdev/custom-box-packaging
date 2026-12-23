"use client";
import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { LinkButton } from "./link-button";
import { Pick } from "./pick";
import { advise, goods, tier, TIERS, type Channel, type Good, type Pickable } from "@/lib/tools";

type Named = { slug: string; name: string };
const Shell = ({ ask, out }: { ask: ReactNode; out: ReactNode }) => <div className="tool"><div className="ask">{ask}</div><div className="out" aria-live="polite">{out}</div></div>;
const Specs = ({ rows }: { rows: [string, string][] }) => <dl className="spec">{rows.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>;
const Next = ({ product }: { product?: string }) => { const q = product ? `?product=${product}` : ""; return <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href={`/get-quote/${q}`} /><LinkButton label="Request a sample" size="lg" href={`/request-sample/${q}`} /></div>; };

export function MaterialTool({ items }: { items: (Pickable & { name: string; stock: string })[] }) {
  const [id, setId] = useState(items[0].id), x = items.find((i) => i.id === id)!;
  return <Shell ask={<Pick label="What kind of box do you need?" name="kind" value={id} onChange={setId} options={items.map((i) => ({ value: i.id, label: i.label }))} />}
    out={<><h2 className="d3">{x.label}</h2><p>{x.why}</p><Specs rows={[["Material", x.stock], ["Flute", x.flute], ["Print", x.print]]} /><p className="fine">See <Link href={`/product/${x.product}/`} prefetch={false}>{x.name.toLowerCase()}</Link>. We confirm the board and print method with your quote.</p><Next product={x.product} /></>} />;
}

const FRAGILE = [{ value: "no", label: "No" }, { value: "yes", label: "Yes, it can break, dent or leak" }], WHERE = [{ value: "retail", label: "In a store" }, { value: "online", label: "Online, sent by post or carrier" }, { value: "both", label: "Both" }];
export function BoxTool({ products, categories }: { products: Named[]; categories: Named[] }) {
  const [good, setGood] = useState(""), [fragile, setFragile] = useState(""), [where, setWhere] = useState("");
  const a = good && fragile && where ? advise(good as Good, fragile === "yes", where as Channel) : null, cat = a && categories.find((c) => c.slug === a.category)!;
  return <Shell ask={<>
      <Pick label="1. What are you shipping?" name="goods" placeholder="Choose" value={good} onChange={setGood} options={goods.map(([value, label]) => ({ value, label }))} />
      <Pick label="2. Is it fragile?" name="fragile" placeholder="Choose" value={fragile} onChange={setFragile} options={FRAGILE} />
      <Pick label="3. Where do you sell it?" name="channel" placeholder="Choose" value={where} onChange={setWhere} options={WHERE} /></>}
    out={a && cat ? <><h2 className="d3">Start with {cat.name.toLowerCase()}</h2><p>{a.why}</p>
        <ul className="picks">{a.products.map((s) => <li key={s}><Link href={`/product/${s}/`} prefetch={false}>{products.find((p) => p.slug === s)!.name}</Link></li>)}</ul>
        <p className="fine"><Link href={`/product-category/${cat.slug}/`} prefetch={false}>See the full category</Link></p><Next product={a.products[0]} /></>
      : <><h2 className="d3">Your suggestion</h2><p>Answer the three questions and it appears here.</p></>} />;
}

export function MoqTool({ makes }: { makes: { id: string; label: string; minimum: string }[] }) {
  const field = useId(), [n, setN] = useState(""), [id, setId] = useState(makes[0].id), m = makes.find((x) => x.id === id)!;
  const quantity = Number(n), t = quantity >= 1 ? tier(quantity) : null;
  return <Shell ask={<>
      <div className="pick"><label htmlFor={field}>How many boxes do you need?</label><input id={field} inputMode="numeric" autoComplete="off" maxLength={8} value={n} onChange={(e) => setN(e.target.value.replace(/\D/g, ""))} /></div>
      <Pick label="Material" name="material" value={id} onChange={setId} options={makes.map((x) => ({ value: x.id, label: x.label }))} /></>}
    out={t ? <><h2 className="d3">Typical MOQ tier: Tier {t}</h2><p><b>{TIERS[t][0]}.</b> {TIERS[t][1]}</p><p>{m.minimum}</p><p className="fine">This is a planning guide, not an offer or a minimum. The exact MOQ is confirmed on your quote.</p>
        <div className="row"><LinkButton label="Request a custom quote" variant="primary" size="lg" href={`/get-quote/?${new URLSearchParams({ notes: `Planned quantity: ${quantity}. Material: ${m.label}.` })}`} /><LinkButton label="Request a sample" size="lg" href="/request-sample/" /></div></>
      : <><h2 className="d3">Your tier</h2><p>Enter a quantity and it appears here.</p></>} />;
}
