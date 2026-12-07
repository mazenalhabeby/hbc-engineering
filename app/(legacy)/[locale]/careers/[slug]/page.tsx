import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { social, toLocale } from "@/lib/seo";
import { jobs, type Job } from "../jobsData";

type Translator = {
  (key: string): string;
  has(key: string): boolean;
  raw(key: string): unknown;
  rich(key: string, values: Record<string, string | ((chunks: ReactNode) => ReactNode)>): ReactNode;
};

/** Job content from the translations, falling back to the English data in jobsData.ts. */
function localizedJob(job: Job, t: Translator) {
  const k = (f: string) => `jobs.${job.slug}.${f}`;
  const str = (f: "title" | "location" | "type" | "hours" | "travel" | "summary") =>
    t.has(k(f)) ? t(k(f)) : job[f];
  const list = (f: "responsibilities" | "qualifications" | "preferred" | "benefits") =>
    t.has(k(f)) ? (t.raw(k(f)) as string[]) : job[f];
  return {
    title: str("title") ?? job.title,
    location: str("location") ?? job.location,
    type: str("type") ?? job.type,
    hours: str("hours"),
    travel: str("travel"),
    summary: str("summary") ?? job.summary,
    responsibilities: list("responsibilities") ?? job.responsibilities,
    qualifications: list("qualifications") ?? job.qualifications,
    preferred: list("preferred"),
    benefits: list("benefits"),
  };
}

type Props = { params: Promise<{ locale: string; slug: string }> };

// Pre-render every job page
export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const job = jobs.find((j) => j.slug === slug);
  if (!job) return {};
  const t = (await getTranslations({ locale: toLocale(locale), namespace: "careers" })) as unknown as Translator;
  const j = localizedJob(job, t);
  return job
    ? {
        title: j.title,
        description: j.summary,
        ...social(toLocale(locale), `/careers/${slug}`, `${j.title} | HBC Engineering`, j.summary),
      }
    : {};
}

export default async function JobPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const job = jobs.find((j) => j.slug === slug);
  if (!job) notFound(); // real 404 instead of a 200 page saying "not found"
  const t = (await getTranslations({ locale, namespace: "careers" })) as unknown as Translator;
  const j = localizedJob(job, t);
  const applyEmail = job.applyEmail ?? "careers@hbc-engineering.com";

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      {/* Hero */}
      <section className="relative overflow-hidden py-8">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-20 bg-blue-300" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-20 bg-emerald-300" />
        </div>

        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-blue-200">
              {t("hero.badge")}
            </p>
            <div>
              <span className="text-xl font-bold tracking-wider">
                {t("detail.nowHiring")}
              </span>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {j.title}
              </h1>
            </div>
            <p className="mt-4 max-w-prose text-slate-600">{j.summary}</p>

            <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-700">
              <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                {j.location}
              </span>
              <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                {j.type}
                {j.hours ? ` • ${j.hours}` : ""}
              </span>
              {j.travel && (
                <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                  {t("labels.travel")}: {j.travel}
                </span>
              )}
            </div>

            <div className="mt-8 flex gap-3">
              <Link
                href={`/careers/${job.slug}/apply`}
                className="inline-flex items-center rounded-xl bg-slate-900 px-5 py-3 text-white shadow-sm transition hover:bg-slate-700"
              >
                {t("detail.applyNow")}
              </Link>
              <Link
                href="/careers"
                className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-slate-900 shadow-sm transition hover:bg-slate-50"
              >
                {t("detail.backToJobs")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Details */}
      <section className="bg-slate-50/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            <div className="md:col-span-2 space-y-10">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold">{t("detail.responsibilities")}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
                  {j.responsibilities.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold">{t("detail.qualifications")}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
                  {j.qualifications.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </article>

              {j.preferred && (
                <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold">{t("detail.preferred")}</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
                    {j.preferred.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </article>
              )}

              {j.benefits && (
                <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-semibold">{t("detail.benefits")}</h2>
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
                    {j.benefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </article>
              )}
            </div>

            {/* Apply info box */}
            <aside className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold">{t("detail.readyTitle")}</h3>
                <p className="mt-2 text-sm text-slate-600">
                  {t.rich("detail.readyBody", {
                    email: applyEmail,
                    mail: (chunks) => (
                      <a className="font-medium underline" href={`mailto:${applyEmail}`}>
                        {chunks}
                      </a>
                    ),
                  })}
                </p>
                <Link
                  href={`/careers/${job.slug}/apply`}
                  className="mt-4 inline-flex items-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-slate-700"
                >
                  {t("detail.goToApplication")}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}
