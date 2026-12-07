import { z } from "@/lib/zod";
import { emailField, localeField } from "./common";

export const newsletterSchema = z.object({
  email: emailField("Email is required"),
  locale: localeField,
});
export type NewsletterInput = z.output<typeof newsletterSchema>;
