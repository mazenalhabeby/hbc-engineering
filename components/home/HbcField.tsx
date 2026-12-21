import Image from "next/image";
import { C, btnOutline, btnPrimary, heading, lead } from "./tokens";

const FEATURES = [
  { title: "Live dispatch board", text: "Assign technicians and follow every job from created to closed in real time." },
  { title: "GPS & geofenced clock-in", text: "Background route tracking and verified attendance at the assigned site." },
  { title: "Works offline", text: "Photos, notes and reports sync automatically when signal returns." },
  { title: "Signed service reports", text: "Technician and customer sign on the device. Invoicing in the same system." },
];

const storeBadge = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  background: "#000000",
  color: C.white,
  padding: "10px 16px",
  borderRadius: 8,
  fontWeight: 600,
} as const;

export default function HbcField() {
  return (
    <section id="hbcfield" style={{ background: C.sand, padding: "112px 0", overflow: "hidden" }}>
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 64, alignItems: "center" }}>
        <div style={{ flex: "1 1 440px", minWidth: 0 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              background: C.navy,
              color: C.white,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: ".12em",
              textTransform: "uppercase",
              padding: "8px 14px",
              borderRadius: 99,
              marginBottom: 20,
            }}
          >
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#2FCB7E" }} />
            Built by HBC · HBC Field
          </div>
          <h2 style={heading(64, { lineHeight: 0.98, margin: "0 0 20px" })}>
            The Field,
            <br />
            Under Control.
          </h2>
          <p style={lead(18, { margin: "0 0 32px" })}>
            Our crews don&apos;t run on clipboards. Every HBC job is dispatched, tracked and closed in{" "}
            <strong style={{ color: C.navy }}>HBC Field</strong> — the field service platform we built for our own
            operations. You see live status, GPS-verified attendance and signed service reports. Now any field team can
            use it.
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 24,
              marginBottom: 36,
            }}
          >
            {FEATURES.map((f) => (
              <div key={f.title} style={{ display: "flex", gap: 14 }}>
                <div style={{ flex: "0 0 10px", height: 10, background: C.red, marginTop: 7 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 4 }}>{f.title}</div>
                  <div style={{ fontSize: 15, lineHeight: 1.55, color: C.slate }}>{f.text}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", marginBottom: 20 }}>
            <a href="https://hbcfield.com/login?mode=register" style={btnPrimary(16, "18px 28px")}>
              Start 14-Day Free Trial
            </a>
            <a href="https://www.hbcfield.com" style={btnOutline(16, "16px 26px", C.navy)}>
              Explore HBC Field →
            </a>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", fontSize: 14, color: C.muted }}>
            <a href="https://apps.apple.com/app/id6762745260" style={storeBadge}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8c-1.6 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.8 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7c1.2 0 2-1.1 2.8-2.2.9-1.3 1.2-2.5 1.2-2.6 0 0-2.3-.9-2.3-3.7zM14.2 5.8c.6-.8 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3z" />
              </svg>
              App Store
            </a>
            <a href="https://play.google.com/store/apps/details?id=com.hbcfield.app" style={storeBadge}>
              <svg width="16" height="18" viewBox="0 0 24 26" fill="#ffffff" aria-hidden="true">
                <path d="M1 1l13 12L1 25c-.5-.3-.8-.8-.8-1.5V2.5C.2 1.8.5 1.3 1 1zm14.4 13.4l3 3L4 25.6zm0-2.8L4 .4l14.4 8.2zm4.5-1.4l3 1.7c1 .6 1 1.6 0 2.2l-3 1.7-3.3-2.8z" />
              </svg>
              Google Play
            </a>
            <span>No credit card required · Web, iOS &amp; Android</span>
          </div>
        </div>

        {/* Device mock-ups */}
        <div className="fdev" style={{ flex: "1 1 560px", minWidth: 0, position: "relative", paddingBottom: 90, paddingRight: 40 }}>
          <div style={{ background: C.navyDeep, borderRadius: 12, padding: 10, boxShadow: "0 30px 60px rgba(21,34,59,.3)" }}>
            <div style={{ display: "flex", gap: 6, padding: "2px 4px 9px" }}>
              {[C.coral, "#F4C04E", "#2FCB7E"].map((dot) => (
                <span key={dot} style={{ width: 10, height: 10, borderRadius: "50%", background: dot }} />
              ))}
            </div>
            <Image
              src="/assets/img/hbcfield-dashboard.webp"
              alt="HBC Field dashboard in the web app"
              width={1568}
              height={560}
              sizes="(max-width: 1100px) 100vw, 600px"
              style={{ width: "100%", height: "auto", display: "block", borderRadius: 4 }}
            />
          </div>
          <div
            className="fphone"
            style={{
              position: "absolute",
              right: 0,
              bottom: 0,
              width: "28%",
              minWidth: 130,
              maxWidth: 210,
              background: C.navyDeep,
              borderRadius: 26,
              padding: 7,
              boxShadow: "0 24px 48px rgba(21,34,59,.4)",
            }}
          >
            <Image
              src="/assets/img/hbcfield-mobile.webp"
              alt="HBC Field technician app home screen"
              width={404}
              height={873}
              sizes="220px"
              style={{ width: "100%", height: "auto", display: "block", borderRadius: 20 }}
            />
          </div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 16 }}>Real screens: HBC Field web dashboard &amp; technician app</div>
        </div>
      </div>
    </section>
  );
}
