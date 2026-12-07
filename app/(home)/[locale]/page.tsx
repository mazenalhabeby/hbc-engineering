import type { Metadata } from "next";
import HomePage from "@/components/home/HomePage";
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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd) }} />
      <HomePage />
    </>
  );
}
