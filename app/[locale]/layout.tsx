import { NextIntlClientProvider, hasLocale } from "next-intl";
import { ReactNode } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Manrope, Orbitron } from "next/font/google";
import "@/styles/globals.css";
import GlassyNavbar from "@/components/navbar/Navbar";
import CinematicFooter from "@/components/Footer";
import { notFound } from "next/navigation";
import LenisProvider from "@/providers/LenisProvider";
import { routing } from "@/i18n/routing";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SITE_NAME, SITE_URL, toLocale } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import HBCGrandLoaderFull from "@/components/HBCGrandLoaderFull";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});
const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",
  variable: "--font-orbitron",
});
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-manrope",
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = toLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: "meta" });
  const description = t("site.description");
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME }],
    creator: SITE_NAME,
    manifest: "/site.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
        { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      ],
      apple: "/apple-touch-icon.png",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 },
    },
  };
}

// Structured data: tells search engines who the organization is
const organizationJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/web-app-manifest-512x512.png`,
  email: siteConfig.officeEmail,
  sameAs: siteConfig.socials?.linkedin ? [siteConfig.socials.linkedin] : [],
}).replace(/</g, "\\u003c");

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface Props {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html lang={locale} data-locale={locale} dir="ltr" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/hbc-logo.glb" as="fetch" crossOrigin="anonymous" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${orbitron.variable} ${manrope.variable} antialiased`}
        suppressHydrationWarning
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationJsonLd }} />
        <NextIntlClientProvider>
          <HBCGrandLoaderFull
            minShowMs={500}
            revealFrom="bottom-right" // "top-left" | "top-right" | "bottom-left" | "bottom-right"
            title="HBC Engineering"
          />
          <LenisProvider>
            <GlassyNavbar />
            {children}
            <CinematicFooter />
          </LenisProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
