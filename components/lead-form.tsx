"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Step, Stepper } from "@astryxdesign/core/Stepper";
import { TextInput } from "@astryxdesign/core/TextInput";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { DayPick, Pick } from "./pick";
import { origin } from "./origin";
import { Providers } from "./providers";
import { asText, check, clean, EMAIL, type Key } from "@/lib/lead";
import { site, wa } from "@/lib/site";

// These load when a visitor reaches the step that needs them.
const Banner = dynamic(() => import("@astryxdesign/core/Banner").then((m) => m.Banner));
const CheckboxInput = dynamic(() => import("@astryxdesign/core/CheckboxInput").then((m) => m.CheckboxInput));
const TextArea = dynamic(() => import("@astryxdesign/core/TextArea").then((m) => m.TextArea));

type Group = { name: string; items: { slug: string; name: string }[] };
type Values = Partial<Record<Key, string>>;
const ZONES: [string, string][] = [["America/New_York", "US Eastern"], ["America/Chicago", "US Central"], ["America/Denver", "US Mountain"], ["America/Los_Angeles", "US Pacific"], ["Europe/London", "United Kingdom"]];
const TIMES = ["9 to 11 am", "11 am to 1 pm", "1 to 3 pm", "3 to 5 pm", "5 to 7 pm"];
const QUANTITIES = ["Under 250", "250", "500", "1,000", "2,500", "5,000+"];
const UNSURE = "Not sure, please advise";
const NEED: Partial<Record<Key, string>> = { product: "Choose a product, or pick “Not sure”.", quantity: "Choose a quantity. A rough number is fine.", name: "Enter your name.", email: "Enter an email address, like name@company.com.", phone: "Enter a phone number so we can call you.", date: "Choose a day.", time: "Choose a time." };
const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` as `${number}-${number}-${number}`;

type Props = { mode: "quote" | "call"; groups?: Group[] };
export const LeadForm = (props: Props) => <Providers><Form {...props} /></Providers>;

/** One shared list. A new [] on every render would restart the effect below without end and block moving to another page. */
const NO_GROUPS: Group[] = [];
function Form({ mode, groups = NO_GROUPS }: Props) {
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLHeadingElement>(null), trap = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Values>({ unit: "in", zone: "US Eastern", country: "United States" });
  const [bad, setBad] = useState<Key[]>([]);
  const [call, setCall] = useState(mode === "call");
  const [min, setMin] = useState<string>();
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState<{ text: string; details?: string } | null>(null);
  const last = mode === "call" ? 0 : 2;

  // Prefill from the box builder or a product page. Done after load so the page itself stays static.
  useEffect(() => {
    const q = new URLSearchParams(location.search), next: Values = {};
    for (const k of ["l", "w", "h", "notes", "finish"] as const) { const x = q.get(k); if (x) next[k] = x; }
    const many = q.get("quantity"); if (many && QUANTITIES.includes(many)) next.quantity = many;
    // The box designer leaves the link to the design in this tab only, so it never appears in an address or a server log.
    if (q.get("from") === "designer") try { const x = sessionStorage.getItem("boxquent-quote"); if (x?.startsWith(`${location.origin}/tools/box-designer/#d=`)) next.design = x; } catch { /* storage is blocked */ }
    const unit = q.get("unit"); if (unit && ["in", "mm", "cm"].includes(unit)) next.unit = unit;
    const p = groups.flatMap((g) => g.items).find((x) => x.slug === q.get("product")); if (p) next.product = p.name;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone, z = ZONES.find(([id]) => id === tz);
    if (z) next.zone = z[1];
    if (tz === "Europe/London") { next.country = "United Kingdom"; next.unit ??= "mm"; }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address bar and clock exist only in the browser
    setV((x) => ({ ...x, ...next })); setMin(day(new Date(Date.now() + 864e5)));
  }, [groups]);
  useEffect(() => { if (state === "sent") done.current?.focus(); }, [state]);

  const set = (k: Key) => (x: string | null | undefined) => { setV((o) => ({ ...o, [k]: x ?? "" })); setBad((b) => b.filter((y) => y !== k)); };
  const status = (k: Key) => (bad.includes(k) ? { status: { type: "error" as const, message: NEED[k] } } : {});
  const field = (k: Key) => ({ value: v[k] ?? "", onChange: set(k), htmlName: k, width: "100%" as const, size: "lg" as const, ...status(k) });
  const pick = (k: Key) => ({ name: k, value: v[k], onChange: set(k), error: bad.includes(k) ? NEED[k] : undefined });

  const go = (n: number) => { setStep(n); setErr(null); setBad([]); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("legend")?.focus()); };
  function stepIsValid() {
    const need: Key[] = mode === "quote" && step === 0 ? ["product", "quantity"] : step === last ? [...(call ? ["date", "time"] as Key[] : []), "name", "email", ...(mode === "call" ? ["phone"] as Key[] : [])] : [];
    const miss = need.filter((k) => !v[k]?.trim() || (k === "email" && !EMAIL.test(v[k]!.trim())));
    setBad(miss);
    if (miss.length) requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-k="${miss[0]}"] :is(input,select,button,textarea)`)?.focus());
    return !miss.length;
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending" || !stepIsValid()) return;
    if (step < last) return go(step + 1);
    const raw: Record<string, string> = { ...v, type: mode, website: trap.current?.value ?? "" };
    if (!raw.l && !raw.w && !raw.h) delete raw.unit;
    if (!call) { delete raw.date; delete raw.time; }
    if (!raw.date) delete raw.zone;
    if (mode === "call") delete raw.country;
    const lead = clean(raw), problem = check(lead);
    if (problem) return setErr({ text: problem });
    setState("sending"); setErr(null);
    try {
      const r = await fetch("/api/quote/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...raw, ...origin() }) });
      const j = await r.json();
      if (j.ok) return setState("sent");
      setErr({ text: j.error, details: j.fallback ? asText(lead) : undefined });
    } catch { setErr({ text: "We could not reach the server.", details: asText(lead) }); }
    setState("idle");
  }

  if (state === "sent") return (
    <div className="fbox" role="status"><h2 ref={done} tabIndex={-1}>{mode === "call" ? "Call request sent" : "Quote request sent"}</h2>
      <p className="lead">Thank you. We will reply to the email address you gave us. If your request is urgent, call {site.phone}.</p>
      <p>Have artwork or a logo? Reply to our email with the file, or send it on <a href={wa("Hi, here is the artwork for my quote request.")}>WhatsApp</a>.</p></div>
  );
  const chips = (k: Key, label: string, items: string[], note?: string) => (
    <div className="f" data-k={k}><span className="lab" id={`${k}-l`}>{label}{note && <small> {note}</small>}</span>
      <ToggleButtonGroup label={label} type="single" value={v[k] || null} onChange={(x) => set(k)(typeof x === "string" ? x : "")} className="chips">{items.map((x) => <ToggleButton key={x} value={x} label={x} />)}</ToggleButtonGroup>
      {bad.includes(k) && <p className="bad" role="alert">{NEED[k]}</p>}</div>
  );
  const callFields = (
    <>
      <div className="f t c" data-k="date"><DayPick label="Day" min={min} {...pick("date")} /></div>
      <div className="f t c" data-k="time"><Pick label="Time" placeholder="Choose" options={TIMES} {...pick("time")} /></div>
      <div className="f t c" data-k="zone"><Pick label="Your time zone" options={ZONES.map(([, n]) => n)} {...pick("zone")} /></div>
    </>
  );
  const contact = (
    <>
      <div className="f h" data-k="name"><TextInput label="Your name" autoComplete="name" {...field("name")} /></div>
      <div className="f h" data-k="email"><TextInput label="Work email" type="email" autoComplete="email" {...field("email")} /></div>
      <div className="f h" data-k="phone"><TextInput label="Phone" type="tel" autoComplete="tel" isOptional={mode === "quote"} {...field("phone")} /></div>
      <div className="f h"><TextInput label="Company" autoComplete="organization" isOptional {...field("company")} /></div>
    </>
  );
  return (
    <form className="fbox" ref={form} onSubmit={submit} noValidate>
      <div className="hp" aria-hidden="true"><label>Leave this empty<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {mode === "call" ? (
        <fieldset><legend>Pick a time that suits you</legend><div className="fg">
          {callFields}{contact}
          <div className="f"><TextArea label="What would you like to discuss?" isOptional rows={3} htmlMaxLength={2000} value={v.notes ?? ""} onChange={set("notes")} /></div>
        </div></fieldset>
      ) : (
        <>
          <Stepper activeStep={step} label="Quote request progress" horizontalOptions={{ minimumStepWidth: 84, collapsedVariant: "withLabel" }}>
            {["Box", "Look", "Details"].map((t, i) => <Step key={t} step={i} label={t} />)}
          </Stepper>
          {step === 0 && <fieldset><legend tabIndex={-1}>What do you need?</legend><div className="fg">
            <div className="f" data-k="product"><Pick label="Product" placeholder="Choose a box or print item" {...pick("product")}
              options={[UNSURE, ...groups.map((g) => ({ title: g.name, options: g.items.map((p) => p.name) }))]} /></div>
            {chips("quantity", "Quantity", QUANTITIES)}
            <div className="f t"><TextInput label="Length" inputMode="decimal" {...field("l")} /></div>
            <div className="f t"><TextInput label="Width" inputMode="decimal" {...field("w")} /></div>
            <div className="f t"><TextInput label="Depth" inputMode="decimal" {...field("h")} /></div>
            <div className="f h"><Pick label="Unit" options={[{ value: "in", label: "Inches" }, { value: "mm", label: "Millimeters" }, { value: "cm", label: "Centimeters" }]} {...pick("unit")} /></div>
            <p className="f fine">The minimum order depends on the product, and we confirm it in your quote. No size yet? Leave it blank and describe the product in the next step.</p>
          </div></fieldset>}
          {step === 1 && <fieldset><legend tabIndex={-1}>How should it look?</legend><div className="fg">
            {chips("material", "Material", ["Please advise", "White card", "Kraft", "Corrugated", "Rigid"], "Optional")}
            <div className="f"><span className="lab">Finish <small>Optional, choose any</small></span>
              <ToggleButtonGroup label="Finish" type="multiple" value={v.finish ? v.finish.split(", ") : []} onChange={(x) => set("finish")(Array.isArray(x) ? x.join(", ") : "")} className="chips">{["Matte", "Gloss", "Foil", "Embossing", "Spot UV", "Window", "Insert"].map((x) => <ToggleButton key={x} value={x} label={x} />)}</ToggleButtonGroup></div>
            <div className="f"><TextArea label="About your product" isOptional rows={4} htmlMaxLength={2000} placeholder="For example: 8 oz candle jar, 3.2 in wide, sold online" value={v.notes ?? ""} onChange={set("notes")} /><p className="fine">{v.design ? "Your box design is attached to this request. Send the logo file when we reply." : "You can send artwork after we reply. A rough logo is fine."}</p></div>
          </div></fieldset>}
          {step === 2 && <fieldset><legend tabIndex={-1}>Where should we send your quote?</legend><div className="fg">
            {contact}
            <div className="f h"><Pick label="Deliver to" options={["United States", "United Kingdom", "Canada", "Other country"]} {...pick("country")} /></div>
            <div className="f h"><TextInput label="ZIP or postcode" autoComplete="postal-code" isOptional {...field("postcode")} /></div>
            <div className="f"><CheckboxInput label="I would also like a 15-minute call" value={call} onChange={setCall} /></div>
            {call && callFields}
          </div></fieldset>}
        </>
      )}
      {err && <div className="msg" role="alert"><Banner status="error" title={err.text} description={err.details ? "Your answers are still here. Send them another way:" : undefined} />
        {err.details && <div className="row"><Button label="Send on WhatsApp" variant="primary" href={wa(err.details)} /><Button label="Send by email" href={`mailto:${site.email}?subject=${encodeURIComponent(mode === "call" ? "Call request" : "Quote request")}&body=${encodeURIComponent(err.details)}`} /></div>}</div>}
      <div className="factions">
        {step > 0 && <Button label="Back" size="lg" onClick={() => go(step - 1)} />}
        <Button key={step < last ? "next" : "send"} type="submit" variant="primary" size="lg" isLoading={state === "sending"} label={step < last ? "Continue" : mode === "call" ? "Request this call" : "Send quote request"} />
      </div>
      <p className="fine">We use your details only to answer this request. See our <Link href="/privacy-policy/" prefetch={false}>privacy policy</Link>.</p>
      <noscript><p className="msg">This form needs JavaScript. Please email {site.email} or call {site.phone}.</p></noscript>
    </form>
  );
}
