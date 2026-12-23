import type { ReactNode } from "react";
/** Comparison table. On phones each row becomes a card that repeats the column name, so nothing scrolls sideways. `pairs` is for two-column name and value tables. */
export function DataTable({ rows, caption, pairs }: { rows: ReactNode[][]; caption: string; pairs?: boolean }) {
  const [head, ...body] = rows;
  return (
    <table className={pairs ? "tbl pairs" : "tbl"}><caption>{caption}</caption>
      <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h || "Feature"}</th>)}</tr></thead>
      <tbody>{body.map((r, n) => (
        <tr key={n}>{r.map((c, i) => (i ? <td key={i} data-label={String(head[i])}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>
      ))}</tbody>
    </table>
  );
}
