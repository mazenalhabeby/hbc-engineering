import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

/** One shared SMTP transport (credentials come from env only). */
export function getTransporter(): Transporter {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    throw new Error("SMTP is not configured (SMTP_HOST / SMTP_USER / SMTP_PASSWORD)");
  }
  transporter ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587", 10),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  return transporter;
}
