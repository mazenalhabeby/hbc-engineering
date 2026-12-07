"use client";
import { useTranslations } from "next-intl";
import * as React from "react";
import { useFormContext, useController } from "react-hook-form";
import { getErr } from "./summary";
import { countryCodes, type ApplyFormData } from "../schema";

export function TextField({
  name,
  label,
  className,
  required,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & {
  name: keyof ApplyFormData | string;
  label: string;
}) {
  const { register, formState } = useFormContext<ApplyFormData>();
  const err = getErr(formState.errors, name);
  return (
    <div>
      <label className="block text-sm text-slate-700">
        {label} {required && <span className="text-rose-600">*</span>}
      </label>
      <input
        {...register(name as keyof ApplyFormData)}
        {...rest}
        className={[
          "mt-1 w-full rounded-xl border px-3 py-2 shadow-sm",
          err
            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
            : "border-slate-300 focus:border-slate-400 focus:ring-slate-300",
          className || "",
        ].join(" ")}
      />
      {err && <p className="mt-1 text-xs text-rose-700">{err}</p>}
    </div>
  );
}

export function FieldError({ name }: { name: keyof ApplyFormData | string }) {
  const { formState } = useFormContext<ApplyFormData>();
  const err = getErr(formState.errors, name);
  return err ? <p className="mt-1 text-xs text-rose-700">{err}</p> : null;
}

export function Textarea({
  name,
  rows = 3,
  className,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  name: keyof ApplyFormData | string;
}) {
  const { register, formState } = useFormContext<ApplyFormData>();
  const err = getErr(formState.errors, name);
  return (
    <>
      <textarea
        {...register(name as keyof ApplyFormData)}
        {...rest}
        rows={rows}
        className={[
          "mt-1 w-full rounded-xl border px-3 py-2 shadow-sm",
          err
            ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
            : "border-slate-300 focus:border-slate-400 focus:ring-slate-300",
          className || "",
        ].join(" ")}
      />
      {err && <p className="mt-1 text-xs text-rose-700">{err}</p>}
    </>
  );
}

export function Checkbox({
  name,
  label,
  required,
}: {
  name: keyof ApplyFormData | string;
  label: string;
  required?: boolean;
}) {
  const { register, formState } = useFormContext<ApplyFormData>();
  const err = getErr(formState.errors, name);
  return (
    <label className="flex items-start gap-3">
      <input
        type="checkbox"
        {...register(name as keyof ApplyFormData)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-slate-900"
      />
      <span className="text-sm text-slate-700">
        {label} {required && <span className="text-rose-600">*</span>}
        {err && <span className="ml-2 text-rose-700">{err}</span>}
      </span>
    </label>
  );
}

export function CountryPhoneField({ required }: { required?: boolean }) {
  const t = useTranslations("careers.apply");
  const { register, formState } = useFormContext<ApplyFormData>();
  const codeErr = getErr(formState.errors, "phoneCountryCode");
  const phoneErr = getErr(formState.errors, "phone");
  const hasError = codeErr || phoneErr;

  return (
    <div className="min-w-0">
      <label className="block text-sm text-slate-700">
        {t("phone")} {required && <span className="text-rose-600">*</span>}
      </label>
      <div className="mt-1 flex gap-2 min-w-0">
        <select
          {...register("phoneCountryCode")}
          className={[
            "w-24 sm:w-32 flex-shrink-0 rounded-xl border bg-white px-2 sm:px-3 py-2 shadow-sm text-sm sm:text-base",
            hasError
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
              : "border-slate-300 focus:border-slate-400 focus:ring-slate-300",
          ].join(" ")}
          style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
        >
          {countryCodes.map((c, idx) => (
            <option
              key={`${c.code}-${c.country}-${idx}`}
              value={c.code}
              style={{ fontFamily: "system-ui, -apple-system, sans-serif" }}
            >
              {c.flag} {c.code}
            </option>
          ))}
        </select>
        <input
          type="tel"
          {...register("phone")}
          placeholder="123 456 7890"
          autoComplete="tel"
          className={[
            "flex-1 min-w-0 rounded-xl border px-3 py-2 shadow-sm",
            hasError
              ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
              : "border-slate-300 focus:border-slate-400 focus:ring-slate-300",
          ].join(" ")}
        />
      </div>
      {codeErr && <p className="mt-1 text-xs text-rose-700">{codeErr}</p>}
      {phoneErr && <p className="mt-1 text-xs text-rose-700">{phoneErr}</p>}
    </div>
  );
}

export function FileDrop(props: {
  name: keyof ApplyFormData | string;
  label: string;
  description?: string;
  accept?: string; // ".pdf,.doc,.docx"
  multiple?: boolean;
  required?: boolean;
  maxBytes?: number; // per-file
  maxFiles?: number; // for multiple
}) {
  const {
    name,
    label,
    description,
    accept = "",
    multiple = false,
    required = false,
    maxBytes = 10 * 1024 * 1024,
    maxFiles,
  } = props;

  const {
    control,
    formState: { errors },
    clearErrors,
    setError,
  } = useFormContext<ApplyFormData>();
  const { field } = useController({
    name: name as keyof ApplyFormData,
    control,
  });

  const t = useTranslations("careers.apply");
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const [isOver, setIsOver] = React.useState(false);
  const errMsg = getErr(errors, name as string);

  const currentFL = field.value as FileList | undefined;
  const currentFiles = currentFL ? Array.from(currentFL) : [];

  const onBrowseClick = () => inputRef.current?.click();

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    handleIncomingFiles(Array.from(e.target.files));
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    const dt = e.dataTransfer;
    if (!dt?.files?.length) return;
    handleIncomingFiles(Array.from(dt.files));
  };

  function handleIncomingFiles(incoming: File[]) {
    let next = multiple ? [...currentFiles] : [];
    const rejected: string[] = [];

    for (const f of incoming) {
      if (!fileAccepted(f, accept)) {
        rejected.push(t("rejectType", { name: f.name }));
        continue;
      }
      if (maxBytes && f.size > maxBytes) {
        rejected.push(t("rejectSize", { name: f.name, size: humanBytes(maxBytes) }));
        continue;
      }
      if (multiple) {
        if (
          !next.some(
            (x) =>
              x.name === f.name &&
              x.size === f.size &&
              x.lastModified === f.lastModified
          )
        ) {
          next.push(f);
        }
      } else {
        next = [f];
        break;
      }
    }

    if (multiple && maxFiles && next.length > maxFiles) {
      rejected.push(t("tooMany", { max: maxFiles }));
      next = next.slice(0, maxFiles);
    }

    field.onChange(toFileList(next));
    if (rejected.length)
      setError(name as keyof ApplyFormData, {
        type: "validate",
        message: rejected.join(" • "),
      });
    else clearErrors(name as keyof ApplyFormData);
  }

  function removeFile(idx: number) {
    if (!currentFiles.length) return;
    const next = currentFiles.filter((_, i) => i !== idx);
    field.onChange(toFileList(next));
    if (!next.length && required) {
      setError(name as keyof ApplyFormData, {
        type: "required",
        message: t("isRequired", { label }),
      });
    } else {
      clearErrors(name as keyof ApplyFormData);
    }
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div>
          <label className="block text-sm font-medium text-slate-800">
            {label} {required && <span className="text-rose-600">*</span>}
          </label>
          {description && (
            <p className="mt-1 text-xs text-slate-500">{description}</p>
          )}
        </div>
        {currentFiles.length > 0 && (
          <button
            type="button"
            onClick={() => field.onChange(toFileList([]))}
            className="text-xs font-medium text-slate-700 underline underline-offset-2 hover:text-slate-900"
          >
            {t("clearAll")}
          </button>
        )}
      </div>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) =>
          e.key === "Enter" || e.key === " " ? onBrowseClick() : null
        }
        onClick={onBrowseClick}
        onDragEnter={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setIsOver(false);
        }}
        onDrop={onDrop}
        className={[
          "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition",
          isOver
            ? "border-emerald-400 bg-emerald-50/50"
            : errMsg
            ? "border-rose-300 bg-rose-50/40"
            : "border-slate-300 bg-slate-50/60 hover:bg-slate-50",
        ].join(" ")}
      >
        <svg
          className="h-8 w-8"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          aria-hidden
        >
          <path
            d="M12 16V4m0 12l-3-3m3 3l3-3M4 20h16"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="mt-2 text-sm">
          <span className="font-medium text-slate-900">{t("clickUpload")}</span>{" "}
          {t("orDrag")}
        </p>
        {accept && (
          <p className="mt-1 text-xs text-slate-500">{t("allowed", { accept })}</p>
        )}
        {maxBytes && (
          <p className="text-xs text-slate-500">
            {t("maxSize", { size: humanBytes(maxBytes) })} {multiple && t("each")}
          </p>
        )}
      </div>

      {/* Hidden input (uncontrolled) */}
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple={multiple}
        accept={accept}
        onChange={onInputChange}
      />

      {/* Error */}
      {errMsg && <p className="mt-2 text-xs text-rose-700">{errMsg}</p>}

      {/* Selected files */}
      {currentFiles.length > 0 && (
        <ul className="mt-4 space-y-2">
          {currentFiles.map((f, idx) => (
            <li
              key={`${f.name}-${f.size}-${f.lastModified}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <FileIcon name={f.name} />
                <div className="min-w-0">
                  <p
                    className="truncate text-sm font-medium text-slate-900"
                    title={f.name}
                  >
                    {f.name}
                  </p>
                  <p className="text-xs text-slate-500">{humanBytes(f.size)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-50"
                aria-label={`Remove ${f.name}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function FileIcon({ name }: { name: string }) {
  const ext = name.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    pdf: "#EF4444",
    doc: "#2563EB",
    docx: "#2563EB",
    png: "#059669",
    jpg: "#059669",
    jpeg: "#059669",
    zip: "#7C3AED",
  };
  const color = map[ext ?? ""] ?? "#334155";
  return (
    <span
      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white"
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {ext?.toUpperCase() ?? "FILE"}
    </span>
  );
}

export function humanBytes(n: number) {
  if (n < 1024) return `${n} B`;
  const kb = n / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;
  const gb = mb / 1024;
  return `${gb.toFixed(1)} GB`;
}

export function toFileList(files: File[]): FileList {
  const dt = new DataTransfer();
  files.forEach((f) => dt.items.add(f));
  return dt.files;
}

export function fileAccepted(file: File, accept: string) {
  if (!accept) return true;
  const rules = accept.split(",").map((s) => s.trim().toLowerCase());
  const name = file.name.toLowerCase();
  const mime = (file.type || "").toLowerCase();

  return rules.some((rule) => {
    if (!rule) return true;
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) {
      const group = rule.slice(0, -2);
      return mime.startsWith(group + "/");
    }
    return mime === rule;
  });
}
