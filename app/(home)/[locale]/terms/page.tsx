import type { Metadata } from "next";
import LegalPage, { LegalContact } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Use | HBC Engineering",
  description: "Terms of Use of HBC USA Inc., Dallas, Texas.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="December 7, 2026">
      <p>
        These Terms of Use govern your use of hbc-engineering.com (the &quot;Site&quot;), operated by HBC USA Inc.
        (&quot;HBC&quot;, &quot;we&quot;, &quot;us&quot;). By using the Site, you agree to these Terms. If you do not
        agree, please do not use the Site.
      </p>

      <h2>1. Use of the Site</h2>
      <p>
        You may use the Site for lawful purposes only, to learn about our services and to contact us. You agree not to
        interfere with the Site&apos;s operation, attempt to gain unauthorized access, or submit false, misleading or
        harmful content through our forms.
      </p>

      <h2>2. Information on the Site</h2>
      <p>
        Content on the Site is provided for general information about HBC and its services. It does not constitute an
        offer, quote or contractual commitment. Any services are provided only under a separate written proposal,
        purchase order or service agreement, whose terms govern over these Terms.
      </p>

      <h2>3. Intellectual property</h2>
      <p>
        The Site and its content, including the HBC and HBC Field names and logos, text, images, videos and design, are
        owned by HBC or its licensors and are protected by intellectual property laws. You may not copy, modify,
        distribute or use them without our prior written permission, except for viewing and printing pages for your own
        internal business use.
      </p>

      <h2>4. Job postings</h2>
      <p>
        Job postings on the Site describe current openings and may be changed or withdrawn at any time. They do not
        create an offer of employment. HBC USA Inc. is an Equal Opportunity Employer.
      </p>

      <h2>5. Third-party links</h2>
      <p>
        The Site may link to third-party websites, including hbcfield.com, Apple App Store and Google Play. We are not
        responsible for the content, policies or practices of those websites.
      </p>

      <h2>6. Disclaimer of warranties</h2>
      <p>
        THE SITE IS PROVIDED &quot;AS IS&quot; AND &quot;AS AVAILABLE&quot;, WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR
        IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NON-INFRINGEMENT. WE DO NOT
        WARRANT THAT THE SITE WILL BE UNINTERRUPTED, ERROR-FREE OR FREE OF HARMFUL COMPONENTS.
      </p>

      <h2>7. Limitation of liability</h2>
      <p>
        TO THE FULLEST EXTENT PERMITTED BY LAW, HBC AND ITS AFFILIATES WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL,
        SPECIAL, CONSEQUENTIAL OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF THE SITE. THIS SECTION DOES NOT LIMIT
        LIABILITY UNDER ANY SEPARATE SERVICE AGREEMENT.
      </p>

      <h2>8. Governing law</h2>
      <p>
        These Terms are governed by the laws of the State of Texas, without regard to its conflict-of-law rules. Any
        dispute arising from these Terms or the Site will be brought exclusively in the state or federal courts located
        in Dallas County, Texas.
      </p>

      <h2>9. Changes</h2>
      <p>
        We may update these Terms from time to time. Continued use of the Site after changes means you accept the
        updated Terms.
      </p>

      <h2>10. Contact</h2>
      <LegalContact />
    </LegalPage>
  );
}
