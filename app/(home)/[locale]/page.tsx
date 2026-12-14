import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
import { DEBUG_BOOT_SCRIPT } from "@/components/home/debugOverlay";
import { INTRO_BOOT_SCRIPT } from "@/components/home/introState";
import { homeJsonLd, jsonLdString } from "@/components/home/jsonLd";

export const metadata: Metadata = {
  title: "HBC Engineering | Industrial Engineering & Maintenance – Dallas, TX",
  description:
    "Engineered in Austria. Trusted in America. HBC USA Inc. engineers, builds, commissions and maintains industrial facilities across the United States. Headquartered in Dallas, Texas. 24/7 service.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    title: "HBC Engineering – Engineered in Austria. Trusted in America.",
    description: "Industrial engineering, new build and maintenance across the US. HBC USA Inc., Dallas, Texas.",
    url: "/",
    images: ["/assets/img/og-image.jpg"],
  },
  twitter: { card: "summary_large_image" },
};

export default function Page() {
  return (
    <>
      {/* "?debug=1" only: shows JavaScript errors on screen (for phones without a console). */}
      <script dangerouslySetInnerHTML={{ __html: DEBUG_BOOT_SCRIPT }} />
      {/* Decides before first paint whether the intro plays (once per browser session). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd) }} />
      <HomePage />
    </>
  );
}
