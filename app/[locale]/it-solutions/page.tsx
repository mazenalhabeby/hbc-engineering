"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { PageContainser } from "@/components/PageContainser";
import HeroAnimated from "@/components/HeroAnimated";
import FAQ from "@/components/FAQ";
import TiltCard from "@/components/TiltCard";
import Wave from "@/components/Wave";
import ChipKinetic from "@/components/ChipKinetic";
import MultiStepProjectForm from "./ClientForm";
import GradientBackdrop from "@/components/GradientBackdrop";
import { useTranslations } from "next-intl";
import PinnedShowcaseBase from "@/components/pinned-showcase/PinnedShowcase";

/**
 * =========================
 *   ASSETS (reuse your existing)
 * =========================
 */
const ASSETS = {
  hero: "/images/it-solution.jpg", // replace with your preferred hero
  dev: "/images/Software-Development.jpg",
  cloud: "/images/DevOps.jpg",
  ai: "/images/Automation2.jpg",
  security: "/images/Security-Integration.jpg",
  web3: "/images/Blockchain.jpg",
  cta: "/images/Consultation.jpg",
};

export default function ITSolutionsPage() {
  const t = useTranslations("it");

  const faqItems = [
    { value: "faq-1", question: t("faq.q1"), answer: t("faq.a1") },
    { value: "faq-2", question: t("faq.q2"), answer: t("faq.a2") },
    { value: "faq-3", question: t("faq.q3"), answer: t("faq.a3") },
    { value: "faq-4", question: t("faq.q4"), answer: t("faq.a4") },
    { value: "faq-5", question: t("faq.q5"), answer: t("faq.a5") },
  ];

  return (
    <PageContainser>
      {" "}
      <HeroAnimated
        badge={t("hero.badge")}
        title={t("hero.title")}
        highlight={t("hero.highlight")}
        description={t("hero.description")}
        chips={t.raw("hero.chips")}
        heroImage={ASSETS.hero}
      />
      <PinnedShowcase /> {/* Services spotlight (your pinned pattern) */}
      <Capabilities /> {/* Quick capability grid */}
      <ProcessAndAssurance /> {/* Timeline + badges */}
      <FAQ title={t("faq.title")} faqItems={faqItems} />
      <GradientBackdrop>
        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:py-14">
          <MultiStepProjectForm />
        </div>
      </GradientBackdrop>
    </PageContainser>
  );
}

/* =========================================================
 * PINNED SHOWCASE — IT Services (reusing your pattern)
 * ========================================================= */
function PinnedShowcase() {
  const t = useTranslations("it.pinned");

  const slides = useMemo(
    () => [
      {
        key: "software",
        tag: t("software.tag"),
        title: t("software.title"),
        text: t("software.text"),
        img: ASSETS.dev,
        bullets: t.raw("software.bullets"),
      },
      {
        key: "cloud",
        tag: t("cloud.tag"),
        title: t("cloud.title"),
        text: t("cloud.text"),
        img: ASSETS.cloud,
        bullets: t.raw("cloud.bullets"),
      },
      {
        key: "ai",
        tag: t("ai.tag"),
        title: t("ai.title"),
        text: t("ai.text"),
        img: ASSETS.ai,
        bullets: t.raw("ai.bullets"),
      },
      {
        key: "web3",
        tag: t("web3.tag"),
        title: t("web3.title"),
        text: t("web3.text"),
        img: ASSETS.web3,
        bullets: t.raw("web3.bullets"),
      },
      {
        key: "security",
        tag: t("security.tag"),
        title: t("security.title"),
        text: t("security.text"),
        img: ASSETS.security,
        bullets: t.raw("security.bullets"),
      },
    ],
    [t]
  );

  return <PinnedShowcaseBase heading={t("title")} slides={slides} />;
}

/* =========================================================
 * CAPABILITIES — quick overview
 * ========================================================= */
function Capabilities() {
  const t = useTranslations("it.capabilities");
  const items = [
    { t: t("api.title"), d: t("api.desc") },
    { t: t("devops.title"), d: t("devops.desc") },
    { t: t("security.title"), d: t("security.desc") },
    { t: t("performance.title"), d: t("performance.desc") },
    { t: t("scalability.title"), d: t("scalability.desc") },
    { t: t("docs.title"), d: t("docs.desc") },
  ];

  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-4 sm:px-6 lg:px-8">
        <div className="mt-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((x, i) => (
            <TiltCard key={x.t} delay={i * 0.03}>
              <h3 className="text-lg font-semibold text-slate-900">{x.t}</h3>
              <p className="mt-1 text-slate-600">{x.d}</p>
            </TiltCard>
          ))}
        </div>
      </div>
      <Wave className="text-[#d9ebff]" />
    </section>
  );
}

/* =========================================================
 * PROCESS + ASSURANCE (timeline + badges)
 * ========================================================= */
function ProcessAndAssurance() {
  const t = useTranslations("it.process");

  const steps = [
    { n: 1, t: t("steps.discover.title"), d: t("steps.discover.desc") },
    { n: 2, t: t("steps.design.title"), d: t("steps.design.desc") },
    { n: 3, t: t("steps.build.title"), d: t("steps.build.desc") },
    { n: 4, t: t("steps.deploy.title"), d: t("steps.deploy.desc") },
    { n: 5, t: t("steps.scale.title"), d: t("steps.scale.desc") },
  ];
  const badges: string[] = t.raw("badges");

  return (
    <section className="relative">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              className="text-3xl font-extrabold text-slate-900"
            >
              {t("title")}
            </motion.h3>
            <ul className="mt-6 space-y-4">
              {steps.map((s, i) => (
                <motion.li
                  key={s.t}
                  initial={{ opacity: 0, x: 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.45, delay: i * 0.04 }}
                  className="relative pl-8"
                >
                  <span className="absolute left-0 top-1.5 grid h-6 w-6 place-items-center rounded-full border border-slate-300 bg-white text-xs font-bold text-[#066eb0] shadow-sm">
                    {s.n}
                  </span>
                  <div className="text-base font-semibold text-slate-900">
                    {s.t}
                  </div>
                  <p className="text-slate-600">{s.d}</p>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-6">
            <motion.h3
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              className="text-3xl font-extrabold text-slate-900"
            >
              {t("assurance")}
            </motion.h3>
            <div className="mt-6 flex flex-wrap gap-3">
              {badges.map((b, i) => (
                <ChipKinetic key={`${b}-${i}`} delay={i * 0.05}>
                  {b}
                </ChipKinetic>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Wave className="text-[#d9ebff]" />
    </section>
  );
}
