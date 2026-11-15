import { esc } from "@/lib/sanitize";
import type { ApplyInput } from "@/lib/schemas/apply";
import type { Mail } from "../mail";
import { COMPANY, TAGLINE, confirmationFooter, field, kv, lines, messageBox, palettes, section, shell } from "./layout";

type Files = { cvName: string; extraNames: string[] };

export function applicationEmails(
  d: ApplyInput,
  files: Files,
  careersEmail: string,
  applicationId: string
): { hr: Mail; confirmation: Mail } {
  const position = d.position || "Position";
  const attachments = [`${files.cvName} (CV)`, ...files.extraNames];
  const submitted = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const hr: Mail = {
    subject: `New Application: ${position} - ${d.name}`,
    html: shell({
      palette: palettes.violet,
      title: "New Job Application",
      subtitle: position,
      body:
        section(
          "Personal Information",
          field("Name", d.name) +
            field("Email", d.email, { href: `mailto:${d.email}` }) +
            field("Phone", `${d.phoneCountryCode} ${d.phone}`.trim()) +
            field("Profile", d.profile, { href: d.profile })
        ) +
        section(
          "Address",
          field("Street", d.addressStreet) +
            field("Address Line 2", d.addressLine2) +
            field("City", d.addressCity) +
            field("State/Region", d.addressRegion) +
            field("Postal Code", d.addressPostal) +
            field("Country", d.addressCountry)
        ) +
        section("Cover Letter", messageBox(d.coverLetter)) +
        section("Attachments", `<ul style="margin: 0; padding-left: 20px;">${attachments.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`) +
        section("Digital Signature", d.signature ? `<div class="field"><span class="value">${esc(d.signature)}</span></div>` : ""),
      footer: `<p>This application was submitted through the HBC Group careers portal.</p><p style="margin: 4px 0 0 0; color: #9ca3af; font-size: 12px;">Application ID: ${esc(applicationId)}</p>`,
    }),
    text: lines(
      `New Job Application - ${position}`,
      "",
      "PERSONAL INFORMATION",
      kv("Name", d.name),
      kv("Email", d.email),
      kv("Phone", `${d.phoneCountryCode} ${d.phone}`.trim()),
      kv("Profile", d.profile),
      "",
      "ADDRESS",
      kv("Street", d.addressStreet),
      kv("Address Line 2", d.addressLine2),
      kv("City", d.addressCity),
      kv("State/Region", d.addressRegion),
      kv("Postal Code", d.addressPostal),
      kv("Country", d.addressCountry),
      "",
      d.coverLetter && `COVER LETTER\n${d.coverLetter}`,
      "",
      "ATTACHMENTS",
      ...attachments.map((a) => `- ${a}`),
      "",
      "DIGITAL SIGNATURE",
      d.signature,
      "",
      "---",
      `Application ID: ${applicationId}`
    ),
  };

  const step = (n: number, title: string, body: string) =>
    `<div style="margin-bottom: 15px;"><strong>${n}. ${esc(title)}</strong><br><span style="font-size: 14px; color: #6b7280;">${esc(body)}</span></div>`;

  const confirmation: Mail = {
    subject: `Application Received - ${position} at ${COMPANY}`,
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: "Application Received!",
      subtitle: `Thank you for applying to ${COMPANY}`,
      body:
        `<div class="section"><h2>Hello ${esc(d.name)}!</h2><p>We've successfully received your application for the <strong>${esc(d.position || "position")}</strong>. This email confirms that your application is now being reviewed by our HR team.</p></div>` +
        `<div class="highlight-box"><strong>Application Details:</strong><br><strong>Position:</strong> ${esc(d.position || "N/A")}<br><strong>Submitted:</strong> ${esc(submitted)}<br><strong>Application ID:</strong> ${esc(applicationId)}</div>` +
        section(
          "What Happens Next?",
          step(1, "Application Review", "Our HR team will carefully review your application and qualifications within the next 5-7 business days.") +
            step(2, "Initial Screening", "If your qualifications match our requirements, we'll contact you to schedule an initial phone or video interview.") +
            step(3, "Interview Process", "Selected candidates will be invited for in-person interviews with our team and department managers.")
        ) +
        `<div class="warning-box"><strong>Important:</strong> Please check your spam/junk folder regularly as our emails may sometimes be filtered there. Add <strong>${esc(careersEmail)}</strong> to your contacts to ensure you receive our messages.</div>` +
        section(
          "Need Help?",
          `<p>If you have any questions about your application or the position, feel free to contact our HR team:</p><p><strong>Email:</strong> <a href="mailto:${esc(careersEmail)}">${esc(careersEmail)}</a></p><p style="font-size: 13px; color: #6b7280;">Please include your Application ID in any correspondence: <strong>${esc(applicationId)}</strong></p>`
        ),
      footer: confirmationFooter(),
    }),
    text: lines(
      `APPLICATION RECEIVED - ${COMPANY.toUpperCase()}`,
      "",
      `Hello ${d.name},`,
      "",
      `Thank you for applying to ${COMPANY}!`,
      "",
      `We've successfully received your application for the ${d.position || "position"}.`,
      "",
      "APPLICATION DETAILS",
      `Position: ${d.position || "N/A"}`,
      `Submitted: ${submitted}`,
      `Application ID: ${applicationId}`,
      "",
      "WHAT HAPPENS NEXT?",
      "",
      "1. Application Review (5-7 business days)",
      "   Our HR team will carefully review your application and qualifications.",
      "",
      "2. Initial Screening",
      "   If your qualifications match our requirements, we'll contact you to schedule an initial interview.",
      "",
      "3. Interview Process",
      "   Selected candidates will be invited for in-person interviews with our team.",
      "",
      `IMPORTANT: Please check your spam/junk folder regularly. Add ${careersEmail} to your contacts.`,
      "",
      "NEED HELP?",
      `Email: ${careersEmail}`,
      `Please include your Application ID: ${applicationId}`,
      "",
      "---",
      `${COMPANY} - ${TAGLINE}`,
      "This is an automated confirmation email."
    ),
  };
  return { hr, confirmation };
}
