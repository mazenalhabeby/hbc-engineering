import { NextRequest, NextResponse } from "next/server";
import { corporateSchema } from "@/lib/schemas/corporate";
import { TURNSTILE_FIELD } from "@/lib/schemas/common";
import { corporateEmails } from "@/lib/server/email/corporate";
import { parseInput, serverError } from "@/lib/server/forms";
import { fromContact, getTransporter, recipients } from "@/lib/server/mail";
import { emailI18n } from "@/lib/server/i18n";
import { checkRequest, guard } from "@/lib/server/security";
import { verifyTurnstile } from "@/lib/server/turnstile";

export async function POST(request: NextRequest) {
  try {
    const checked = checkRequest(request, 100_000, ["json"]);
    if ("response" in checked) return checked.response;

    let input: Record<string, unknown>;
    try {
      input = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const captcha = await verifyTurnstile(request, input[TURNSTILE_FIELD]);
    if (captcha) return captcha;

    const parsed = parseInput(corporateSchema, input);
    if ("response" in parsed) return parsed.response;
    const data = parsed.data;

    const limited = guard(request, "corporate", data.email);
    if (limited) return limited;

    const i18n = await emailI18n(data.locale); // confirmation goes out in the visitor's language
    const { office, confirmation } = corporateEmails(data, recipients.office(), i18n);
    const transporter = getTransporter();
    await transporter.sendMail({ from: fromContact(), to: recipients.corporate(), replyTo: data.email, ...office });
    await transporter.sendMail({ from: fromContact(), to: data.email, replyTo: recipients.office(), ...confirmation });

    return NextResponse.json({ success: true, message: "Meeting request sent successfully" });
  } catch (error) {
    return serverError("Corporate form submission error", error);
  }
}
