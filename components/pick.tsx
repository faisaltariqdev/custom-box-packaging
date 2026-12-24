import { useId } from "react";
import { Glyph } from "./glyph";

export type Options = (string | { value: string; label: string } | { title: string; options: (string | { value: string; label: string })[] })[];
/** The phone's own picker (wheel on iPhone, list on Android), dressed like the Astryx fields beside it. */
export function Pick({ label, name, value, onChange, options, placeholder, error }: { label: string; name: string; value?: string; onChange: (v: string) => void; options: Options; placeholder?: string; error?: string }) {
  const id = useId();
  return (
    <div className="pick">
      <label htmlFor={id}>{label}</label>
      <div><select id={id} name={name} value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}e` : undefined}>
        {placeholder && <option value="" disabled>{placeholder}</option>}
        {options.map((o) => typeof o === "string" ? <option key={o}>{o}</option>
          : "options" in o ? <optgroup key={o.title} label={o.title}>{o.options.map((x) => typeof x === "string" ? <option key={x}>{x}</option> : <option key={x.value} value={x.value}>{x.label}</option>)}</optgroup>
          : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select><Glyph name="down" /></div>
      {error && <p className="bad" id={`${id}e`} role="alert">{error}</p>}
    </div>
  );
}
/** The phone's own calendar. */
export function DayPick({ label, name, value, onChange, min, error }: { label: string; name: string; value?: string; onChange: (v: string) => void; min?: string; error?: string }) {
  const id = useId();
  return (
    <div className="pick">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="date" name={name} min={min} value={value ?? ""} onChange={(e) => onChange(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}e` : undefined} />
      {error && <p className="bad" id={`${id}e`} role="alert">{error}</p>}
    </div>
  );
}
