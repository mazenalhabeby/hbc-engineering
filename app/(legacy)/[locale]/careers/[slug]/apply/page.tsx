"use client";
import * as React from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver } from "react-hook-form";
import { toast, Toaster } from "sonner";
import { jobs } from "../../jobsData";
import Turnstile, { resetTurnstile } from "@/components/Turnstile";
import { SkeletonPage, NotFoundCard } from "./_components/states";
import { TextField, FieldError, Textarea, Checkbox, CountryPhoneField, FileDrop } from "./_components/fields";
import { SummarySection, KV, fileNameFromFileList, fileNamesFromFileList } from "./_components/summary";
import { MAX_FILE_BYTES, MAX_TOTAL_FILE_BYTES, totalBytes } from "@/lib/schemas/apply";
import { STEPS, countryCodes, formSchema, FIELDS_BY_STEP, type ApplyFormData, type ApplyFormInput } from "./schema";

export default function ApplyPage() {
  // Hooks first
  const params = useParams<{ slug: string }>();
  const slugStr = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("careers.apply");
  const tc = useTranslations("careers");

  // Validation messages in the schema are translation keys: translate them as errors are produced
  const baseResolver = zodResolver(formSchema) as unknown as Resolver<ApplyFormInput, unknown, ApplyFormData>;
  const resolver: Resolver<ApplyFormInput, unknown, ApplyFormData> = async (values, context, options) => {
    const result = await baseResolver(values, context, options);
    const translate = (node: unknown): unknown => {
      if (!node || typeof node !== "object") return node;
      const obj = node as Record<string, unknown>;
      if (typeof obj.message === "string") return { ...obj, message: t.has(obj.message) ? t(obj.message) : obj.message };
      return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, translate(v)]));
    };
    return { ...result, errors: translate(result.errors) } as typeof result;
  };

  const methods = useForm<ApplyFormInput, unknown, ApplyFormData>({
    resolver,
    mode: "onBlur",
    defaultValues: {
      salaryCurrency: "EUR",
      skills: [],
      phoneCountryCode: "+43", // Default to Austria
      addressCountry: "",
    },
  });
  const {
    handleSubmit,
    trigger,
    watch,
    formState: { isSubmitting },
    setError,
    setValue,
  } = methods;

  const [step, setStep] = React.useState(0);

  // Pre-select the country from the browser locale (e.g. "de-AT" -> AT).
  // Done locally: no visitor IP is sent to any third-party service.
  React.useEffect(() => {
    const region = navigator.language?.split("-")[1]?.toUpperCase();
    const matchedCountry = region
      ? countryCodes.find((c) => c.countryCode === region)
      : undefined;
    if (matchedCountry) {
      setValue("phoneCountryCode", matchedCountry.code);
      setValue(
        "addressCountry",
        new Intl.DisplayNames([locale], { type: "region" }).of(matchedCountry.countryCode) ?? matchedCountry.country
      );
    }
  }, [setValue, locale]);

  const job = React.useMemo(
    () => (slugStr ? jobs.find((j) => j.slug === slugStr) : undefined),
    [slugStr]
  );

  // Job title for display (HR still receives the English title)
  const jobTitle =
    job && tc.has(`jobs.${job.slug}.title`) ? tc(`jobs.${job.slug}.title`) : (job?.title ?? "");

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const next = async () => {
    const fields = FIELDS_BY_STEP[step] ?? [];
    const valid = await trigger(fields as Parameters<typeof trigger>[0]);
    if (valid) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const onSubmit = async (values: ApplyFormData) => {
    const fd = new FormData();

    // Append primitives
    for (const [k, v] of Object.entries(values)) {
      if (k === "cv" || k === "files" || k === "skills") continue;
      if (typeof v === "number") fd.append(k, String(v));
      else if (typeof v === "boolean") fd.append(k, v ? "true" : "false");
      else if (v != null) fd.append(k, v as string);
    }
    values.skills?.forEach((s) => fd.append("skills", s));

    // CV (required)
    const cvFL = values.cv as FileList;
    if (!cvFL?.[0]) throw new Error("CV is required");
    if (cvFL[0].size > MAX_FILE_BYTES) {
      setError("cv", { message: t("cvTooBig") });
      setStep(0);
      return;
    }
    fd.append("cv", cvFL[0]);

    // Additional files
    const extraFL = values.files as FileList | undefined;
    if (extraFL?.length) {
      for (const f of Array.from(extraFL)) {
        if (f.size > MAX_FILE_BYTES) {
          setError("files", { message: t("fileTooBig", { name: f.name }) });
          setStep(0);
          return;
        }
        fd.append("files", f);
      }
    }
    if (totalBytes([cvFL[0], ...Array.from(extraFL ?? [])]) > MAX_TOTAL_FILE_BYTES) {
      setError("files", { message: t("filesTooBigTotal") });
      setStep(0);
      return;
    }

    // Meta
    fd.append("locale", locale); // confirmation email is sent in the applicant's language
    if (job) {
      fd.append("position", job.title);
      fd.append("slug", job.slug);
    }

    // Cloudflare Turnstile token (only present once a site key is configured)
    const captcha = document.querySelector<HTMLInputElement>('input[name="cf-turnstile-response"]');
    if (captcha?.value) fd.append("cf-turnstile-response", captcha.value);

    const res = await fetch("/api/apply", { method: "POST", body: fd });
    if (!res.ok) {
      resetTurnstile(); // tokens are single-use
      const errorData = await res
        .json()
        .catch(() => ({ error: t("toastFail") }));
      toast.error(errorData.error || t("toastFail"));
      return;
    }

    const { applicationId } = (await res.json().catch(() => ({}))) as { applicationId?: string };

    // Success!
    toast.success(t("toastOk"));

    // Small delay to show success message
    setTimeout(() => {
      router.push(
        `/careers/thank-you?role=${encodeURIComponent(
          jobTitle
        )}&name=${encodeURIComponent(values.name)}${
          applicationId ? `&id=${encodeURIComponent(applicationId)}` : ""
        }`
      );
    }, 1000);
  };

  // Safe fallbacks after hooks
  if (!slugStr) return <SkeletonPage />;
  if (!job) return <NotFoundCard />;

  const v = watch();

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white text-slate-900 py-16">
      <Toaster position="top-center" richColors closeButton />
      {/* Hero */}
      <section className="relative overflow-hidden py-8">
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-20 bg-blue-300" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-3xl opacity-20 bg-emerald-300" />
        </div>
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-3 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-sm font-medium text-blue-700 ring-1 ring-blue-200">
              {tc("hero.badge")}
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              {t("heading", { title: jobTitle })}
            </h1>
            <p className="mt-2 text-slate-600">
              {t("intro")}
            </p>
          </div>
        </div>
      </section>

      {/* Stepper */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ol className="mb-6 flex flex-wrap items-center gap-3 text-sm">
          {STEPS.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={[
                  "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                  i === step
                    ? "bg-slate-900 text-white"
                    : i < step
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700",
                ].join(" ")}
              >
                {i + 1}
              </span>
              <span className={i <= step ? "font-medium" : "text-slate-500"}>
                {t(label)}
              </span>
              {i < STEPS.length - 1 && (
                <span className="mx-1 text-slate-300">—</span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* Form */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
          <FormProvider {...methods}>
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="w-full max-w-full"
            >
              {/* STEP 1 — Personal */}
              <fieldset
                className={step === 0 ? "" : "hidden"}
                aria-hidden={step !== 0}
              >
                <legend className="text-lg font-semibold">
                  {t("personalDetails")}
                </legend>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="name"
                    label={t("fullName")}
                    required
                    autoComplete="name"
                  />
                  <TextField
                    name="email"
                    type="email"
                    label={t("email")}
                    required
                    autoComplete="email"
                  />
                  <CountryPhoneField required />
                  <TextField
                    name="profile"
                    label={t("profile")}
                    placeholder="https://…"
                  />
                </div>

                <div className="mt-6">
                  <h4 className="text-sm font-medium text-slate-900">
                    {t("addressTitle")}
                  </h4>
                  <div className="mt-3 grid gap-4">
                    <TextField
                      name="addressStreet"
                      label={t("street")}
                      required
                      placeholder={t("streetPh")}
                    />
                    <TextField
                      name="addressLine2"
                      label={t("line2")}
                      placeholder={t("line2Ph")}
                    />
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                      <TextField name="addressCity" label={t("city")} required />
                      <TextField name="addressRegion" label={t("region")} />
                      <TextField
                        name="addressPostal"
                        label={t("postal")}
                        required
                      />
                      <TextField
                        name="addressCountry"
                        label={t("country")}
                        required
                        placeholder={t("countryPh")}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-sm font-medium text-slate-900">
                    {t("documents")}
                  </h4>

                  <div className="mt-4">
                    <label className="block text-sm text-slate-700">
                      {t("coverLetter")}
                    </label>
                    <Textarea name="coverLetter" rows={4} />
                    <FieldError name="coverLetter" />
                  </div>

                  <div className="mt-6">
                    <FileDrop
                      name="cv"
                      label={t("cv")}
                      description={t("cvDesc")}
                      accept=".pdf,.doc,.docx"
                      required
                      maxBytes={MAX_FILE_BYTES}
                      multiple={false}
                    />
                  </div>

                  <div className="mt-6">
                    <FileDrop
                      name="files"
                      label={t("extra")}
                      description={t("extraDesc")}
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                      multiple
                      maxFiles={5}
                      maxBytes={MAX_FILE_BYTES}
                    />
                  </div>
                </div>
              </fieldset>

              {/* STEP 2 — Review / Consent + REVIEW SUMMARY */}
              <fieldset
                className={step === 1 ? "" : "hidden"}
                aria-hidden={step !== 1}
              >
                <legend className="text-lg font-semibold">
                  {t("reviewTitle")}
                </legend>
                <p className="mt-2 text-sm text-slate-600">
                  {t("reviewIntro")}
                </p>

                <div className="mt-4 space-y-3">
                  <Checkbox
                    name="consentContact"
                    label={t("consentContact")}
                    required
                  />
                  <Checkbox
                    name="consentData"
                    label={t("consentData")}
                    required
                  />
                  <TextField
                    name="signature"
                    label={t("signature")}
                    required
                  />
                </div>

                {/* REVIEW SUMMARY */}
                <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">{t("yourApplication")}</h3>
                  </div>

                  <SummarySection title={t("sPersonal")} onEdit={() => setStep(0)}>
                    <KV label={t("fullName")} value={v.name} />
                    <KV label={t("email")} value={v.email} />
                    <KV
                      label={t("kvPhone")}
                      value={
                        v.phone
                          ? `${v.phoneCountryCode || ""} ${v.phone}`
                          : undefined
                      }
                    />
                    <KV label={t("kvProfile")} value={v.profile} isLink />
                  </SummarySection>

                  <SummarySection title={t("sAddress")} onEdit={() => setStep(0)}>
                    <KV label={t("street")} value={v.addressStreet} />
                    <KV label={t("kvLine2")} value={v.addressLine2} />
                    <KV label={t("city")} value={v.addressCity} />
                    <KV label={t("kvRegion")} value={v.addressRegion} />
                    <KV label={t("postal")} value={v.addressPostal} />
                    <KV label={t("country")} value={v.addressCountry} />
                  </SummarySection>

                  <SummarySection title={t("sDocuments")} onEdit={() => setStep(0)}>
                    <KV
                      label={t("cv")}
                      value={fileNameFromFileList(v.cv as unknown as FileList)}
                    />
                    <KV
                      label={t("kvFiles")}
                      value={fileNamesFromFileList(
                        v.files as unknown as FileList
                      )}
                    />
                  </SummarySection>
                </div>
              </fieldset>

              <div className={step === STEPS.length - 1 ? "mt-6" : "hidden"}>
                <Turnstile />
              </div>

              {/* Navigation buttons */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex gap-2 sm:gap-3">
                  <Link
                    href={`/careers/${job.slug}`}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base text-slate-900 shadow-sm hover:bg-slate-50"
                  >
                    {t("backToJob")}
                  </Link>
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={back}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base text-slate-900 shadow-sm hover:bg-slate-50"
                    >
                      {t("back")}
                    </button>
                  )}
                </div>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base font-medium text-white shadow-sm hover:bg-slate-700"
                  >
                    {t("next")}
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base font-medium text-white shadow-sm hover:bg-slate-700 disabled:opacity-60"
                  >
                    {isSubmitting ? t("submitting") : t("submit")}
                  </button>
                )}
              </div>
            </form>
          </FormProvider>
        </div>
      </section>
    </main>
  );
}
