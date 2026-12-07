import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

const isLoopback = (host = "") => ["localhost", "127.0.0.1", "::1"].includes(host.trim().toLowerCase());

/** One shared SMTP transport (credentials come from env only). */
export function getTransporter(): Transporter {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error("SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASSWORD)");
  }
  transporter ??= nodemailer.createTransport({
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

export const fromContact = () =>
  process.env.SMTP_FROM_CONTACT || `"HBC Group" <${process.env.SMTP_USER}>`;
export const fromCareers = () =>
  process.env.SMTP_FROM || `"HBC Careers" <${process.env.SMTP_USER}>`;

/** Recipient addresses (all overridable by env). */
export const recipients = {
  office: () => process.env.OFFICE_EMAIL || "office@hbc-engineering.com",
  contact: () => process.env.CONTACT_RECIPIENT_EMAIL || "office@hbc-engineering.com",
  corporate: () => process.env.CORPORATE_RECIPIENT_EMAIL || "office@hbc-engineering.com",
  newsletter: () => process.env.NEWSLETTER_RECIPIENT_EMAIL || "office@hbc-engineering.com",
  careers: () => process.env.CAREERS_EMAIL || "careers@hbc-engineering.com",
  applications: () => process.env.APPLICATION_RECIPIENT_EMAIL || "careers@hbc-engineering.com",
};
