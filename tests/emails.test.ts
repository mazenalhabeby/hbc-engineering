import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/routing";
import { emailI18n } from "@/lib/server/i18n";
import { contactEmails } from "@/lib/server/email/contact";
import { newsletterEmails } from "@/lib/server/email/newsletter";
import { corporateEmails } from "@/lib/server/email/corporate";
import { applicationEmails } from "@/lib/server/email/apply";
import { contactSchema } from "@/lib/schemas/contact";
import { newsletterSchema } from "@/lib/schemas/newsletter";
import { corporateSchema } from "@/lib/schemas/corporate";
import { applySchema } from "@/lib/schemas/apply";
import { FOUNDED_YEAR } from "@/lib/server/email/layout";

const XSS = `<script>alert(1)</script>"><img src=x onerror=alert(2)>`;
const OFFICE = "office@hbc-engineering.com";

async function build(locale: (typeof locales)[number]) {
  const i18n = await emailI18n(locale);
  const contact = contactEmails(
    contactSchema.parse({ name: XSS, email: "v@x.de", phone: "+43 1 234", company: XSS, service: XSS, message: XSS, consent: "on", locale }),
    OFFICE,
    i18n
  );
  const newsletter = newsletterEmails(newsletterSchema.parse({ email: "v@x.de", locale }), OFFICE, i18n);
  const corporate = corporateEmails(
    corporateSchema.parse({ name: XSS, email: "v@x.de", phone: "1", topic: XSS, date: "2026-12-01", time: "10:00", message: XSS, consent: true, locale }),
    OFFICE,
    i18n
  );
  const apply = applicationEmails(
    applySchema.parse({ name: XSS, email: "v@x.de", phone: "1", profile: "https://x.com", addressStreet: XSS, coverLetter: XSS, position: "Industrial Mechanic", slug: "industrial-mechanic", signature: XSS, locale }),
    { cvName: "cv.pdf", extraNames: [XSS] },
    "careers@hbc-engineering.com",
    "industrial-mechanic-123",
    i18n,
    "Lokalisierter Titel"
  );
  return { contact, newsletter, corporate, apply };
}

describe.each(locales)("emails (%s)", (locale) => {
  it("never leaves unfilled placeholders, and never emits raw user-supplied markup in HTML", async () => {
    const all = await build(locale);
    const mails = [
      all.contact.office, all.contact.confirmation,
      all.newsletter.office, all.newsletter.confirmation,
      all.corporate.office, all.corporate.confirmation,
      all.apply.hr, all.apply.confirmation,
    ];
    for (const m of mails) {
      expect(m.subject.length).toBeGreaterThan(5);
      expect(m.html + m.text + m.subject).not.toMatch(/\{\w+\}/); // ICU placeholders
      expect(m.html).not.toContain("<script");
      expect(m.html).not.toContain("<img src=x");
      // no real tag may carry an event handler (the text may appear, but only HTML-escaped)
      expect(m.html).not.toMatch(/<[^>]*\bon\w+\s*=/i);
    }
  });

  it("escapes the visitor's name in the confirmation HTML but keeps it readable in plain text", async () => {
    const { contact } = await build(locale);
    expect(contact.confirmation.html).toContain("&lt;script&gt;");
    expect(contact.confirmation.text).toContain("<script>"); // text/plain is not interpreted as HTML
  });

  it("includes the localized tagline with the founding year", async () => {
    const { contact } = await build(locale);
    expect(contact.confirmation.text).toContain(String(FOUNDED_YEAR));
  });
});

describe("language routing of emails", () => {
  it("sends confirmations in the visitor's language but office emails in English", async () => {
    const de = await build("de");
    expect(de.contact.confirmation.subject).toBe("Wir haben Ihre Nachricht erhalten - HBC Group");
    expect(de.contact.office.subject).toMatch(/^New Contact Form:/);
    expect(de.newsletter.office.subject).toMatch(/^New Newsletter Subscription:/);
    expect(de.corporate.office.subject).toMatch(/^New Meeting Request:/);
    expect(de.apply.hr.subject).toMatch(/^New Application: Industrial Mechanic/);
  });

  it("shows the localized job title to the applicant but the English title to HR", async () => {
    const { apply } = await build("de");
    expect(apply.confirmation.subject).toContain("Lokalisierter Titel");
    expect(apply.confirmation.text).toContain("Lokalisierter Titel");
    expect(apply.hr.subject).toContain("Industrial Mechanic");
    expect(apply.hr.subject).not.toContain("Lokalisierter Titel");
  });

  it("uses the same application ID in both emails", async () => {
    const { apply } = await build("fr");
    expect(apply.hr.text).toContain("industrial-mechanic-123");
    expect(apply.confirmation.text).toContain("industrial-mechanic-123");
  });

  it("omits the call-back sentence when no phone number was given", async () => {
    const i18n = await emailI18n("en");
    const m = contactEmails(contactSchema.parse({ name: "A", email: "a@b.co", consent: "on" }), OFFICE, i18n);
    expect(m.confirmation.text).not.toMatch(/call you/);
    const withPhone = contactEmails(contactSchema.parse({ name: "A", email: "a@b.co", phone: "123", consent: "on" }), OFFICE, i18n);
    expect(withPhone.confirmation.text).toMatch(/call you at 123/);
  });
});
