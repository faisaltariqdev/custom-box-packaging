"use client";
import { useState } from "react";
import { LIMITS, per, readSize, show, type Dims, type Unit } from "@/lib/box-design";

/** One size the buyer can type, such as 8.5, 8 1/2 or 21 cm. The box follows as soon as the number is one we can draw. */
function Field({ label, value, unit, limits: [min, max], onChange }: { label: string; value: number; unit: Unit; limits: readonly [number, number]; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null), n = draft === null ? value : readSize(draft, unit), off = draft !== null && draft.trim() !== "" && (n === null || n < min || n > max);
  const leave = () => { if (n !== null && (n < min || n > max)) onChange(Math.max(min, Math.min(max, n))); setDraft(null); };
  return (
    <label className={off ? "szf off" : "szf"}><span>{label}</span>
      <span className="szi"><input type="text" inputMode="decimal" autoComplete="off" value={draft ?? per(value, unit)} aria-invalid={off} onFocus={(e) => { setDraft(per(value, unit)); const t = e.currentTarget; requestAnimationFrame(() => t.select()); }} onChange={(e) => { const t = e.target.value.slice(0, 12), v = readSize(t, unit); setDraft(t); if (v !== null && v >= min && v <= max) onChange(v); }} onBlur={leave} onKeyDown={(e) => { if (e.key === "Enter") e.currentTarget.blur(); }} /><i>{unit}</i></span>
      {off && <small role="alert">{show(min, unit)} to {show(max, unit)}</small>}
    </label>
  );
}
export function SizeFields({ d, unit, names, onChange }: { d: Dims; unit: Unit; names: [string, string, string]; onChange: (d: Dims, key: string) => void }) {
  return <div className="szs">{(["l", "w", "h"] as const).map((k, i) => <Field key={`${k}${unit}`} label={names[i]} value={d[k]} unit={unit} limits={LIMITS[k]} onChange={(n) => onChange({ ...d, [k]: n }, `d${k}`)} />)}</div>;
}
