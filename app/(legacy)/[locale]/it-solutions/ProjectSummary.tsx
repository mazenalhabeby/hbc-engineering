"use client";
import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { type ProjectRequestForm } from "./schema";

export function Summary({ data }: { data: ProjectRequestForm }) {
  const t = useTranslations("form.summary");
  const rows = useMemo(
    () =>
      [
        { k: t("fullName"), v: data.fullName },
        { k: t("company"), v: data.company },
        { k: t("email"), v: data.email },
        { k: t("phone"), v: data.phone || "—" },
        { k: t("country"), v: data.country },
        { k: t("projectType"), v: data.projectType },
        { k: t("summary"), v: data.brief },
        { k: t("goals"), v: data.goals },
        {
          k: t("features"),
          v: (data.features ?? []).join(", ") || "—",
        },
        { k: t("expectedUsers"), v: data.expectedUsers || "—" },
        { k: t("deadline"), v: data.deadline || "—" },
        { k: t("timeline"), v: data.timelineFlex },
        { k: t("budget"), v: data.budget || "—" },
        { k: t("engagement"), v: data.procurement || "—" },
        { k: t("success"), v: data.success },
        { k: t("risks"), v: data.risks || "—" },
        {
          k: t("integrations"),
          v: (data.integrations ?? []).join(", ") || "—",
        },
        { k: t("auth"), v: data.auth },
        { k: t("residency"), v: data.residency },
        {
          k: t("compliance"),
          v: (data.compliance ?? []).join(", ") || "—",
        },
      ] as const,
    [data, t]
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <table className="w-full text-sm">
        <tbody>
          {rows.map((r) => (
            <tr key={r.k} className="odd:bg-slate-50">
              <td className="w-48 px-4 py-2 font-medium text-slate-700">
                {r.k}
              </td>
              <td className="px-4 py-2 text-slate-700">{r.v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
