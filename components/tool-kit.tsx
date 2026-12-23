"use client";
import { useId, useState, type ReactNode } from "react";
import "./tool-kit.css";
export type Unit = "mm" | "in";
export const len = (mm: number, u: Unit) => (u === "mm" ? `${Math.round(mm * 10) / 10}` : `${Math.round((mm / 25.4) * (mm < 25.4 ? 1000 : 100)) / (mm < 25.4 ? 1000 : 100)}`);
export const size = (a: number[], u: Unit) => `${a.map((n) => len(n, u)).join(" × ")} ${u}`;
export const LB = 0.45359237;
export const mass = (kg: number, u: Unit) => { const n = u === "mm" ? kg : kg / LB, k = n < 100 ? 10 : 1; return `${(Math.round(n * k) / k).toLocaleString("en-US")} ${u === "mm" ? "kg" : "lb"}`; };
export const count = (n: number) => n.toLocaleString("en-US");

/** A number field. It shows a rounded value, accepts anything while the buyer types, and passes on only what is in range. */
export function Num({ label, value, set, per = 1, unit, min, max, whole, hint }: { label: string; value: number; set: (n: number) => void; /** How many base units one shown unit holds. */ per?: number; unit?: string; min: number; max: number; whole?: boolean; hint?: string }) {
  const id = useId(), [edit, setEdit] = useState<string | null>(null), fmt = (n: number) => { const x = n / per, k = whole ? 1 : per > 5 ? (x < 1 ? 1000 : 100) : 100; return String(Math.round(x * k) / k); };
  const parse = (t: string) => { const n = Number(t.replace(",", ".")); return t.trim() && Number.isFinite(n) ? (whole ? Math.round(n) : n) * per : NaN; }, now = edit === null ? value : parse(edit), bad = !(now >= min - 1e-6 && now <= max + 1e-6), range = `Enter ${fmt(min)} to ${count(Number(fmt(max)))}`;
  return (
    <div className="num"><label htmlFor={id}>{label}</label>
      <div><input id={id} inputMode={whole ? "numeric" : "decimal"} autoComplete="off" maxLength={9} value={edit ?? fmt(value)} aria-invalid={bad || undefined} aria-describedby={bad || hint ? `${id}h` : undefined}
        onFocus={(e) => { setEdit(fmt(value)); const t = e.target; requestAnimationFrame(() => t.select()); }} onBlur={() => setEdit(null)} onChange={(e) => { setEdit(e.target.value); const n = parse(e.target.value); if (n >= min - 1e-6 && n <= max + 1e-6) set(n); }} />{unit && <span aria-hidden="true">{unit}</span>}</div>
      {(bad || hint) && <small id={`${id}h`} className={bad ? "bad" : undefined}>{bad ? range : hint}</small>}</div>
  );
}
/** A row of choices built on real radio buttons, so it works with a keyboard and a screen reader. */
export function Choice<T extends string>({ label, value, set, options, small }: { label: string; value: T; set: (v: T) => void; options: { value: T; label: string; text?: string }[]; small?: boolean }) {
  const name = useId();
  return (
    <fieldset className={small ? "choice small" : "choice"}><legend>{label}</legend><div>
      {options.map((o) => <label key={o.value}><input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => set(o.value)} /><span><b>{o.label}</b>{o.text && <small>{o.text}</small>}</span></label>)}
    </div></fieldset>
  );
}
export const Units = ({ u, set }: { u: Unit; set: (u: Unit) => void }) => <Choice small label="Units" value={u} set={set} options={[{ value: "in", label: "Inches" }, { value: "mm", label: "Millimeters" }]} />;
export const Check = ({ label, on, set }: { label: string; on: boolean; set: (b: boolean) => void }) => <label className="tick"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} />{label}</label>;
export const Step = ({ title, children }: { title: string; children: ReactNode }) => <section><h2>{title}</h2>{children}</section>;
export const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
export const Finds = ({ items }: { items: { level: "ok" | "note" | "fix"; title: string; text: string; act?: ReactNode }[] }) => (
  <ul className="finds">{items.map((x) => <li key={x.title} className={x.level}><div><b><span className="sr">{{ ok: "Good: ", note: "Check: ", fix: "Fix: " }[x.level]}</span>{x.title}</b><span>{x.text}</span>{x.act}</div></li>)}</ul>
);
/** Reads the settings a link carries after the # sign. */
export const fromHash = () => new URLSearchParams(location.hash.slice(1));
export async function copyLink(q: Record<string, string | number>) {
  const hash = `#${new URLSearchParams(Object.entries(q).map(([k, v]) => [k, String(v)]))}`;
  try { await navigator.clipboard.writeText(location.origin + location.pathname + hash); return "Link copied. It opens the same settings."; }
  catch { history.replaceState(null, "", hash); return "The link is now in the address bar. Copy it from there."; }
}
export function save(name: string, body: string, type: string) {
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob([body], { type }));
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
}
