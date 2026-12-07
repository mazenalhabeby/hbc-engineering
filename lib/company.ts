// Company contact data of the 2026 site: one place for phone, email and addresses.
// Used by the homepage, the legal pages and the JSON-LD (keep the strings exactly as displayed).

export const PHONE = "+1 (469) 475-4604";
export const PHONE_HREF = "tel:+14694754604";
/** Same number in the international format schema.org prefers. */
export const PHONE_INTL = "+1-469-475-4604";

export const EMAIL = "office@hbc-engineering.com";
export const EMAIL_HREF = `mailto:${EMAIL}`;

/** Sender of the site's automatic mail: the domain verified in Amazon SES (eu-central-1). No inbox; replies go to EMAIL. */
export const MAIL_SENDER = "noreply@mail.hbc-engineering.com";

type Entity = {
  name: string;
  street: string;
  city: string;
  region?: string;
  postalCode: string;
  country: string;
  countryCode: string;
  /** The address as printed on the site, line by line. */
  lines: readonly [string, string];
};

export const US_ENTITY: Entity = {
  name: "HBC USA Inc.",
  street: "4245 N Central Expy, Suite 490",
  city: "Dallas",
  region: "TX",
  postalCode: "75205",
  country: "USA",
  countryCode: "US",
  lines: ["4245 N Central Expy, Suite 490", "Dallas, TX 75205, USA"],
};

export const AT_ENTITY: Entity = {
  name: "HBC GmbH",
  street: "Kapellenstraße 30",
  city: "Laakirchen",
  postalCode: "4664",
  country: "Austria",
  countryCode: "AT",
  lines: ["Kapellenstraße 30", "4664 Laakirchen, Austria"],
};

/** schema.org PostalAddress for an entity. */
export const postalAddress = (e: Entity) => ({
  "@type": "PostalAddress",
  streetAddress: e.street,
  addressLocality: e.city,
  ...(e.region ? { addressRegion: e.region } : {}),
  postalCode: e.postalCode,
  addressCountry: e.countryCode,
});
