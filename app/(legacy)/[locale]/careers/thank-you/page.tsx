import { Suspense } from "react";
import type { Metadata } from "next";
import ThankYouClient from "./ThankYouClient";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ThankYouPage() {
  return (
    <Suspense fallback={<main className="min-h-screen pt-12" />}>
      <ThankYouClient />
    </Suspense>
  );
}
