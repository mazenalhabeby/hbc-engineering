"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { INTRO_END_EVENT, isIntroActive } from "./introState";
import { C } from "./tokens";

const KEY = "hbc-cookie-consent";
const OPEN_EVENT = "hbc:cookie-settings";

function getConsent(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}
function setConsent(v: "accepted" | "declined") {
  try {
    localStorage.setItem(KEY, v);
  } catch {}
}

/** Runs only after "Accept". Add analytics here (e.g. Google Analytics 4). */
function loadAnalytics() {}

/** Footer link that re-opens the cookie banner. */
export function CookieSettingsLink({ style }: { style?: CSSProperties }) {
  return (
    <a
      href="#"
      data-cookie="settings"
      style={style}
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event(OPEN_EVENT));
      }}
    >
      Cookie Settings
    </a>
  );
}

const btn: CSSProperties = {
  height: 44,
  padding: "0 20px",
  fontWeight: 700,
  fontSize: 14,
  borderRadius: 4,
  cursor: "pointer",
  color: C.white,
};

export default function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = getConsent();
    // While the intro plays the banner waits; it appears when the intro ends.
    // Intentional: consent lives in localStorage, readable only after hydration; the banner renders
    // hidden on the server and opens here, so server and client HTML stay identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(!consent && !isIntroActive());
    if (consent === "accepted") loadAnalytics();
    const reopen = () => setOpen(true);
    const afterIntro = () => {
      if (!getConsent()) setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    window.addEventListener(INTRO_END_EVENT, afterIntro);
    return () => {
      window.removeEventListener(OPEN_EVENT, reopen);
      window.removeEventListener(INTRO_END_EVENT, afterIntro);
    };
  }, []);

  return (
    <div id="cookie-banner" hidden={!open}>
      <div
        role="region"
        aria-label="Cookie consent"
        style={{
          position: "fixed",
          left: 16,
          right: 16,
          bottom: 16,
          zIndex: 50,
          maxWidth: 980,
          margin: "0 auto",
          background: C.navy,
          color: C.white,
          borderRadius: 8,
          boxShadow: "0 20px 50px rgba(0,0,0,.35)",
          padding: "20px 24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "16px 24px",
        }}
      >
        <div style={{ flex: "1 1 420px", fontSize: 14, lineHeight: 1.6, color: "#E6EAF0" }}>
          We use essential cookies to run this site. With your consent, we would also use analytics cookies to understand
          how the site is used. See our{" "}
          <Link href="/privacy" style={{ color: C.white, textDecoration: "underline" }}>
            Privacy Policy
          </Link>
          .
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <button
            type="button"
            data-cookie="decline"
            style={{ ...btn, border: `2px solid ${C.white}`, background: "transparent" }}
            onClick={() => {
              setConsent("declined");
              setOpen(false);
            }}
          >
            Decline
          </button>
          <button
            type="button"
            data-cookie="accept"
            style={{ ...btn, border: 0, background: C.red }}
            onClick={() => {
              setConsent("accepted");
              setOpen(false);
              loadAnalytics();
            }}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
