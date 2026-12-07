import { z } from "@/lib/zod";
import { text, requiredText, emailField, localeField } from "./common";

const MISSING = "Missing required fields: name and email";

export const contactSchema = z.object({
  name: requiredText(120, MISSING),
  company: text(160),
  email: emailField(MISSING),
  phone: text(40),
  service: text(120),
  message: text(5000, true),
  locale: localeField,
  consent: z.literal("on", { message: "You must agree to be contacted" }),
});
export type ContactInput = z.output<typeof contactSchema>;
