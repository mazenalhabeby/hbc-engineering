import { esc } from "@/lib/sanitize";
import type { CorporateInput } from "@/lib/schemas/corporate";
import type { Mail } from "../mail";
import { COMPANY, TAGLINE, confirmationFooter, field, kv, lines, messageBox, officeFooter, palettes, section, shell, stamp } from "./layout";

export function corporateEmails(d: CorporateInput, officeEmail: string): { office: Mail; confirmation: Mail } {
  const office: Mail = {
    subject: `New Meeting Request: ${d.topic || "Corporate Meeting"} - ${d.name}`,
    html: shell({
      palette: palettes.blue,
      title: "New Corporate Meeting Request",
      subtitle: "From HBC Group Website",
      body:
        section(
          "Contact Information",
          field("Name", d.name) +
            field("Email", d.email, { href: `mailto:${d.email}` }) +
            field("Company", d.company) +
            field("Phone", d.phone, { href: `tel:${d.phone}` })
        ) +
        section(
          "Meeting Details",
          field("Topic", d.topic, { badge: true }) +
            field("Company Size", d.size) +
            field("Preferred Date", d.date) +
            field("Preferred Time", d.time)
        ) +
        section("Message", messageBox(d.message)),
      footer: officeFooter("This meeting request was submitted through the HBC Group corporate page."),
    }),
    text: lines(
      "New Corporate Meeting Request",
      "",
      "CONTACT INFORMATION",
      kv("Name", d.name),
      kv("Email", d.email),
      kv("Company", d.company),
      kv("Phone", d.phone),
      "",
      "MEETING DETAILS",
      kv("Topic", d.topic),
      kv("Company Size", d.size),
      kv("Preferred Date", d.date),
      kv("Preferred Time", d.time),
      "",
      d.message && `MESSAGE\n${d.message}`,
      "",
      "---",
      `Submission Time: ${stamp()}`
    ),
  };

  const requested = d.date && d.time;
  const confirmation: Mail = {
    subject: `Meeting Request Received - ${COMPANY}`,
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: "Meeting Request Received!",
      subtitle: `Thank you for contacting ${COMPANY}`,
      body:
        `<div class="section"><h2>Hello ${esc(d.name)}!</h2><p>We've successfully received your meeting request and our corporate team will review it shortly. We aim to respond to all meeting requests within 24 business hours.</p></div>` +
        `<div class="highlight-box"><strong>What's Next?</strong><br>Our corporate team will review your meeting request and contact you via email at <strong>${esc(d.email)}</strong>${d.phone ? ` or call you at <strong>${esc(d.phone)}</strong>` : ""} to schedule a convenient time.</div>` +
        (requested
          ? section(
              "Your Requested Meeting Time",
              `<p><strong>Date:</strong> ${esc(d.date)}</p><p><strong>Time:</strong> ${esc(d.time)}</p><p style="font-size: 14px; color: #6b7280;">We'll do our best to accommodate your preferred time, or suggest alternative times if needed.</p>`
            )
          : "") +
        section(
          "Need Immediate Assistance?",
          `<p>If your inquiry is urgent, feel free to contact us directly:</p><p><strong>Email:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`
        ),
      footer: confirmationFooter(),
    }),
    text: lines(
      `MEETING REQUEST RECEIVED - ${COMPANY.toUpperCase()}`,
      "",
      `Hello ${d.name},`,
      "",
      `Thank you for your interest in meeting with ${COMPANY}!`,
      "",
      "We've successfully received your meeting request and our corporate team will review it shortly. We aim to respond to all meeting requests within 24 business hours.",
      "",
      "WHAT'S NEXT?",
      `Our corporate team will review your meeting request and contact you via email at ${d.email}${d.phone ? ` or call you at ${d.phone}` : ""} to schedule a convenient time.`,
      "",
      requested && `YOUR REQUESTED MEETING TIME\nDate: ${d.date}\nTime: ${d.time}\n\nWe'll do our best to accommodate your preferred time, or suggest alternative times if needed.`,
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
