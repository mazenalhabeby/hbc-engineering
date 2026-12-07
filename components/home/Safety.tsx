import Image from "next/image";
import { C, FONT_HEAD, eyebrow, heading } from "./tokens";

const CERTS = [
  { title: "OSHA", text: "30-Hour certified" },
  { title: "NFPA 70E", text: "Electrical safety practices" },
  { title: "LOTO", text: "Lockout / Tagout on every job" },
  { title: "On-Site Supervisor", text: "Scope, schedule & safety plan on track" },
];

export default function Safety() {
  return (
    <section style={{ position: "relative", overflow: "hidden", color: C.white, padding: "112px 0", background: C.navy }}>
      {/* Not using `fill`: the image covers only the right 52% (100% on mobile via .saf-img). */}
      <Image
        src="/assets/img/safety.webp"
        alt="Yellow safety hard hat with lockout/tagout padlocks and danger tags"
        width={1200}
        height={800}
        sizes="(max-width: 700px) 100vw, 52vw"
        className="saf-img"
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          width: "52%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "50% 55%",
        }}
      />
      <div
        className="saf-ov"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, #15223B 0%, #15223B 48%, rgba(21,34,59,.5) 56%, rgba(21,34,59,0) 68%)",
        }}
      />
      <div className="wrap" style={{ position: "relative" }}>
        <div style={{ maxWidth: 540 }}>
          <div style={eyebrow(C.coral)}>Safety &amp; Compliance</div>
          <h2 style={heading(56, { margin: "0 0 24px" })}>Certified to Work Your Site.</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: C.mist, margin: 0 }}>
            Every job starts with a site-specific safety plan, lockout/tagout and a pre-task briefing. We document
            everything so your EHS team and insurers don&apos;t have to chase us.
          </p>
          <div
            style={{ marginTop: 40, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}
          >
            {CERTS.map((c) => (
              <div
                key={c.title}
                style={{
                  border: "1px solid rgba(255,255,255,.18)",
                  borderRadius: 6,
                  padding: 24,
                  background: "rgba(21,34,59,.72)",
                }}
              >
                <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 26 }}>{c.title}</div>
                <div style={{ fontSize: 14, color: C.mist, marginTop: 4 }}>{c.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
