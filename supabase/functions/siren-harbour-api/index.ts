// Siren Harbour Cafe: public API (Supabase Edge Function "siren-harbour-api", verify_jwt = false).
// Stores contact messages, catering/event inquiries and pizza notify-me signups in schema "siren_harbour",
// running each insert as role "anon" so Row Level Security applies (insert-only for the public).
// The service-role key is never used and the schema is NOT exposed through the Data API.
//
// EMAIL: if the function secrets RESEND_API_KEY and NOTIFY_TO (and optionally NOTIFY_FROM) are set, each
// submission is also emailed through Resend. Otherwise nothing is emailed and the response says emailed:false.
import postgres from "npm:postgres@3.4.5";

const sql = postgres(Deno.env.get("SUPABASE_DB_URL")!, { prepare: false, max: 2, idle_timeout: 20 });
const SALT = Deno.env.get("SHC_HASH_SALT") ?? "shc-v1";
const RESEND_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const NOTIFY_TO = Deno.env.get("NOTIFY_TO") ?? "";
const NOTIFY_FROM = Deno.env.get("NOTIFY_FROM") ?? "Siren Harbour Cafe <onboarding@resend.dev>";

const ALLOWED = [
  /^https:\/\/siren-harbour-cafe(-[a-z0-9-]+)?\.vercel\.app$/,
  /^https:\/\/platinum00001\.github\.io$/,
  /^https:\/\/(www\.)?siren(harbour|harbor)cafe\.com$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
];
function cors(req: Request) {
  const o = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ALLOWED.some((r) => r.test(o)) ? o : "https://siren-harbour-cafe.vercel.app",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

class UserError extends Error {}
const str = (v: unknown, max: number) => {
  if (v == null) return null;
  const s = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
  return s === "" ? null : s;
};
const need = (v: unknown, max: number, label: string) => {
  const s = str(v, max);
  if (!s) throw new UserError(`Please fill in: ${label}.`);
  return s;
};
const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

async function clientHash(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SALT + "|" + day + "|" + ip));
  return Array.from(new Uint8Array(buf)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function asAnon<T>(fn: (tx: postgres.TransactionSql) => Promise<T>) {
  return sql.begin(async (tx) => {
    await tx`select set_config('request.jwt.claims', ${JSON.stringify({ role: "anon" })}, true)`;
    await tx.unsafe("set local role anon");
    return await fn(tx);
  });
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

async function sendEmail(subject: string, lines: [string, string][], replyTo: string | null) {
  if (!RESEND_KEY || !NOTIFY_TO) return "not_configured";
  const text = lines.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = `<table cellpadding="6" style="font-family:sans-serif">${lines.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: NOTIFY_FROM, to: NOTIFY_TO.split(",").map((s) => s.trim()), subject, text, html, reply_to: replyTo ?? undefined }),
    });
    if (!r.ok) { console.error("resend failed", r.status, await r.text()); return "failed"; }
    return "sent";
  } catch (e) { console.error("resend error", e); return "failed"; }
}

async function handle(req: Request, b: Record<string, unknown>) {
  if (str(b.website, 200)) return { ok: true, emailed: true }; // honeypot: pretend success, store nothing
  const hash = await clientHash(req);
  const id = crypto.randomUUID();
  const email = need(b.email, 200, "email").toLowerCase();
  if (!emailRe.test(email)) throw new UserError("That email address doesn't look right.");

  if (b.action === "contact") {
    const row = { name: need(b.name, 120, "name"), phone: str(b.phone, 30), message: need(b.message, 4000, "message"), page: str(b.page, 200) };
    await asAnon((tx) => tx`insert into siren_harbour.contact_messages (id,name,email,phone,message,page,client_hash)
      values (${id},${row.name},${email},${row.phone},${row.message},${row.page},${hash})`);
    const st = await sendEmail(`Website message from ${row.name}`, [["Name", row.name], ["Email", email], ["Phone", row.phone ?? "-"], ["Message", row.message]], email);
    if (st !== "not_configured") await sql`update siren_harbour.contact_messages set email_status=${st} where id=${id}`;
    return { ok: true, id, emailed: st === "sent" };
  }

  if (b.action === "catering") {
    const guestsRaw = str(b.guests, 6);
    const guests = guestsRaw ? parseInt(guestsRaw, 10) : null;
    if (guestsRaw && (!Number.isFinite(guests!) || guests! < 1 || guests! > 5000)) throw new UserError("Please enter a guest count between 1 and 5000.");
    const service = ["in_cafe", "delivery", "not_sure"].includes(String(b.service)) ? String(b.service) : "not_sure";
    const row = {
      name: need(b.name, 120, "name"), phone: str(b.phone, 30), event_type: str(b.event_type, 80),
      event_date: str(b.event_date, 60), notes: str(b.notes, 4000),
    };
    await asAnon((tx) => tx`insert into siren_harbour.catering_inquiries (id,name,email,phone,event_type,event_date,guests,service,notes,client_hash)
      values (${id},${row.name},${email},${row.phone},${row.event_type},${row.event_date},${guests},${service},${row.notes},${hash})`);
    const st = await sendEmail(`Catering / event inquiry from ${row.name}`, [
      ["Name", row.name], ["Email", email], ["Phone", row.phone ?? "-"], ["Event type", row.event_type ?? "-"], ["Date", row.event_date ?? "-"],
      ["Guests", guests ? String(guests) : "-"], ["Service", service], ["Notes", row.notes ?? "-"]], email);
    if (st !== "not_configured") await sql`update siren_harbour.catering_inquiries set email_status=${st} where id=${id}`;
    return { ok: true, id, emailed: st === "sent" };
  }

  if (b.action === "pizza_notify") {
    try {
      await asAnon((tx) => tx`insert into siren_harbour.pizza_notify (id,email,name,zip,client_hash) values (${id},${email},${str(b.name, 120)},${str(b.zip, 10)},${hash})`);
    } catch (e) {
      if ((e as { code?: string }).code === "23505") return { ok: true, already: true }; // already on the list: don't leak, just succeed
      throw e;
    }
    return { ok: true, id };
  }
  throw new UserError("Unknown request.");
}

Deno.serve(async (req) => {
  const h = { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
  if (req.method === "OPTIONS") return new Response("ok", { headers: h });
  if (req.method !== "POST") return new Response(JSON.stringify({ ok: true, service: "siren-harbour-api", email: Boolean(RESEND_KEY && NOTIFY_TO) }), { headers: h });
  try {
    const text = await req.text();
    if (text.length > 20000) throw new UserError("Request too large.");
    return new Response(JSON.stringify(await handle(req, JSON.parse(text || "{}"))), { headers: h });
  } catch (e) {
    const err = e as { code?: string; message?: string };
    let msg = "Something went wrong. Please try again.";
    let status = 500;
    if (e instanceof UserError) { msg = e.message; status = 400; }
    else if (err.code === "54000") { msg = err.message ?? msg; status = 429; }
    else if (err.code === "23514") { msg = "Please check the form and try again."; status = 400; }
    else if (err.code === "42501") { msg = "Not allowed."; status = 403; }
    else if (e instanceof SyntaxError) { msg = "Bad request."; status = 400; }
    else console.error(e);
    return new Response(JSON.stringify({ ok: false, error: msg }), { status, headers: h });
  }
});
