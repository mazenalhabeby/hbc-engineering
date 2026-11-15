import { esc } from "@/lib/sanitize";
import type { CorporateInput } from "@/lib/schemas/corporate";
import type { Mail } from "../mail";
import type { EmailI18n } from "../i18n";
import { COMPANY, FOUNDED_YEAR, confirmationFooter, field, kv, lines, messageBox, officeFooter, palettes, section, shell, stamp, strong } from "./layout";

export function corporateEmails(d: CorporateInput, officeEmail: string, { t, locale }: EmailI18n): { office: Mail; confirmation: Mail } {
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
  const callHtml = d.phone ? t("common.callSuffix", { phone: strong(d.phone) }) : "";
  const callText = d.phone ? t("common.callSuffix", { phone: d.phone }) : "";
  const tagline = t("common.tagline", { year: FOUNDED_YEAR });
  const confirmation: Mail = {
    subject: t("corporate.subject"),
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: t("corporate.title"),
      subtitle: t("corporate.subtitle"),
      body:
        `<div class="section"><h2>${t("common.hello", { name: esc(d.name) })}</h2><p>${t("corporate.intro")}</p></div>` +
        `<div class="highlight-box"><strong>${t("common.whatsNext")}</strong><br>${t("corporate.next", { email: strong(d.email), callSuffix: callHtml })}</div>` +
        (requested
          ? section(
              t("corporate.requestedTitle"),
              `<p><strong>${t("corporate.date")}:</strong> ${esc(d.date)}</p><p><strong>${t("corporate.time")}:</strong> ${esc(d.time)}</p><p style="font-size: 14px; color: #6b7280;">${t("corporate.requestedNote")}</p>`
            )
          : "") +
        section(
          t("common.urgentTitle"),
          `<p>${t("common.urgentBody")}</p><p><strong>${t("common.emailLabel")}:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`
        ),
      footer: confirmationFooter(t("common.automated"), tagline),
    }),
    text: lines(
      `${t("corporate.title").toLocaleUpperCase(locale)} - ${COMPANY.toUpperCase()}`,
      "",
      t("common.hello", { name: d.name }),
      "",
      t("corporate.textIntro"),
      "",
      t("corporate.intro"),
      "",
      t("common.whatsNext").toLocaleUpperCase(locale),
      t("corporate.next", { email: d.email, callSuffix: callText }),
      "",
      requested &&
        `${t("corporate.requestedTitle").toLocaleUpperCase(locale)}\n${t("corporate.date")}: ${d.date}\n${t("corporate.time")}: ${d.time}\n\n${t("corporate.requestedNote")}`,
      "",
      t("common.urgentTitle").toLocaleUpperCase(locale),
      `${t("common.emailLabel")}: ${officeEmail}`,
      "",
      "---",
      `${COMPANY} - ${tagline}`,
      t("common.automatedShort")
    ),
  };
  return { office, confirmation };
}
