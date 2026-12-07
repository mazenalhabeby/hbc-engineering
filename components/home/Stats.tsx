import { C, FONT_HEAD } from "./tokens";

const STATS = [
  { value: "2,000+", label: "Satisfied clients" },
  { value: "750+", label: "Projects completed" },
  { value: "10+ yrs", label: "Field experience, USA & Europe" },
  { value: "24/7", label: "Service & support" },
];

export default function Stats() {
  return (
    <section style={{ background: C.sand, borderBottom: `1px solid ${C.line}` }}>
      <div className="wrap grid4" style={{ paddingTop: 48, paddingBottom: 48 }}>
        {STATS.map((s) => (
          <div key={s.label} style={{ borderLeft: `3px solid ${C.red}`, paddingLeft: 20 }}>
            <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 56, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 15, color: C.slate, marginTop: 6 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
