import type { NewsletterInput } from "@/lib/schemas/newsletter";
import type { Mail } from "../mail";
import type { EmailI18n } from "../i18n";
import { COMPANY, FOUNDED_YEAR, confirmationFooter, field, lines, officeFooter, palettes, section, shell, stamp } from "./layout";
import { esc } from "@/lib/sanitize";

export function newsletterEmails(d: NewsletterInput, officeEmail: string, { t, locale }: EmailI18n): { office: Mail; confirmation: Mail } {
  const office: Mail = {
    subject: `New Newsletter Subscription: ${d.email}`,
    html: shell({
      palette: palettes.slate,
      title: "New Newsletter Subscription",
      subtitle: "From HBC Group Website",
      body:
        section("Subscriber Email", field("Email", d.email, { href: `mailto:${d.email}` })) +
        section("Next Steps", "<p>Add this email address to your newsletter distribution list or CRM system.</p>"),
      footer: officeFooter("This subscription was submitted through the HBC Group website footer.", "Subscription Time"),
    }),
    text: lines(
      "New Newsletter Subscription",
      "",
      "SUBSCRIBER EMAIL",
      d.email,
      "",
      "NEXT STEPS",
      "Add this email address to your newsletter distribution list or CRM system.",
      "",
      "---",
      `Subscription Time: ${stamp()}`
    ),
  };

  const tagline = t("common.tagline", { year: FOUNDED_YEAR });
  const confirmation: Mail = {
    subject: t("newsletter.subject"),
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: t("newsletter.title"),
      subtitle: t("newsletter.subtitle"),
      body:
        section(t("newsletter.confirmedTitle"), `<p>${t("newsletter.confirmedBody")}</p>`) +
        `<div class="highlight-box"><strong>${t("newsletter.expectTitle")}</strong><br>${t("newsletter.expectBody")}</div>` +
        section(
          t("newsletter.connectedTitle"),
          `<p>${t("newsletter.connectedBody")}</p><p><strong>${t("common.emailLabel")}:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`
        ),
      footer: confirmationFooter(t("newsletter.footer"), tagline),
    }),
    text: lines(
      `${t("newsletter.confirmedTitle").toLocaleUpperCase(locale)} - ${COMPANY.toUpperCase()}`,
      "",
      t("newsletter.welcome"),
      "",
      t("newsletter.confirmedBody"),
      "",
      t("newsletter.expectTitle").toLocaleUpperCase(locale),
      t("newsletter.expectBody"),
      "",
      t("newsletter.connectedTitle").toLocaleUpperCase(locale),
      `${t("common.emailLabel")}: ${officeEmail}`,
      "",
      "---",
      `${COMPANY} - ${tagline}`,
      t("newsletter.footer")
    ),
  };
  return { office, confirmation };
}
