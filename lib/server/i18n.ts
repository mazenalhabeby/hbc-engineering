import { createTranslator } from "next-intl";
import { type Locale } from "@/i18n/routing";

export type Translator = ((key: string, values?: Record<string, string | number>) => string) & {
  has(key: string): boolean;
};

/** Translators for server-side use (emails): no request context needed. */
export async function emailI18n(locale: Locale) {
  const messages = (await import(`../../messages/${locale}.json`)).default;
  const make = (namespace: string) => createTranslator({ locale, messages, namespace }) as unknown as Translator;
  return { locale, t: make("email"), tc: make("careers") };
}
export type EmailI18n = Awaited<ReturnType<typeof emailI18n>>;
