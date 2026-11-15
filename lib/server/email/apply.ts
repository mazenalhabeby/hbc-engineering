import { esc } from "@/lib/sanitize";
import type { ApplyInput } from "@/lib/schemas/apply";
import type { Mail } from "../mail";
import type { EmailI18n } from "../i18n";
import { COMPANY, FOUNDED_YEAR, confirmationFooter, field, kv, lines, messageBox, palettes, section, shell, strong } from "./layout";

type Files = { cvName: string; extraNames: string[] };

export function applicationEmails(
  d: ApplyInput,
  files: Files,
  careersEmail: string,
  applicationId: string,
  { t, locale }: EmailI18n,
  /** Job title in the applicant's language (HR emails keep the English title) */
  positionLocal: string
): { hr: Mail; confirmation: Mail } {
  const position = d.position || "Position";
  const attachments = [`${files.cvName} (CV)`, ...files.extraNames];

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

  const submittedLocal = new Date().toLocaleDateString(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const tagline = t("common.tagline", { year: FOUNDED_YEAR });
  const positionName = positionLocal || t("apply.positionFallback");
  const step = (n: number, title: string, body: string) =>
    `<div style="margin-bottom: 15px;"><strong>${n}. ${esc(title)}</strong><br><span style="font-size: 14px; color: #6b7280;">${esc(body)}</span></div>`;

  const confirmation: Mail = {
    subject: t("apply.subject", { position: positionLocal || t("apply.positionDefault") }),
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: t("apply.title"),
      subtitle: t("apply.subtitle"),
      body:
        `<div class="section"><h2>${t("common.hello", { name: esc(d.name) })}</h2><p>${t("apply.intro", { position: strong(positionName) })}</p></div>` +
        `<div class="highlight-box"><strong>${t("apply.detailsTitle")}:</strong><br><strong>${t("apply.position")}:</strong> ${esc(positionLocal || t("apply.positionNA"))}<br><strong>${t("apply.submitted")}:</strong> ${esc(submittedLocal)}<br><strong>${t("apply.id")}:</strong> ${esc(applicationId)}</div>` +
        section(
          t("apply.nextTitle"),
          step(1, t("apply.step1Title"), t("apply.step1Body")) +
            step(2, t("apply.step2Title"), t("apply.step2Body")) +
            step(3, t("apply.step3Title"), t("apply.step3Body"))
        ) +
        `<div class="warning-box"><strong>${t("apply.important")}</strong> ${t("apply.spam", { email: strong(careersEmail) })}</div>` +
        section(
          t("apply.helpTitle"),
          `<p>${t("apply.helpBody")}</p><p><strong>${t("common.emailLabel")}:</strong> <a href="mailto:${esc(careersEmail)}">${esc(careersEmail)}</a></p><p style="font-size: 13px; color: #6b7280;">${t("apply.idNote")} <strong>${esc(applicationId)}</strong></p>`
        ),
      footer: confirmationFooter(t("common.automated"), tagline),
    }),
    text: lines(
      `${t("apply.title").toLocaleUpperCase(locale)} - ${COMPANY.toUpperCase()}`,
      "",
      t("common.hello", { name: d.name }),
      "",
      t("apply.subtitle"),
      "",
      t("apply.intro", { position: positionName }),
      "",
      t("apply.detailsTitle").toLocaleUpperCase(locale),
      `${t("apply.position")}: ${positionLocal || t("apply.positionNA")}`,
      `${t("apply.submitted")}: ${submittedLocal}`,
      `${t("apply.id")}: ${applicationId}`,
      "",
      t("apply.nextTitle").toLocaleUpperCase(locale),
      "",
      `1. ${t("apply.step1Title")}`,
      `   ${t("apply.step1Body")}`,
      "",
      `2. ${t("apply.step2Title")}`,
      `   ${t("apply.step2Body")}`,
      "",
      `3. ${t("apply.step3Title")}`,
      `   ${t("apply.step3Body")}`,
      "",
      `${t("apply.important").toLocaleUpperCase(locale)} ${t("apply.spam", { email: careersEmail })}`,
      "",
      t("apply.helpTitle").toLocaleUpperCase(locale),
      `${t("common.emailLabel")}: ${careersEmail}`,
      `${t("apply.idNote")} ${applicationId}`,
      "",
      "---",
      `${COMPANY} - ${tagline}`,
      t("common.automatedShort")
    ),
  };
  return { hr, confirmation };
}
