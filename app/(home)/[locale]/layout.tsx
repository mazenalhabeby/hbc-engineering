import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { notFound } from "next/navigation";
import { Barlow_Condensed, Inter } from "next/font/google";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import "./base.css";

// Root layout for the 2026 site (homepage, /privacy, /terms).
// Deliberately separate from the (legacy) layout: no Tailwind globals.css, no old navbar/footer/loader.

// Fonts are self-hosted by next/font (no request to Google from the visitor's browser).
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", adjustFontFallback: false });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", adjustFontFallback: false });

// --font-inter / --font-barlow hold only the real font family, without the metric-adjusted
// Arial fallback next/font appends (Turbopack adds it even with adjustFontFallback: false).
// This keeps the stack identical to the static site ("Inter, system-ui, sans-serif"), so glyphs
// Inter lacks – e.g. "→" and "✓" – render in the same system font and with the same line height.
const family = (f: string) => f.split(",")[0].trim();
const fontVars = {
  "--font-inter": family(inter.style.fontFamily),
  "--font-barlow": family(barlow.style.fontFamily),
} as CSSProperties;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Default social preview for pages without their own (privacy, terms); the homepage sets its own.
  openGraph: { type: "website", siteName: "HBC Engineering", images: ["/assets/img/og-image.jpg"] },
  icons: {
    icon: [{ url: "/assets/img/favicon.png", type: "image/png" }],
    apple: "/assets/img/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15223B",
};

// The 2026 site is English only, so only the English pages are prebuilt. The other locale
// prefixes (/de, /fr, ...) still work: they render the same English page on first request
// and are cached from then on.
export function generateStaticParams() {
  return [{ locale: routing.defaultLocale }];
}

export default async function SiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!(routing.locales as readonly string[]).includes(locale)) notFound();

  // The 2026 site is English-only, so lang stays "en" for every locale prefix.
  // suppressHydrationWarning: the intro boot script adds a class to <html> before React hydrates.
  return (
    <html lang="en" data-scroll-behavior="smooth" style={fontVars} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
