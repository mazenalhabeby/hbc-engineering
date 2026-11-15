import { esc } from "@/lib/sanitize";

export const COMPANY = "HBC Group";
/** Used in the footer tagline ("Engineering Excellence Since {year}"): change it here. */
export const FOUNDED_YEAR = 1994;

export const strong = (s: string) => `<strong>${esc(s)}</strong>`;

export const stamp = () =>
  new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" });

type Palette = { from: string; to: string; accent: string };
export const palettes = {
  slate: { from: "#0f172a", to: "#334155", accent: "#0f172a" },
  violet: { from: "#667eea", to: "#764ba2", accent: "#667eea" },
  blue: { from: "#066eb0", to: "#3da2dc", accent: "#066eb0" },
  green: { from: "#10b981", to: "#059669", accent: "#10b981" },
} satisfies Record<string, Palette>;

const css = (p: Palette, centered: boolean) => `
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
  .header { background: linear-gradient(135deg, ${p.from} 0%, ${p.to} 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0;${centered ? " text-align: center;" : ""} }
  .header h1 { margin: 0; font-size: ${centered ? 28 : 24}px; }
  .checkmark { font-size: 48px; margin-bottom: 10px; }
  .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
  .section { background: white; padding: 20px; margin-bottom: 20px; border-radius: 8px; border: 1px solid #e5e7eb; }
  .section h2 { margin-top: 0; color: #1f2937; font-size: 18px; border-bottom: 2px solid ${p.accent}; padding-bottom: 8px; }
  .field { margin-bottom: 12px; }
  .label { font-weight: 600; color: #4b5563; display: inline-block; min-width: 140px; }
  .value { color: #1f2937; }
  .badge { background: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 12px; display: inline-block; font-size: 14px; font-weight: 500; }
  .message-box { background: #f3f4f6; padding: 15px; border-radius: 6px; border-left: 4px solid ${p.accent}; margin-top: 10px; white-space: pre-wrap; }
  .highlight-box { background: #ecfdf5; border-left: 4px solid ${p.accent}; padding: 15px; border-radius: 4px; margin: 15px 0; }
  .warning-box { background: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 4px; margin: 15px 0; }
  .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
  .footer small { display: block; margin-top: 15px; font-size: 12px; color: #9ca3af; }
`;

type Shell = {
  palette: Palette;
  title: string;
  subtitle: string;
  body: string;
  footer: string;
  /** Centered header with a check mark: used for confirmation emails. */
  confirmation?: boolean;
};

export function shell(o: Shell): string {
  const centered = !!o.confirmation;
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>${css(o.palette, centered)}</style></head>
<body>
  <div class="container">
    <div class="header">
      ${centered ? '<div class="checkmark">&#10003;</div>' : ""}
      <h1>${esc(o.title)}</h1>
      <p style="margin: 8px 0 0 0; opacity: 0.9;">${esc(o.subtitle)}</p>
    </div>
    <div class="content">${o.body}</div>
    <div class="footer">${o.footer}</div>
  </div>
</body>
</html>`;
}

/** Footer for emails sent to the office. */
export const officeFooter = (what: string, label = "Submission Time") =>
  `<p>${esc(what)}</p><p style="margin: 4px 0 0 0; color: #9ca3af; font-size: 12px;">${label}: ${esc(stamp())}</p>`;

/** Footer for automated confirmations sent to the visitor. */
export const confirmationFooter = (note: string, tagline: string) =>
  `<p><strong>${COMPANY}</strong></p><p>${esc(tagline)}</p><small>${esc(note)}</small>`;

/** A labelled value row. Returns "" when the value is empty. */
export function field(label: string, value: string, opts: { href?: string; badge?: boolean } = {}): string {
  if (!value) return "";
  const v = esc(value);
  const inner = opts.href ? `<a href="${esc(opts.href)}">${v}</a>` : v;
  return `<div class="field"><span class="label">${esc(label)}:</span> <span class="${opts.badge ? "badge" : "value"}">${inner}</span></div>`;
}

/** A white card with a heading. Returns "" when the content is empty. */
export const section = (title: string, inner: string, cls = "section"): string =>
  inner.trim() ? `<div class="${cls}"><h2>${esc(title)}</h2>${inner}</div>` : "";

export const messageBox = (message: string): string =>
  message ? `<div class="message-box">${esc(message)}</div>` : "";

/** Plain-text builder: drops empty lines produced by missing optional values. */
export const lines = (...parts: Array<string | false | null | undefined>): string =>
  parts.filter((p): p is string => typeof p === "string").join("\n").replace(/\n{3,}/g, "\n\n").trim();

/** "Label: value" or "" for the plain-text version. */
export const kv = (label: string, value: string) => (value ? `${label}: ${value}` : "");
