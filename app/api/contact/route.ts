// HBC Engineering – quote / contact form endpoint (Next.js App Router)
// POST /api/contact
//   JSON      { name, company, email, phone, requestType, sites, service, message, website }  ← homepage quote form
//   FormData  { name, company?, email, phone?, service, message, consent, website }           ← legacy /contact page
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const runtime = "nodejs";

const LIMITS: Record<string, number> = {
  name: 120, company: 160, email: 200, phone: 40,
  requestType: 80, sites: 20, service: 80, message: 5000,
};
const REQUIRED = ["name", "company", "email", "phone"];
// The legacy /contact form (components/ContactForm.tsx) has optional company/phone fields.
const REQUIRED_LEGACY = ["name", "email"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// simple in-memory rate limit: 5 requests / 10 min per IP
const hits = new Map<string, number[]>();
function rateLimited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

async function readBody(req: Request): Promise<{ body: Record<string, unknown>; legacy: boolean } | null> {
  const type = req.headers.get("content-type") || "";
  try {
    if (type.includes("multipart/form-data") || type.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      const body: Record<string, unknown> = {};
      form.forEach((v, k) => { if (typeof v === "string") body[k] = v; });
      return { body, legacy: true };
    }
    return { body: await req.json(), legacy: false };
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return NextResponse.json({ ok: false, error: "Too many requests" }, { status: 429 });

  const parsed = await readBody(req);
  if (!parsed || typeof parsed.body !== "object" || parsed.body === null) {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }
  const { body, legacy } = parsed;

  // honeypot: real visitors never fill this field
  if (typeof body.website === "string" && body.website.trim() !== "") return NextResponse.json({ ok: true });

  const data: Record<string, string> = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    const v = typeof body[key] === "string" ? (body[key] as string).trim() : "";
    if (v.length > max) return NextResponse.json({ ok: false, error: `${key} too long` }, { status: 400 });
    data[key] = v;
  }
  for (const key of legacy ? REQUIRED_LEGACY : REQUIRED) {
    if (!data[key]) return NextResponse.json({ ok: false, error: `${key} is required` }, { status: 400 });
  }
  if (!EMAIL_RE.test(data.email)) return NextResponse.json({ ok: false, error: "Invalid email" }, { status: 400 });
  if (legacy && body.consent !== "on") {
    return NextResponse.json({ ok: false, error: "You must agree to be contacted" }, { status: 400 });
  }

  // SMTP settings. The older variable names of this project (SMTP_PASSWORD, SMTP_SECURE,
  // SMTP_FROM_CONTACT) still work, so an existing .env.local does not have to be renamed.
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  const dryRun = process.env.CONTACT_DRY_RUN === "1";
  const transporter = dryRun
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || process.env.SMTP_PASSWORD },
      });

  const rows = [
    ["Name", data.name], ["Company", data.company], ["Email", data.email], ["Phone", data.phone],
    ["Request type", data.requestType], ["Number of sites", data.sites], ["Service", data.service],
  ];
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${data.message}`;
  const html = `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td><b>${k}</b></td><td>${esc(v)}</td></tr>`).join("")}</table><p style="font-family:Arial,sans-serif;white-space:pre-wrap">${esc(data.message)}</p>`;

  try {
    const info = await transporter.sendMail({
      from: process.env.CONTACT_FROM || process.env.SMTP_FROM_CONTACT || process.env.SMTP_USER,
      to: process.env.CONTACT_TO || "office@hbc-engineering.com",
      replyTo: `${data.name} <${data.email}>`,
      subject: `Website request: ${data.requestType || "Inquiry"} – ${data.company || data.name}`,
      text, html,
    });
    // jsonTransport puts the serialised mail into info.message (not part of the SMTP result type)
    if (dryRun) console.log("[contact] dry run:", (info as { message?: string }).message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] send failed", err);
    return NextResponse.json({ ok: false, error: "Could not send message" }, { status: 500 });
  }
}
