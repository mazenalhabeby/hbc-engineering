import { z } from "@/lib/zod";
import { text, requiredText, emailField, localeField } from "./common";

import { REQUEST_TYPES, SERVICES, SITES } from "@/lib/quoteOptions";

export { REQUEST_TYPES, SERVICES, SITES };

/** Value must be one of `options`; a missing value falls back to the first option (the form's default). */
const oneOf = <T extends readonly [string, ...string[]]>(options: T, label: string) =>
  z
    .string()
    .default(options[0])
    .transform((v) => v.trim())
    .pipe(z.enum(options, { message: `Please choose a valid ${label}` }));

const required = (label: string) => `${label} is required`;

/** Homepage quote / proposal request. Required fields match the form's `required` attributes. */
export const quoteSchema = z.object({
  name: requiredText(120, required("Name")),
  company: requiredText(160, required("Company")),
  email: emailField(required("Email")),
  phone: requiredText(40, required("Phone")),
  requestType: oneOf(REQUEST_TYPES, "request type"),
  sites: oneOf(SITES, "number of sites"),
  service: oneOf(SERVICES, "service"),
  message: text(5000, true),
  locale: localeField,
});
export type QuoteInput = z.output<typeof quoteSchema>;

/** The quote form is the only form that sends `requestType`. */
export const isQuote = (input: Record<string, unknown>) => "requestType" in input;
