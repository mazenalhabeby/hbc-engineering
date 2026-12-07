import { z } from "@/lib/zod";
import { safeUrl } from "@/lib/sanitize";
import { text, requiredText, emailField, localeField } from "./common";

export const applySchema = z.object({
  name: requiredText(120, "Missing required fields: name, email, or phone"),
  email: emailField("Missing required fields: name, email, or phone"),
  phoneCountryCode: text(8),
  phone: requiredText(40, "Missing required fields: name, email, or phone"),
  profile: text(500).transform(safeUrl),
  addressStreet: text(200),
  addressLine2: text(200),
  addressCity: text(100),
  addressRegion: text(100),
  addressPostal: text(20),
  addressCountry: text(100),
  coverLetter: text(5000, true),
  position: text(160),
  slug: text(80).transform((v) => v.replace(/[^a-z0-9-]/gi, "")),
  signature: text(160),
  locale: localeField,
});
export type ApplyInput = z.output<typeof applySchema>;

const MB = 1024 * 1024;
export const MAX_FILE_BYTES = 10 * MB;
export const MAX_EXTRA_FILES = 5;
/**
 * All files together. The files go out as one email to HR, base64 grows them by about 37%, and our
 * mail service (Amazon SES) refuses messages over 40MB after encoding: 25MB of files is about 36MB.
 */
export const MAX_TOTAL_FILE_BYTES = 25 * MB;
/** Largest request /api/apply reads: the files plus room for the text fields and multipart framing. */
export const MAX_APPLY_REQUEST_BYTES = MAX_TOTAL_FILE_BYTES + 1 * MB;
export const CV_EXTENSIONS = ["pdf", "doc", "docx"];
export const EXTRA_EXTENSIONS = ["pdf", "doc", "docx", "png", "jpg", "jpeg", "zip"];

const extOf = (f: File) => f.name.split(".").pop()?.toLowerCase() ?? "";
const fileProblem = (f: File, allowed: string[]) =>
  !allowed.includes(extOf(f))
    ? `File type not allowed: .${extOf(f)}`
    : f.size > MAX_FILE_BYTES
      ? "Each file must be 10MB or less"
      : null;

export const totalBytes = (files: File[]) => files.reduce((n, f) => n + f.size, 0);

/** Validate the uploaded CV and extra files. Usable in the browser and on the server. */
export function validateApplicationFiles(
  cv: unknown,
  extras: unknown[]
): { error: string } | { cv: File; extras: File[] } {
  if (!(cv instanceof File) || cv.size === 0) return { error: "CV is required" };
  const files = extras.filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_EXTRA_FILES) {
    return { error: `Up to ${MAX_EXTRA_FILES} additional files are allowed` };
  }
  const problem =
    fileProblem(cv, CV_EXTENSIONS) ?? files.map((f) => fileProblem(f, EXTRA_EXTENSIONS)).find(Boolean);
  if (problem) return { error: problem };
  if (totalBytes([cv, ...files]) > MAX_TOTAL_FILE_BYTES) return { error: "All files together must be 25MB or less" };
  return { cv, extras: files };
}
