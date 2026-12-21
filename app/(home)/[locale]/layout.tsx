import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { notFound } from "next/navigation";
import { Barlow_Condensed, Great_Vibes, Inter } from "next/font/google";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/seo";
import ChristmasDecor from "@/components/ChristmasDecor";
import { MobileCallBar } from "@/components/USHero";
import { PHONE } from "@/lib/company";
import "./base.css";

// Root layout for the 2026 site (homepage, /privacy, /terms).
// Deliberately separate from the (legacy) layout: no Tailwind globals.css, no old navbar/footer/loader.

// Fonts are self-hosted by next/font (no request to Google from the visitor's browser).
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap", adjustFontFallback: false });
const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600", "700"], display: "swap", adjustFontFallback: false });
// Script font for the Christmas greeting ("Merry Christmas"), exposed as --font-xmas.
// preload: false – the file is only downloaded when the greeting is on screen (1 Dec – 6 Jan).
const xmasFont = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-xmas", display: "swap", preload: false });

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
  // iPhone Safari turns phone numbers, emails and addresses in plain text into links before React
  // starts. That changes the server HTML, React reports error #418 and rebuilds the page, which
  // also drops the intro class the boot script set. Our numbers and emails are real links anyway.
  formatDetection: { telephone: false, email: false, address: false },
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
    <html lang="en" className={xmasFont.variable} data-scroll-behavior="smooth" style={fontVars} suppressHydrationWarning>
      <body>
        {children}
        {/* Phone-only call bar (hidden above 760px); "/#quote" so it also works from /privacy and /terms. */}
        <MobileCallBar phone={PHONE} quoteHref="/#quote" />
        {/* Snow and tree; renders only from 1 Dec to 6 Jan (?xmas=1 to test). Its countdown card is off:
            the homepage shows the countdown of components/HBCXmas.tsx instead. */}
        <ChristmasDecor banner={false} />
      </body>
    </html>
  );
}
