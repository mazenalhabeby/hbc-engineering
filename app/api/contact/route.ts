import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/schemas/contact";
import { TURNSTILE_FIELD, formDataToObject } from "@/lib/schemas/common";
import { contactEmails } from "@/lib/server/email/contact";
import { honeypotResponse, parseInput, serverError } from "@/lib/server/forms";
import { fromContact, getTransporter, recipients } from "@/lib/server/mail";
import { emailI18n } from "@/lib/server/i18n";
import { guard, tooLarge } from "@/lib/server/security";
import { verifyTurnstile } from "@/lib/server/turnstile";

export async function POST(request: NextRequest) {
  try {
    const big = tooLarge(request, 100_000);
    if (big) return big;

    const input = formDataToObject(await request.formData());
    if (input.website) return honeypotResponse(); // hidden field: only bots fill it

    const captcha = await verifyTurnstile(request, input[TURNSTILE_FIELD]);
    if (captcha) return captcha;

    const parsed = parseInput(contactSchema, input);
    if ("response" in parsed) return parsed.response;
    const data = parsed.data;

    const limited = guard(request, "contact", data.email);
    if (limited) return limited;

    const i18n = await emailI18n(data.locale); // confirmation goes out in the visitor's language
    const { office, confirmation } = contactEmails(data, recipients.office(), i18n);
    const transporter = getTransporter();
    await transporter.sendMail({ from: fromContact(), to: recipients.contact(), replyTo: data.email, ...office });
    await transporter.sendMail({ from: fromContact(), to: data.email, ...confirmation });

    return NextResponse.json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    return serverError("Contact form submission error", error);
  }
}
