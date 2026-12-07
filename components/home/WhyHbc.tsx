import { C, FONT_HEAD, eyebrow, heading } from "./tokens";

const REASONS = [
  {
    title: "Single-Source Accountability",
    text: "One master service agreement, one project lead, one invoice — across mechanical, electrical, fire protection, controls and IT.",
  },
  {
    title: "Downtime-First Planning",
    text: "Relocations, rebuilds and upgrades scheduled around your production — nights, weekends and planned shutdowns.",
  },
  {
    title: "Scalable Crews, Fast Mobilization",
    text: "From a single technician to a full turnaround team — supervisor-led and on site within days.",
  },
];

export default function WhyHbc() {
  return (
    <section style={{ padding: "112px 0 0" }}>
      <div className="wrap">
        <div style={eyebrow()}>Why enterprise leaders choose HBC</div>
        <h2 style={heading(56, { margin: "0 0 48px", maxWidth: 860 })}>From First Drawing to Daily Uptime.</h2>
        <div className="grid3">
          {REASONS.map((r) => (
            <div key={r.title} style={{ padding: 32, background: C.navy, color: C.white, borderRadius: 6 }}>
              <div
                style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 26, textTransform: "uppercase", marginBottom: 10 }}
              >
                {r.title}
              </div>
              <div style={{ fontSize: 15, lineHeight: 1.6, color: C.mist }}>{r.text}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
