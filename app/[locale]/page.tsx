import { use } from "react";
import { setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import { homeMetadata } from "@/lib/seo";
import Hero from "./section/Hero";
import ServicesSection from "./section/CoreServices";

const AboutSection = dynamic(() => import("./section/About"), {
  loading: () => <div className="min-h-[600px]" />,
});
const ValuesSection = dynamic(() => import("./section/ValuesSection"), {
  loading: () => <div className="min-h-[500px]" />,
});
const SolutionsShowcaseAnimated = dynamic(
  () => import("./section/SolutionsByAudience"),
  {
    loading: () => <div className="min-h-[800px]" />,
  }
);

export const generateMetadata = homeMetadata;

export default function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = use(params);
  setRequestLocale(locale); // lets this page be pre-rendered per locale

  return (
    <main className="font-manrope">
      <Hero />
      <ServicesSection />
      <AboutSection />
      <ValuesSection />
      <SolutionsShowcaseAnimated />
    </main>
  );
}
