import { AT_ENTITY, EMAIL, PHONE_INTL, US_ENTITY, postalAddress } from "@/lib/company";
import { SITE_URL } from "@/lib/seo";
import { JOBS } from "./jobs";

const SITE = `${SITE_URL}/`;
const DATE_POSTED = "2026-12-07";

const dallas = postalAddress(US_ENTITY);

/** Structured data: Organization + one JobPosting per open position (Google Jobs). */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: US_ENTITY.name,
      alternateName: "HBC Engineering",
      url: SITE,
      logo: `${SITE}assets/img/hbc-logo.webp`,
      telephone: PHONE_INTL,
      email: EMAIL,
      address: dallas,
      parentOrganization: {
        "@type": "Organization",
        name: AT_ENTITY.name,
        address: postalAddress(AT_ENTITY),
      },
      areaServed: "US",
      sameAs: ["https://www.hbcfield.com"],
      "@id": `${SITE}#org`,
    },
    ...JOBS.map((job) => ({
      "@type": "JobPosting",
      title: job.title,
      description: `<p>${job.seoSummary ?? job.summary}</p>`,
      datePosted: DATE_POSTED,
      employmentType: "FULL_TIME",
      hiringOrganization: { "@id": `${SITE}#org` },
      jobLocation: { "@type": "Place", address: dallas },
      directApply: false,
    })),
  ],
};

/** Serialises JSON-LD safely for a <script> tag (no "</script>" break-out). */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
