import { z } from "@/lib/zod";
import { text, requiredText, emailField, localeField } from "./common";

const MISSING = "Missing required fields: name and email";

export const corporateSchema = z.object({
  name: requiredText(120, MISSING),
  email: emailField(MISSING),
  company: text(160),
  phone: text(40),
  topic: text(160),
  size: text(60),
  date: text(40),
  time: text(40),
  message: text(5000, true),
  locale: localeField,
  consent: z.union([z.literal(true), z.literal("on"), z.literal("true")], {
    message: "You must agree to the privacy policy",
  }),
});
export type CorporateInput = z.output<typeof corporateSchema>;
