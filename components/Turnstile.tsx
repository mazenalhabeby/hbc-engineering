"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

type TurnstileApi = {
  render: (el: HTMLElement, opts: { sitekey: string; theme?: string; appearance?: string }) => string;
  remove: (id: string) => void;
  reset: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

/** Tokens are single-use: call after every submit attempt so the next one gets a fresh token. */
export function resetTurnstile() {
  window.turnstile?.reset();
}

/**
 * Cloudflare Turnstile widget. Renders nothing when NEXT_PUBLIC_TURNSTILE_SITE_KEY is unset,
 * so forms work unchanged until a key is configured. Place it INSIDE the <form>: Turnstile adds
 * a hidden `cf-turnstile-response` field there, which the API routes verify.
 * `interaction-only` hides the widget unless Cloudflare needs the visitor to do something.
 */
export default function Turnstile({ interactionOnly = false }: { interactionOnly?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    let widgetId: string | undefined;
    const mount = () => {
      if (widgetId || !ref.current || !window.turnstile) return;
      widgetId = window.turnstile.render(ref.current, {
        sitekey: SITE_KEY,
        theme: "auto",
        appearance: interactionOnly ? "interaction-only" : "always",
      });
    };
    mount();
    const poll = window.setInterval(() => {
      mount();
      if (widgetId) window.clearInterval(poll);
    }, 200);
    return () => {
      window.clearInterval(poll);
      if (widgetId) window.turnstile?.remove(widgetId);
    };
  }, [interactionOnly]);

  if (!SITE_KEY) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="lazyOnload" />
      <div ref={ref} className="my-2" />
    </>
  );
}
