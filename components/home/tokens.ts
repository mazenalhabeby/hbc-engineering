import type { CSSProperties } from "react";

/** Brand colours of the 2026 site. */
export const C = {
  navy: "#15223B",
  navyDeep: "#0E1626",
  red: "#B3261E",
  coral: "#F0695C",
  sand: "#F4F1EA",
  line: "#E4DED3",
  slate: "#44546A",
  muted: "#5B6B80",
  mist: "#C9D3E0",
  white: "#ffffff",
} as const;

/** Font stacks; the CSS variables are set by next/font in the (home) layout. */
export const FONT_BODY = "var(--font-inter), system-ui, sans-serif";
export const FONT_HEAD = "var(--font-barlow), sans-serif";

export const PHONE = "+1 (469) 475-4604";
export const PHONE_HREF = "tel:+14694754604";
export const EMAIL = "office@hbc-engineering.com";
export const EMAIL_HREF = `mailto:${EMAIL}`;

/** Small uppercase label above section headings. */
export const eyebrow = (color: string = C.red, marginBottom = 12): CSSProperties => ({
  fontFamily: FONT_HEAD,
  fontWeight: 600,
  fontSize: 16,
  letterSpacing: ".18em",
  textTransform: "uppercase",
  color,
  marginBottom,
});

/** Large condensed uppercase section heading. */
export const heading = (fontSize: number, extra: CSSProperties = {}): CSSProperties => ({
  fontFamily: FONT_HEAD,
  fontWeight: 700,
  fontSize,
  lineHeight: 1,
  textTransform: "uppercase",
  ...extra,
});

export const btnPrimary = (fontSize: number, padding: string): CSSProperties => ({
  background: C.red,
  color: C.white,
  fontWeight: 700,
  fontSize,
  padding,
  borderRadius: 4,
});

export const btnOutline = (fontSize: number, padding: string, color: string = C.white): CSSProperties => ({
  border: `2px solid ${color}`,
  color,
  fontWeight: 700,
  fontSize,
  padding,
  borderRadius: 4,
});

export const lead = (fontSize: number, extra: CSSProperties = {}): CSSProperties => ({
  fontSize,
  lineHeight: 1.6,
  color: C.slate,
  ...extra,
});
