"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { origin } from "./origin";
import { Pick } from "./pick";
import { Providers } from "./providers";
import { BRAND_NAME } from "@/lib/brand";
import { asText, check, clean, EMAIL, type Key } from "@/lib/lead";
import { site, wa } from "@/lib/site";
const Banner = dynamic(() => import("@astryxdesign/core/Banner").then((m) => m.Banner));

type Group = { name: string; items: { slug: string; name: string }[] };
type Props = { groups: Group[]; next: [string, string][] };
const NEED: Partial<Record<Key, string>> = { name: "Enter your name.", company: "Enter your company name.", email: "Enter an email address, like name@company.com.", product: "Choose a product, or pick “Not sure”.", quantity: "Enter how many samples you need.", address: "Enter the full address for the sample.", consent: "Tick this box so we can use your details for this request." };
const ORDER = ["name", "company", "email", "product", "quantity", "address", "consent"] as Key[];

/** Sample requests go to the same inbox as quotes, under their own subject line. */
export const SampleForm = (props: Props) => <Providers><Form {...props} /></Providers>;
function Form({ groups, next }: Props) {
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLHeadingElement>(null), trap = useRef<HTMLInputElement>(null);
  const [v, setV] = useState<Partial<Record<Key, string>>>({ country: "United States" });
  const [bad, setBad] = useState<Key[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState<{ text: string; details?: string } | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(location.search), p = groups.flatMap((g) => g.items).find((x) => x.slug === q.get("product")), notes = q.get("notes");
    const uk = Intl.DateTimeFormat().resolvedOptions().timeZone === "Europe/London";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar and clock exist only in the browser
    setV((x) => ({ ...x, ...(p && { product: p.name }), ...(notes && { notes: notes.slice(0, 2000) }), ...(uk && { country: "United Kingdom" }) }));
  }, [groups]);
  useEffect(() => { if (state === "sent") done.current?.focus(); }, [state]);

  const set = (k: Key) => (x: string | null | undefined) => { setV((o) => ({ ...o, [k]: x ?? "" })); setBad((b) => b.filter((y) => y !== k)); };
  const status = (k: Key) => (bad.includes(k) ? { status: { type: "error" as const, message: NEED[k] } } : {});
  const field = (k: Key) => ({ value: v[k] ?? "", onChange: set(k), htmlName: k, width: "100%" as const, size: "lg" as const, ...status(k) });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const miss = ORDER.filter((k) => !v[k]?.trim() || (k === "email" && !EMAIL.test(v[k]!.trim())));
    setBad(miss);
    if (miss.length) { requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-k="${miss[0]}"] :is(input,select,textarea)`)?.focus()); return; }
    const raw = { ...v, type: "sample", website: trap.current?.value ?? "" }, lead = clean(raw), problem = check(lead);
    if (problem) return setErr({ text: problem });
    setState("sending"); setErr(null);
    try {
      const r = await fetch("/api/quote/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...raw, ...origin() }) }), j = await r.json();
      if (j.ok) return setState("sent");
      setErr({ text: j.error, details: j.fallback ? asText(lead) : undefined });
    } catch { setErr({ text: "We could not reach the server.", details: asText(lead) }); }
    setState("idle");
  }
  if (state === "sent") return (
    <div className="fbox" role="status"><h2 ref={done} tabIndex={-1}>Sample request sent</h2>
      <p className="lead">Thank you. {BRAND_NAME} will reply to the email address you gave us.</p>
      <h3 className="d3">What happens next</h3><ol className="list" style={{ listStyle: "decimal" }}>{next.map(([t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}</ol>
      <p className="fine">If it is urgent, call {site.phone}.</p></div>
  );
  return (
    <form className="fbox" ref={form} onSubmit={submit} noValidate>
      <div className="hp" aria-hidden="true"><label>Leave this empty<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <fieldset><legend>Where should the sample go?</legend><div className="fg">
        <div className="f h" data-k="name"><TextInput label="Your name" autoComplete="name" {...field("name")} /></div>
        <div className="f h" data-k="company"><TextInput label="Company" autoComplete="organization" {...field("company")} /></div>
        <div className="f h" data-k="email"><TextInput label="Work email" type="email" autoComplete="email" {...field("email")} /></div>
        <div className="f h"><Pick label="Country" name="country" value={v.country} onChange={set("country")} options={["United States", "United Kingdom", "Other country"]} /></div>
        <div className="f h" data-k="product"><Pick label="Product type" name="product" placeholder="Choose a product" value={v.product} onChange={set("product")} error={bad.includes("product") ? NEED.product : undefined} options={["Not sure, please advise", ...groups.map((g) => ({ title: g.name, options: g.items.map((p) => p.name) }))]} /></div>
        <div className="f h" data-k="quantity"><TextInput label="Number of samples" inputMode="numeric" {...field("quantity")} /></div>
        <div className="f" data-k="address"><TextArea label="Shipping address" rows={3} htmlMaxLength={400} value={v.address ?? ""} onChange={set("address")} {...status("address")} /></div>
        <div className="f"><TextArea label="Notes" isOptional rows={3} htmlMaxLength={2000} placeholder="For example: product size, board and finish you want to check" value={v.notes ?? ""} onChange={set("notes")} /></div>
        <div className="f" data-k="consent"><CheckboxInput label={`I agree that ${BRAND_NAME} may use these details to handle my sample request.`} value={v.consent === "Yes"} onChange={(x) => set("consent")(x ? "Yes" : "")} />{bad.includes("consent") && <p className="bad" role="alert">{NEED.consent}</p>}</div>
      </div></fieldset>
      {err && <div className="msg" role="alert"><Banner status="error" title={err.text} description={err.details ? "Your answers are still here. Send them another way:" : undefined} />
        {err.details && <div className="row"><Button label="Send on WhatsApp" variant="primary" href={wa(err.details)} /><Button label="Send by email" href={`mailto:${site.email}?subject=${encodeURIComponent(`Sample Request — ${v.company}`)}&body=${encodeURIComponent(err.details)}`} /></div>}</div>}
      <div className="factions"><Button type="submit" variant="primary" size="lg" isLoading={state === "sending"} label="Send sample request" /></div>
      <p className="fine">See our <Link href="/privacy-policy/" prefetch={false}>privacy policy</Link>.</p>
      <noscript><p className="msg">This form needs JavaScript. Please email {site.email} or call {site.phone}.</p></noscript>
    </form>
  );
}
