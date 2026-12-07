import { NextRequest, NextResponse } from "next/server";
import { MAX_APPLY_REQUEST_BYTES, applySchema, validateApplicationFiles } from "@/lib/schemas/apply";
import { TURNSTILE_FIELD, formDataToObject } from "@/lib/schemas/common";
import { applicationEmails } from "@/lib/server/email/apply";
import { parseInput, serverError } from "@/lib/server/forms";
import { fromCareers, getTransporter, recipients } from "@/lib/server/mail";
import { emailI18n } from "@/lib/server/i18n";
import { checkRequest, guard } from "@/lib/server/security";
import { verifyTurnstile } from "@/lib/server/turnstile";

const safeName = (n: string) => n.replace(/[^\w.\- ]/g, "_").slice(-100) || "file";

export async function POST(request: NextRequest) {
  try {
    const checked = checkRequest(request, MAX_APPLY_REQUEST_BYTES, ["form"]);
    if ("response" in checked) return checked.response;

    const formData = await request.formData();
    const captcha = await verifyTurnstile(request, formData.get(TURNSTILE_FIELD));
    if (captcha) return captcha;

    const parsed = parseInput(applySchema, formDataToObject(formData));
    if ("response" in parsed) return parsed.response;
    const data = parsed.data;

    // Files are validated here too: browser-side checks can't be trusted.
    const uploads = validateApplicationFiles(formData.get("cv"), formData.getAll("files"));
    if ("error" in uploads) return NextResponse.json({ error: uploads.error }, { status: 400 });

    const limited = guard(request, "apply", data.email, 5);
    if (limited) return limited;

    const attachments = await Promise.all(
      [uploads.cv, ...uploads.extras].map(async (f) => ({
        filename: safeName(f.name),
        content: Buffer.from(await f.arrayBuffer()),
      }))
    );

    const applicationId = `${data.slug || "application"}-${Date.now()}`;
    // The applicant's confirmation goes out in their language; HR keeps the English title
    const i18n = await emailI18n(data.locale);
    const titleKey = `jobs.${data.slug}.title`;
    const positionLocal = data.slug && i18n.tc.has(titleKey) ? i18n.tc(titleKey) : data.position;
    const { hr, confirmation } = applicationEmails(
      data,
      { cvName: safeName(uploads.cv.name), extraNames: uploads.extras.map((f) => safeName(f.name)) },
      recipients.careers(),
      applicationId,
      i18n,
      positionLocal
    );

    const transporter = getTransporter();
    await transporter.sendMail({ from: fromCareers(), to: recipients.applications(), replyTo: data.email, attachments, ...hr });
    await transporter.sendMail({ from: fromCareers(), to: data.email, replyTo: recipients.careers(), ...confirmation });

    return NextResponse.json({ success: true, message: "Application submitted successfully", applicationId });
  } catch (error) {
    return serverError("Application submission error", error);
  }
}
