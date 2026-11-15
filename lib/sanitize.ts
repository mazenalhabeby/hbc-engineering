// Pure string helpers shared by the browser and the server (no Next.js imports).

/** Escape a value for safe interpolation into HTML (text nodes and quoted attributes). */
export function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Clean a user-supplied string: coerce to string, drop control characters
 * (keeping newlines/tabs only when `multiline`), trim, and cap the length.
 * Single-line values can never contain CR/LF, so they are safe in email headers.
 */
export function clean(value: unknown, max: number, multiline = false): string {
  if (typeof value !== "string") return "";
  const stripped = value.replace(multiline ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, " ");
  return stripped.trim().slice(0, max);
}

const EMAIL_RE = /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/;
export function isEmail(value: string): boolean {
  return value.length <= 254 && EMAIL_RE.test(value);
}

/** Only allow http(s) URLs (blocks javascript:, data:, etc.). Returns "" if invalid. */
export function safeUrl(value: string): string {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString().slice(0, 500) : "";
  } catch {
    return "";
  }
}
