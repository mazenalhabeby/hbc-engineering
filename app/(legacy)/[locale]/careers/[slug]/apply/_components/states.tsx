"use client";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

export function SkeletonPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-10 w-80 animate-pulse rounded bg-slate-200" />
      </section>
    </main>
  );
}

export function NotFoundCard() {
  const t = useTranslations("careers.apply");

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t("notFoundTitle")}
          </h1>
          <p className="mt-2 text-slate-600">
            {t("notFoundBody")}
          </p>
          <Link
            href="/careers"
            className="mt-6 inline-flex items-center rounded-xl bg-slate-900 px-5 py-3 text-white shadow-sm transition hover:bg-slate-700"
          >
            {t("backToCareers")}
          </Link>
        </div>
      </section>
    </main>
  );
}
