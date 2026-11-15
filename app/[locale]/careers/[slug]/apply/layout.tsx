import type { Metadata } from "next";
import { PassThrough } from "@/lib/seo";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export default PassThrough;
