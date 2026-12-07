import nodemailer, { type Transporter } from "nodemailer";
import { EMAIL, MAIL_SENDER } from "@/lib/company";

let transporter: Transporter | null = null;

const isLoopback = (host = "") => ["localhost", "127.0.0.1", "::1"].includes(host.trim().toLowerCase());

/** Env names used by earlier versions of the site, and the name that replaced each. */
const RENAMED: Record<string, string> = {
  CONTACT_TO: "CONTACT_RECIPIENT_EMAIL",
  CONTACT_FROM: "SMTP_FROM_CONTACT",
  SMTP_PASS: "SMTP_PASSWORD",
  CONTACT_DRY_RUN: "MAIL_DRY_RUN",
};

/** Say once, loudly, when an old env name is set: it is not read, so the setting would silently not apply. */
function warnRenamedEnv() {
  for (const [old, now] of Object.entries(RENAMED)) {
    if (process.env[old] === undefined) continue;
    // CONTACT_DRY_RUN is still honoured (see isDryRun) so it can never send real mail by mistake.
    const status = old === "CONTACT_DRY_RUN" ? "is an old name (still honoured)" : "is no longer read";
    console.warn(`[mail] ${old} ${status}; use ${now} instead.`);
  }
}

/** MAIL_DRY_RUN=1: build every mail but send none (local testing). CONTACT_DRY_RUN=1 is honoured too, so the old name never sends real mail by mistake. */
export const isDryRun = () => process.env.MAIL_DRY_RUN === "1" || process.env.CONTACT_DRY_RUN === "1";

/** Dry-run transport: logs who would get what, never the body (it holds visitors' personal data). */
function dryRunTransport(): Transporter {
  const json = nodemailer.createTransport({ jsonTransport: true });
  json.use("compile", (mail, done) => {
    console.log(`[mail] dry run, not sent: to=${JSON.stringify(mail.data.to)} subject=${JSON.stringify(mail.data.subject)}`);
    done();
  });
  return json;
}

/** One shared SMTP transport (credentials come from env only). */
export function getTransporter(): Transporter {
  if (transporter) return transporter;
  warnRenamedEnv();
  if (isDryRun()) {
    if (process.env.NODE_ENV === "production") console.warn("[mail] DRY RUN IS ON IN PRODUCTION: no form mail is being sent.");
    return (transporter = dryRunTransport());
  }
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error("SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASSWORD)");
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    // On port 587 (secure=false) insist on STARTTLS, so a network attacker can't downgrade to plain
    // text. A loopback host (the local SMTP sink used by tests and CI) is exempt.
    requireTLS: process.env.SMTP_SECURE !== "true" && !isLoopback(process.env.SMTP_HOST),
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  return transporter;
}

export type Mail = { subject: string; text: string; html: string };

// Senders. The SMTP login is not an address (with Amazon SES it is an access key ID), so the
// defaults use the verified sending domain instead of SMTP_USER.
export const fromContact = () => process.env.SMTP_FROM_CONTACT || `"HBC Group" <${MAIL_SENDER}>`;
export const fromCareers = () => process.env.SMTP_FROM || `"HBC Careers" <${MAIL_SENDER}>`;

/** Recipient addresses (all overridable by env). */
export const recipients = {
  office: () => process.env.OFFICE_EMAIL || EMAIL,
  contact: () => process.env.CONTACT_RECIPIENT_EMAIL || EMAIL,
  corporate: () => process.env.CORPORATE_RECIPIENT_EMAIL || EMAIL,
  newsletter: () => process.env.NEWSLETTER_RECIPIENT_EMAIL || EMAIL,
  careers: () => process.env.CAREERS_EMAIL || "careers@hbc-engineering.com",
  applications: () => process.env.APPLICATION_RECIPIENT_EMAIL || "careers@hbc-engineering.com",
};
