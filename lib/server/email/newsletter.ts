import type { NewsletterInput } from "@/lib/schemas/newsletter";
import type { Mail } from "../mail";
import { COMPANY, TAGLINE, confirmationFooter, field, lines, officeFooter, palettes, section, shell, stamp } from "./layout";
import { esc } from "@/lib/sanitize";

export function newsletterEmails(d: NewsletterInput, officeEmail: string): { office: Mail; confirmation: Mail } {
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

  const confirmation: Mail = {
    subject: `Welcome to ${COMPANY} Newsletter`,
    html: shell({
      palette: palettes.green,
      confirmation: true,
      title: "Welcome to Our Newsletter!",
      subtitle: "Thank you for subscribing",
      body:
        section("Subscription Confirmed", `<p>You've successfully subscribed to ${COMPANY}'s newsletter. We're excited to keep you updated with our latest news, insights, and innovations in engineering.</p>`) +
        `<div class="highlight-box"><strong>What to Expect:</strong><br>You'll receive periodic updates about our projects, industry insights, company news, and exclusive content delivered straight to your inbox.</div>` +
        section("Stay Connected", `<p>In the meantime, feel free to explore our website or reach out to us if you have any questions.</p><p><strong>Email:</strong> <a href="mailto:${esc(officeEmail)}">${esc(officeEmail)}</a></p>`),
      footer: confirmationFooter("You're receiving this email because you subscribed to our newsletter at hbc-engineering.com"),
    }),
    text: lines(
      `NEWSLETTER SUBSCRIPTION CONFIRMED - ${COMPANY.toUpperCase()}`,
      "",
      "Welcome!",
      "",
      `You've successfully subscribed to ${COMPANY}'s newsletter. We're excited to keep you updated with our latest news, insights, and innovations in engineering.`,
      "",
      "WHAT TO EXPECT",
      "You'll receive periodic updates about our projects, industry insights, company news, and exclusive content delivered straight to your inbox.",
      "",
      "STAY CONNECTED",
      `Email: ${officeEmail}`,
      "",
      "---",
      `${COMPANY} - ${TAGLINE}`,
      "You're receiving this email because you subscribed to our newsletter at hbc-engineering.com"
    ),
  };
  return { office, confirmation };
}
