import { JOBS } from "./jobs";

const SITE = "https://www.hbc-engineering.com/";
const DATE_POSTED = "2026-12-07";

const dallas = {
  "@type": "PostalAddress",
  streetAddress: "4245 N Central Expy, Suite 490",
  addressLocality: "Dallas",
  addressRegion: "TX",
  postalCode: "75205",
  addressCountry: "US",
};

/** Structured data: Organization + one JobPosting per open position (Google Jobs). */
export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "HBC USA Inc.",
      alternateName: "HBC Engineering",
      url: SITE,
      logo: `${SITE}assets/img/hbc-logo.webp`,
      telephone: "+1-469-475-4604",
      email: "office@hbc-engineering.com",
      address: dallas,
      parentOrganization: {
        "@type": "Organization",
        name: "HBC GmbH",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Kapellenstraße 30",
          addressLocality: "Laakirchen",
          postalCode: "4664",
          addressCountry: "AT",
        },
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
