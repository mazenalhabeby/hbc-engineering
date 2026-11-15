import { NextRequest, NextResponse } from "next/server";
import { clientIp } from "./security";

/**
 * Cloudflare Turnstile check. If TURNSTILE_SECRET_KEY is not set the check is skipped,
 * so forms keep working until a key is configured. Once set, it fails closed.
 * Returns an error response, or null when the request may proceed.
 */
export async function verifyTurnstile(
  request: NextRequest,
  token: unknown
): Promise<NextResponse | null> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return null;

  if (typeof token !== "string" || !token) {
    return NextResponse.json({ error: "Please complete the CAPTCHA challenge" }, { status: 400 });
  }
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: clientIp(request) }),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json()) as { success?: boolean };
    if (data.success) return null;
  } catch (error) {
    console.error("Turnstile verification error:", error);
  }
  return NextResponse.json(
    { error: "CAPTCHA verification failed. Please try again." },
    { status: 400 }
  );
}
