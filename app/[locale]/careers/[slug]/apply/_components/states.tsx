"use client";
import Link from "next/link";
import { useParams } from "next/navigation";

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
  const params = useParams<{ locale: string }>();
  const locale = Array.isArray(params.locale)
    ? params.locale[0]
    : params.locale;

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900">
      <section className="mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8">
        <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Job not found
          </h1>
          <p className="mt-2 text-slate-600">
            The position you&#39;re looking for doesn&#39;t exist or may have
            been closed.
          </p>
          <Link
            href={`/${locale}/careers`}
            className="mt-6 inline-flex items-center rounded-xl bg-slate-900 px-5 py-3 text-white shadow-sm transition hover:bg-slate-700"
          >
            Back to Careers
          </Link>
        </div>
      </section>
    </main>
  );
}
