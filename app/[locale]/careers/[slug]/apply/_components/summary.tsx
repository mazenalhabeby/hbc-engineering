"use client";
import * as React from "react";
import { useTranslations } from "next-intl";
import { type FieldErrors } from "react-hook-form";
import { type ApplyFormData } from "../schema";

export function SummarySection({
  title,
  onEdit,
  children,
}: {
  title: string;
  onEdit?: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("careers.apply");
  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-900">{title}</h4>
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="text-xs font-medium text-blue-700 underline-offset-4 hover:underline"
          >
            {t("edit")}
          </button>
        )}
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</dl>
    </div>
  );
}

export function KV({
  label,
  value,
  isLink = false,
}: {
  label: string;
  value?: string;
  isLink?: boolean;
}) {
  const display =
    value && value !== "undefined" && value !== "null" && value !== ""
      ? value
      : "—";
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-slate-800">
        {isLink && display !== "—" ? (
          <a
            href={display}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2"
          >
            {display}
          </a>
        ) : (
          display
        )}
      </dd>
    </div>
  );
}

export function getErr(errors: FieldErrors<ApplyFormData>, name: string) {
  const e = errors?.[name as keyof typeof errors];
  return e?.message as string | undefined;
}

export function fileNameFromFileList(fl?: FileList) {
  return fl && fl[0]?.name ? fl[0].name : "—";
}

export function fileNamesFromFileList(fl?: FileList) {
  return fl && fl.length
    ? Array.from(fl)
        .map((f) => f.name)
        .join(", ")
    : "—";
}
