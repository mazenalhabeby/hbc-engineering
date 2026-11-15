import { esc } from "@/lib/sanitize";
import type { ContactInput } from "@/lib/schemas/contact";
import type { Mail } from "../mail";
import { COMPANY, TAGLINE, confirmationFooter, field, kv, lines, messageBox, officeFooter, palettes, section, shell, stamp } from "./layout";

export function contactEmails(d: ContactInput, officeEmail: string): { office: Mail; confirmation: Mail } {
  const office: Mail = {
    subject: `New Contact Form: ${d.service || "General Inquiry"} - ${d.name}`,
    html: shell({
      palette: palettes.slate,
      title: "New Contact Form Submission",
      subtitle: "From HBC Group Website",
      body:
        section(
          "Contact Information",
          field("Name", d.name) +
            field("Company", d.company) +
            field("Email", d.email, { href: `mailto:${d.email}` }) +
            field("Phone", d.phone, { href: `tel:${d.phone}` })
        ) +
        section("Service Interest", d.service ? `<span class="badge">${esc(d.service)}</span>` : "") +
        section("Message", messageBox(d.message)),
      footer: officeFooter("This inquiry was submitted through the HBC Group contact form."),
    }),
    text: lines(
      "New Contact Form Submission",
      "",
      "CONTACT INFORMATION",
      kv("Name", d.name),
      kv("Company", d.company),
      kv("Email", d.email),
      kv("Phone", d.phone),
      "",
      d.service && `SERVICE INTEREST\n${d.service}`,
      "",
      d.message && `MESSAGE\n${d.message}`,
      "",
      "---",
      `Submission Time: ${stamp()}`
    ),
  };

  const reach = `${d.email}${d.phone ? ` or call you at ${d.phone}` : ""}`;
  const confirmation: Mail = {
    subject: `We received your message - ${COMPANY}`,
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: "Message Received!",
      subtitle: `Thank you for contacting ${COMPANY}`,
      body:
        `<div class="section"><h2>Hello ${esc(d.name)}!</h2><p>We've successfully received your inquiry and our team will review it shortly. We aim to respond to all inquiries within 24 business hours.</p></div>` +
        `<div class="highlight-box"><strong>What's Next?</strong><br>Our team will review your message and get back to you via email at <strong>${esc(d.email)}</strong>${d.phone ? ` or call you at <strong>${esc(d.phone)}</strong>` : ""}.</div>` +
        section(
          "Need Immediate Assistance?",
          `<p>If your inquiry is urgent, feel free to contact us directly:</p><p><strong>Email:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`
        ),
      footer: confirmationFooter(),
    }),
    text: lines(
      `MESSAGE RECEIVED - ${COMPANY.toUpperCase()}`,
      "",
      `Hello ${d.name},`,
      "",
      `Thank you for contacting ${COMPANY}!`,
      "",
      "We've successfully received your inquiry and our team will review it shortly. We aim to respond to all inquiries within 24 business hours.",
      "",
      "WHAT'S NEXT?",
      `Our team will review your message and get back to you via email at ${reach}.`,
      "",
      "NEED IMMEDIATE ASSISTANCE?",
      `Email: ${officeEmail}`,
      "",
      "---",
      `${COMPANY} - ${TAGLINE}`,
      "This is an automated confirmation email."
    ),
  };
  return { office, confirmation };
}
