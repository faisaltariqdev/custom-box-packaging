import { asText, check, clean } from "@/lib/lead";
import { site } from "@/lib/site";

const hits = new Map<string, { n: number; until: number }>();
/** Best effort per server instance. Add a shared limiter at the host if spam becomes a problem. */
function limited(ip: string) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const h = hits.get(ip);
  if (!h || h.until < now) { hits.set(ip, { n: 1, until: now + 600_000 }); return false; }
  return ++h.n > 6;
}
const no = (error: string, status: number, fallback = false) => Response.json({ ok: false, error, fallback }, { status });

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  if (origin && URL.canParse(origin) && new URL(origin).host !== req.headers.get("host")) return no("Request not allowed.", 403);
  if (Number(req.headers.get("content-length") || 0) > 20_000) return no("That message is too long.", 413);
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return no("That message is too long.", 413);
    body = JSON.parse(raw);
    if (!body || typeof body !== "object") throw 0;
  } catch { return no("We could not read that request.", 400); }

  if (body.website) return Response.json({ ok: true }); // honeypot: bots fill this hidden field
  const lead = clean(body), problem = check(lead);
  if (problem) return no(problem, 422);
  if (limited(req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return no("Too many requests. Please contact us directly.", 429, true);

  const { RESEND_API_KEY, LEAD_FROM, LEAD_TO = site.email } = process.env;
  if (!RESEND_API_KEY || !LEAD_FROM) {
    console.error("[quote] RESEND_API_KEY and LEAD_FROM are not set, so the lead was not sent.");
    return no("The form cannot send right now.", 503, true);
  }
  try {
    const subject = (lead.type === "sample" ? `Sample Request — ${lead.company}` : `${lead.type === "call" ? "Call request" : `Quote: ${lead.product} x ${lead.quantity}`} from ${lead.name}`).replace(/[\r\n]+/g, " ").slice(0, 180);
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(10_000),
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: LEAD_FROM, to: LEAD_TO.split(",").map((s) => s.trim()), reply_to: lead.email, subject, text: asText(lead) }),
    });
    if (!r.ok) throw new Error(`Resend answered ${r.status}`);
  } catch (e) {
    console.error("[quote] send failed:", e instanceof Error ? e.message : e);
    return no("The form cannot send right now.", 502, true);
  }
  return Response.json({ ok: true });
}
