// Options of the homepage quote form, shared by the form (browser) and the server schema.
// Kept free of zod so the form does not pull the validator into the browser bundle.
export const REQUEST_TYPES = ["Proposal / RFQ", "Executive briefing (30 min)", "Master service agreement", "Emergency service"] as const;
export const SITES = ["1", "2–5", "6–20", "20+"] as const;
export const SERVICES = [
  "Engineering & New Build",
  "Industrial Maintenance",
  "Plant Relocation",
  "Fire Protection",
  "Smart Buildings & Energy",
  "IT & Automation",
  "Emergency Service",
] as const;
