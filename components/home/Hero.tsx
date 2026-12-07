import BackgroundVideo from "./BackgroundVideo";
import { C, EMAIL, EMAIL_HREF, FONT_HEAD, PHONE, PHONE_HREF, btnOutline, btnPrimary } from "./tokens";

const PROMISES = [
  "✓ Response within 1 business day",
  "✓ Crews on site within days, not weeks",
  "✓ Engineering + maintenance under one contract",
];

export default function Hero() {
  return (
    <section id="top" style={{ position: "relative", overflow: "hidden", color: C.white, background: C.navy }}>
      <BackgroundVideo src="/assets/video/hero-loop.mp4" poster="/assets/img/hero-poster.webp" />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(21,34,59,.94) 0%, rgba(21,34,59,.78) 55%, rgba(21,34,59,.55) 100%)",
        }}
      />
      <div
        className="wrap"
        style={{
          position: "relative",
          display: "flex",
          flexWrap: "wrap",
          gap: 56,
          alignItems: "center",
          paddingTop: 104,
          paddingBottom: 112,
        }}
      >
        <div style={{ flex: "999 1 560px", minWidth: 0 }}>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 600,
              fontSize: 18,
              letterSpacing: ".18em",
              textTransform: "uppercase",
              color: C.coral,
              marginBottom: 20,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              style={{ verticalAlign: -2, marginRight: 8 }}
            >
              <path d="M12 2l2.9 6.9 7.1.6-5.4 4.7 1.6 7.3L12 17.8 5.8 21.5l1.6-7.3L2 9.5l7.1-.6z" />
            </svg>
            Engineering &amp; Maintenance · Texas-Based, Nationwide
          </div>
          <h2
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 84,
              lineHeight: 0.98,
              margin: "0 0 24px",
              textTransform: "uppercase",
              letterSpacing: ".01em",
            }}
          >
            We Build It.
            <br />
            We Keep It Running.
          </h2>
          <p style={{ fontSize: 20, lineHeight: 1.55, color: C.mist, maxWidth: 640, margin: "0 0 40px" }}>
            From engineering and new production lines to supervisor-led maintenance crews — HBC designs, installs,
            commissions and maintains industrial facilities across the United States. One partner for the full
            lifecycle, headquartered in Dallas, Texas.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            <a href="#quote" style={btnPrimary(16, "18px 30px")}>Request a Proposal</a>
            <a href="#quote" style={btnOutline(16, "16px 28px")}>Schedule an Executive Briefing</a>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 24, marginTop: 40, fontSize: 14, color: C.mist }}>
            {PROMISES.map((p) => (
              <span key={p}>{p}</span>
            ))}
          </div>
        </div>

        {/* Emergency card */}
        <div
          style={{
            flex: "1 1 340px",
            minWidth: 0,
            background: C.white,
            color: C.navy,
            borderRadius: 6,
            padding: 32,
            boxShadow: "0 24px 48px rgba(0,0,0,.35)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              color: C.coral,
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: ".12em",
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 9v4M12 17h.01" />
              <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
            </svg>
            Line down?
          </div>
          <div
            style={{
              fontFamily: FONT_HEAD,
              fontWeight: 700,
              fontSize: 34,
              lineHeight: 1.05,
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            24/7 Emergency Response
          </div>
          <p style={{ fontSize: 15, lineHeight: 1.55, color: C.slate, margin: "0 0 24px" }}>
            Hydraulic, electrical, mechanical and PLC troubleshooting — technicians dispatched day or night.
          </p>
          <a
            href={PHONE_HREF}
            style={{
              display: "block",
              textAlign: "center",
              background: C.navy,
              color: C.white,
              fontWeight: 700,
              fontSize: 20,
              padding: 18,
              borderRadius: 4,
              marginBottom: 12,
            }}
          >
            {PHONE}
          </a>
          <div style={{ fontSize: 13, color: C.muted, textAlign: "center" }}>
            Or email <a href={EMAIL_HREF}>{EMAIL}</a>
          </div>
        </div>
      </div>
    </section>
  );
}
