import { z } from "@/lib/zod";
import { clean, isEmail } from "@/lib/sanitize";
import { defaultLocale, locales, type Locale } from "@/i18n/routing";

/** Optional text field: missing -> "", control characters stripped, length capped. */
export const text = (max: number, multiline = false) =>
  z.string().default("").transform((v) => clean(v, max, multiline));

/** Required text field. */
export const requiredText = (max: number, message: string, multiline = false) =>
  text(max, multiline).pipe(z.string().min(1, message));

/** Required, normalised (trimmed + lowercased) and format-checked email. */
export const emailField = (missing = "Email is required") =>
  z
    .string()
    .default("")
    .transform((v) => clean(v, 254).toLowerCase())
    .pipe(z.string().min(1, missing).refine(isEmail, "Please enter a valid email address"));

/** Visitor language (decides the language of the confirmation email); unknown values fall back to the default. */
export const localeField = z
  .string()
  .default(defaultLocale)
  .transform((v): Locale => ((locales as readonly string[]).includes(v) ? (v as Locale) : defaultLocale));

/** Field name Cloudflare Turnstile uses for its token. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

/** Turn FormData into a plain object (text fields as strings, files kept as File). */
export function formDataToObject(fd: FormData): Record<string, FormDataEntryValue> {
  const out: Record<string, FormDataEntryValue> = {};
  for (const [k, v] of fd.entries()) if (!(k in out)) out[k] = v;
  return out;
}
