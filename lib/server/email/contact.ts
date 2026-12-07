import { esc } from "@/lib/sanitize";
import type { ContactInput } from "@/lib/schemas/contact";
import type { Mail } from "../mail";
import type { EmailI18n } from "../i18n";
import { COMPANY, FOUNDED_YEAR, confirmationFooter, field, kv, lines, messageBox, officeFooter, palettes, section, shell, stamp, strong } from "./layout";

/** Fields both forms share; the homepage quote form adds request type and number of sites. */
export type ContactMailInput = Omit<ContactInput, "consent"> & { requestType?: string; sites?: string };

export function contactEmails(d: ContactMailInput, officeEmail: string, { t, locale }: EmailI18n): { office: Mail; confirmation: Mail } {
  const quote = !!d.requestType;
  const office: Mail = {
    subject: quote
      ? `New Quote Request: ${d.requestType} - ${d.company || d.name}`
      : `New Contact Form: ${d.service || "General Inquiry"} - ${d.name}`,
    html: shell({
      palette: palettes.slate,
      title: quote ? "New Quote Request" : "New Contact Form Submission",
      subtitle: "From HBC Group Website",
      body:
        section(
          "Contact Information",
          field("Name", d.name) +
            field("Company", d.company) +
            field("Email", d.email, { href: `mailto:${d.email}` }) +
            field("Phone", d.phone, { href: `tel:${d.phone}` })
        ) +
        (quote ? section("Request", field("Request type", d.requestType ?? "") + field("Number of sites", d.sites ?? "")) : "") +
        section("Service Interest", d.service ? `<span class="badge">${esc(d.service)}</span>` : "") +
        section("Message", messageBox(d.message)),
      footer: officeFooter("This inquiry was submitted through the HBC Group contact form."),
    }),
    text: lines(
      quote ? "New Quote Request" : "New Contact Form Submission",
      "",
      "CONTACT INFORMATION",
      kv("Name", d.name),
      kv("Company", d.company),
      kv("Email", d.email),
      kv("Phone", d.phone),
      "",
      quote && `REQUEST\n${kv("Request type", d.requestType ?? "")}\n${kv("Number of sites", d.sites ?? "")}`,
      quote && "",
      d.service && `SERVICE INTEREST\n${d.service}`,
      "",
      d.message && `MESSAGE\n${d.message}`,
      "",
      "---",
      `Submission Time: ${stamp()}`
    ),
  };

  const callHtml = d.phone ? t("common.callSuffix", { phone: strong(d.phone) }) : "";
  const callText = d.phone ? t("common.callSuffix", { phone: d.phone }) : "";
  const tagline = t("common.tagline", { year: FOUNDED_YEAR });
  const confirmation: Mail = {
    subject: t("contact.subject"),
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: t("contact.title"),
      subtitle: t("contact.subtitle"),
      body:
        `<div class="section"><h2>${t("common.hello", { name: esc(d.name) })}</h2><p>${t("contact.intro")}</p></div>` +
        `<div class="highlight-box"><strong>${t("common.whatsNext")}</strong><br>${t("contact.next", { email: strong(d.email), callSuffix: callHtml })}</div>` +
        section(
          t("common.urgentTitle"),
          `<p>${t("common.urgentBody")}</p><p><strong>${t("common.emailLabel")}:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`
        ),
      footer: confirmationFooter(t("common.automated"), tagline),
    }),
    text: lines(
      `${t("contact.title").toLocaleUpperCase(locale)} - ${COMPANY.toUpperCase()}`,
      "",
      t("common.hello", { name: d.name }),
      "",
      t("contact.subtitle"),
      "",
      t("contact.intro"),
      "",
      t("common.whatsNext").toLocaleUpperCase(locale),
      t("contact.next", { email: d.email, callSuffix: callText }),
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
