import { NextRequest, NextResponse } from "next/server";
import { contactSchema } from "@/lib/schemas/contact";
import { quoteSchema, isQuote } from "@/lib/schemas/quote";
import { TURNSTILE_FIELD, formDataToObject } from "@/lib/schemas/common";
import { contactEmails, type ContactMailInput } from "@/lib/server/email/contact";
import { honeypotResponse, parseInput, serverError } from "@/lib/server/forms";
import { fromContact, getTransporter, recipients } from "@/lib/server/mail";
import { emailI18n } from "@/lib/server/i18n";
import { checkRequest, guard, type BodyKind } from "@/lib/server/security";
import { verifyTurnstile } from "@/lib/server/turnstile";

/**
 * POST /api/contact serves two forms:
 * - the homepage quote form (components/home/QuoteForm.tsx): JSON via fetch, or a plain form post
 *   when JavaScript is off. Recognised by its `requestType` field. Office notification only.
 * - the legacy contact form (components/ContactForm.tsx): multipart FormData with `consent`.
 */
export async function POST(request: NextRequest) {
  try {
    const checked = checkRequest(request, 100_000, ["form", "json"]);
    if ("response" in checked) return checked.response;

    const input = await readInput(request, checked.kind);
    if (!input) return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    if (input.website) return honeypotResponse(); // hidden field: only bots fill it

    const quote = isQuote(input);
    // A plain browser form post (JavaScript off) gets sent back to the form instead of a JSON page.
    const plainPost = quote && checked.kind === "form" && (request.headers.get("accept") || "").includes("text/html");
    const reply = (res: NextResponse) => (plainPost ? backToForm(request) : res);

    // The quote form has no CAPTCHA widget; it relies on the honeypot, origin check and rate limits.
    if (!quote) {
      const captcha = await verifyTurnstile(request, input[TURNSTILE_FIELD]);
      if (captcha) return captcha;
    }

    const parsed: { data: ContactMailInput } | { response: NextResponse } = quote
      ? parseInput(quoteSchema, input)
      : parseInput(contactSchema, input);
    if ("response" in parsed) return reply(parsed.response);
    const data = parsed.data;

    const limited = guard(request, "contact", data.email);
    if (limited) return reply(limited);

    const i18n = await emailI18n(data.locale); // confirmation goes out in the visitor's language
    const { office, confirmation } = contactEmails(data, recipients.office(), i18n);
    const transporter = getTransporter();
    await transporter.sendMail({ from: fromContact(), to: recipients.contact(), replyTo: { name: data.name, address: data.email }, ...office });
    // Only the CAPTCHA-protected contact form confirms to the visitor. The quote form has no CAPTCHA,
    // so mailing the address it was given would let anyone use us to send mail to strangers.
    if (!quote) await transporter.sendMail({ from: fromContact(), to: data.email, replyTo: recipients.office(), ...confirmation });

    return reply(NextResponse.json({ success: true, message: "Message sent successfully" }));
  } catch (error) {
    return serverError("Contact form submission error", error);
  }
}

async function readInput(request: NextRequest, kind: BodyKind): Promise<Record<string, unknown> | null> {
  try {
    if (kind === "form") return formDataToObject(await request.formData());
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 303 back to the quote section of the page the form was posted from (same site only). */
function backToForm(request: NextRequest): NextResponse {
  let target = new URL("/", request.nextUrl);
  try {
    const ref = new URL(request.headers.get("referer") || "");
    if (ref.host === request.nextUrl.host || ref.host === request.headers.get("host")) target = ref;
  } catch {}
  target.hash = "quote";
  return NextResponse.redirect(target, 303);
}
