import { z } from "zod";
import { emailField } from "./common";

export const newsletterSchema = z.object({
  email: emailField("Email is required"),
});
export type NewsletterInput = z.output<typeof newsletterSchema>;
