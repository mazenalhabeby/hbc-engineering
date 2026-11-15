"use client";
import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast, Toaster } from "sonner";
import { jobs } from "../../jobsData";
import Turnstile, { resetTurnstile } from "@/components/Turnstile";
import { SkeletonPage, NotFoundCard } from "./_components/states";
import { TextField, FieldError, Textarea, Checkbox, CountryPhoneField, FileDrop } from "./_components/fields";
import { SummarySection, KV, fileNameFromFileList, fileNamesFromFileList } from "./_components/summary";
import { STEPS, countryCodes, formSchema, FIELDS_BY_STEP, type ApplyFormData, type ApplyFormInput } from "./schema";

export default function ApplyPage() {
  // Hooks first
  const params = useParams<{ slug: string; locale: string }>();
  const slugStr = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const locale = Array.isArray(params.locale)
    ? params.locale[0]
    : params.locale;
  const router = useRouter();

  const methods = useForm<ApplyFormInput, unknown, ApplyFormData>({
    resolver: zodResolver(formSchema),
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
      setValue("addressCountry", matchedCountry.country);
    }
  }, [setValue]);

  const job = React.useMemo(
    () => (slugStr ? jobs.find((j) => j.slug === slugStr) : undefined),
    [slugStr]
  );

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

    const MAX_BYTES = 10 * 1024 * 1024;

    // CV (required)
    const cvFL = values.cv as FileList;
    if (!cvFL?.[0]) throw new Error("CV is required");
    if (cvFL[0].size > MAX_BYTES) {
      setError("cv", { message: "CV must be 10MB or less" });
      setStep(0);
      return;
    }
    fd.append("cv", cvFL[0]);

    // Additional files
    const extraFL = values.files as FileList | undefined;
    if (extraFL?.length) {
      for (const f of Array.from(extraFL)) {
        if (f.size > MAX_BYTES) {
          setError("files", { message: `File "${f.name}" exceeds 10MB` });
          setStep(0);
          return;
        }
        fd.append("files", f);
      }
    }

    // Meta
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
        .catch(() => ({ error: "Application failed." }));
      toast.error(errorData.error || "Application failed. Please try again.");
      return;
    }

    const { applicationId } = (await res.json().catch(() => ({}))) as { applicationId?: string };

    // Success!
    toast.success("Application submitted successfully! Redirecting...");

    // Small delay to show success message
    setTimeout(() => {
      router.push(
        `/${locale}/careers/thank-you?role=${encodeURIComponent(
          job?.title ?? "Role"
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
              Careers
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Apply – {job.title}
            </h1>
            <p className="mt-2 text-slate-600">
              Complete the steps below. You can go back and review before
              submitting.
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
                {label}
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
                  Personal details
                </legend>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <TextField
                    name="name"
                    label="Full name"
                    required
                    autoComplete="name"
                  />
                  <TextField
                    name="email"
                    type="email"
                    label="Email"
                    required
                    autoComplete="email"
                  />
                  <CountryPhoneField required />
                  <TextField
                    name="profile"
                    label="LinkedIn / Portfolio (optional)"
                    placeholder="https://…"
                  />
                </div>

                <div className="mt-6">
                  <h4 className="text-sm font-medium text-slate-900">
                    Address
                  </h4>
                  <div className="mt-3 grid gap-4">
                    <TextField
                      name="addressStreet"
                      label="Street address"
                      required
                      placeholder="Street and number"
                    />
                    <TextField
                      name="addressLine2"
                      label="Address line 2 (optional)"
                      placeholder="Apartment, suite, unit, etc."
                    />
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                      <TextField name="addressCity" label="City" required />
                      <TextField name="addressRegion" label="State / Region" />
                      <TextField
                        name="addressPostal"
                        label="Postal code"
                        required
                      />
                      <TextField
                        name="addressCountry"
                        label="Country"
                        required
                        placeholder="e.g., Austria"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8">
                  <h4 className="text-sm font-medium text-slate-900">
                    Documents
                  </h4>

                  <div className="mt-4">
                    <label className="block text-sm text-slate-700">
                      Cover letter (optional)
                    </label>
                    <Textarea name="coverLetter" rows={4} />
                    <FieldError name="coverLetter" />
                  </div>

                  <div className="mt-6">
                    <FileDrop
                      name="cv"
                      label="CV / Résumé"
                      description="PDF or DOC/DOCX, max 10MB."
                      accept=".pdf,.doc,.docx"
                      required
                      maxBytes={10 * 1024 * 1024}
                      multiple={false}
                    />
                  </div>

                  <div className="mt-6">
                    <FileDrop
                      name="files"
                      label="Additional documents (optional)"
                      description="PDF, DOC/DOCX, PNG/JPG, ZIP — up to 5 files, 10MB each."
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip"
                      multiple
                      maxFiles={5}
                      maxBytes={10 * 1024 * 1024}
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
                  Review & consent
                </legend>
                <p className="mt-2 text-sm text-slate-600">
                  Please confirm your details. By submitting, you agree to our
                  recruitment privacy policy.
                </p>

                <div className="mt-4 space-y-3">
                  <Checkbox
                    name="consentContact"
                    label="I agree to be contacted about my application."
                    required
                  />
                  <Checkbox
                    name="consentData"
                    label="I consent to the processing of my personal data for recruitment in line with HBC Group’s privacy policy."
                    required
                  />
                  <TextField
                    name="signature"
                    label="Signature (type your full name)"
                    required
                  />
                </div>

                {/* REVIEW SUMMARY */}
                <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50/60 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-slate-900">
                      Your application
                    </h3>
                  </div>

                  <SummarySection title="Personal" onEdit={() => setStep(0)}>
                    <KV label="Full name" value={v.name} />
                    <KV label="Email" value={v.email} />
                    <KV
                      label="Phone"
                      value={
                        v.phone
                          ? `${v.phoneCountryCode || ""} ${v.phone}`
                          : undefined
                      }
                    />
                    <KV label="Profile" value={v.profile} isLink />
                  </SummarySection>

                  <SummarySection title="Address" onEdit={() => setStep(0)}>
                    <KV label="Street" value={v.addressStreet} />
                    <KV label="Line 2" value={v.addressLine2} />
                    <KV label="City" value={v.addressCity} />
                    <KV label="Region" value={v.addressRegion} />
                    <KV label="Postal code" value={v.addressPostal} />
                    <KV label="Country" value={v.addressCountry} />
                  </SummarySection>

                  <SummarySection title="Documents" onEdit={() => setStep(0)}>
                    <KV
                      label="CV / Résumé"
                      value={fileNameFromFileList(v.cv as unknown as FileList)}
                    />
                    <KV
                      label="Additional files"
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
                    href={`/${locale}/careers/${job.slug}`}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base text-slate-900 shadow-sm hover:bg-slate-50"
                  >
                    Back to job
                  </Link>
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={back}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base text-slate-900 shadow-sm hover:bg-slate-50"
                    >
                      Back
                    </button>
                  )}
                </div>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base font-medium text-white shadow-sm hover:bg-slate-700"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-xl bg-slate-900 px-4 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base font-medium text-white shadow-sm hover:bg-slate-700 disabled:opacity-60"
                  >
                    {isSubmitting ? "Submitting…" : "Submit application"}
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
