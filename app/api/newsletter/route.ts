import { NextRequest, NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/schemas/newsletter";
import { TURNSTILE_FIELD, formDataToObject } from "@/lib/schemas/common";
import { newsletterEmails } from "@/lib/server/email/newsletter";
import { honeypotResponse, parseInput, serverError } from "@/lib/server/forms";
import { fromContact, getTransporter, recipients } from "@/lib/server/mail";
import { emailI18n } from "@/lib/server/i18n";
import { checkRequest, guard } from "@/lib/server/security";
import { verifyTurnstile } from "@/lib/server/turnstile";

export async function POST(request: NextRequest) {
  try {
    const checked = checkRequest(request, 20_000, ["form"]);
    if ("response" in checked) return checked.response;

    const input = formDataToObject(await request.formData());
    if (input.website) return honeypotResponse();

    const captcha = await verifyTurnstile(request, input[TURNSTILE_FIELD]);
    if (captcha) return captcha;

    const parsed = parseInput(newsletterSchema, input);
    if ("response" in parsed) return parsed.response;
    const data = parsed.data;

    const limited = guard(request, "newsletter", data.email);
    if (limited) return limited;

    const i18n = await emailI18n(data.locale); // confirmation goes out in the visitor's language
    const { office, confirmation } = newsletterEmails(data, recipients.office(), i18n);
    const transporter = getTransporter();
    await transporter.sendMail({ from: fromContact(), to: recipients.newsletter(), replyTo: data.email, ...office });
    await transporter.sendMail({ from: fromContact(), to: data.email, replyTo: recipients.office(), ...confirmation });

    return NextResponse.json({ success: true, message: "Thank you for subscribing to our newsletter!" });
  } catch (error) {
    return serverError("Newsletter subscription error", error);
  }
}
