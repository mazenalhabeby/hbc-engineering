import type { Metadata } from "next";
import LegalPage, { LegalContact } from "@/components/legal/LegalPage";
import { EMAIL, EMAIL_HREF } from "@/lib/company";

export const metadata: Metadata = {
  title: "Privacy Policy | HBC Engineering",
  description: "Privacy Policy of HBC USA Inc., Dallas, Texas.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="December 7, 2026">
      <p>
        This Privacy Policy explains how HBC USA Inc. (&quot;HBC&quot;, &quot;we&quot;, &quot;us&quot;) collects, uses
        and protects personal information when you visit hbc-engineering.com (the &quot;Site&quot;), contact us, request
        a proposal or apply for a job. HBC USA Inc. is the U.S. member of the HBC Group, whose European entity is HBC GmbH
        in Laakirchen, Austria.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Information you give us:</strong> name, company, email address, phone number, the service you are
          interested in, number of sites, and the details you write in our contact or quote form.
        </li>
        <li>
          <strong>Job applications:</strong> your resume and any information you send us by email when you apply for a
          position.
        </li>
        <li>
          <strong>Technical information:</strong> IP address, browser type, device information and pages visited,
          collected automatically by our hosting provider for security and operation of the Site.
        </li>
        <li>
          <strong>Cookies:</strong> see Section 6.
        </li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To respond to your inquiry, prepare proposals and provide our services.</li>
        <li>To evaluate job applications and communicate with applicants.</li>
        <li>To operate, secure and improve the Site.</li>
        <li>To comply with legal obligations and protect our rights.</li>
      </ul>
      <p>We do not sell your personal information, and we do not use it for targeted advertising.</p>

      <h2>3. How we share information</h2>
      <p>
        We share personal information only with service providers who help us run our business (for example website
        hosting, email delivery and our field service platform HBC Field), within the HBC Group (HBC USA Inc. and HBC
        GmbH) where needed to handle your request, or when required by law. Service providers may only use the
        information to perform services for us.
      </p>

      <h2>4. Data retention</h2>
      <p>
        We keep inquiry and customer data as long as needed for the purpose it was collected and to meet legal,
        accounting or reporting requirements. Applicant data is kept for up to two years unless you ask us to delete it
        sooner.
      </p>

      <h2>5. Security</h2>
      <p>
        We use reasonable administrative, technical and physical safeguards to protect personal information. No method
        of transmission over the internet is completely secure, so we cannot guarantee absolute security.
      </p>

      <h2>6. Cookies</h2>
      <p>
        The Site uses only cookies that are strictly necessary for it to work, plus a record of your cookie choice. If we
        add analytics cookies in the future, they will only be set after you click &quot;Accept&quot; in our cookie
        banner. You can change your choice at any time by clearing your browser cookies or local storage for this Site.
      </p>

      <h2>7. Your privacy rights</h2>
      <p>
        <strong>Texas residents.</strong> Under the Texas Data Privacy and Security Act, you may have the right to
        confirm whether we process your personal data, to access, correct and delete it, to obtain a portable copy, and
        to opt out of the sale of personal data, targeted advertising and certain profiling. If we decline your request,
        you may appeal our decision by replying to our response; if you are not satisfied with the appeal, you may
        contact the Texas Attorney General.
      </p>
      <p>
        <strong>Residents of other U.S. states</strong> may have similar rights under their state laws.
      </p>
      <p>
        <strong>Visitors from the European Economic Area, the UK or Switzerland.</strong> We process your data to answer
        your request and take steps before entering into a contract, based on our legitimate interests, or with your
        consent. You have the right to access, rectification, erasure, restriction, data portability and objection, to
        withdraw consent at any time, and to lodge a complaint with a supervisory authority.
      </p>
      <p>
        To exercise any of these rights, email <a href={EMAIL_HREF}>{EMAIL}</a>{" "}
        with the subject &quot;Privacy Request&quot;. We will verify your request and respond within the time required by
        law. We will not discriminate against you for exercising your rights.
      </p>

      <h2>8. International transfers</h2>
      <p>
        Because the HBC Group operates in the United States and Europe, your information may be transferred between
        these regions. Where required, we use appropriate safeguards for such transfers.
      </p>

      <h2>9. Children</h2>
      <p>
        The Site is intended for business users and is not directed to children under 13. We do not knowingly collect
        personal information from children.
      </p>

      <h2>10. Third-party links</h2>
      <p>
        The Site links to other websites, including hbcfield.com and app stores. Their privacy practices are governed by
        their own policies.
      </p>

      <h2>11. Changes to this policy</h2>
      <p>
        We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date above shows when it was
        last changed.
      </p>

      <h2>12. Contact us</h2>
      <LegalContact />
    </LegalPage>
  );
}
