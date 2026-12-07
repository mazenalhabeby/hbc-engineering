import { C, FONT_HEAD, eyebrow, heading } from "./tokens";

const STEPS = [
  { no: "01", title: "Engineer", text: "Site assessment, concept, design and a fixed proposal with schedule and budget." },
  { no: "02", title: "Build & Install", text: "Self-performed mechanical, electrical and controls work under one on-site supervisor." },
  { no: "03", title: "Commission", text: "Testing, start-up and documented handover with safety sign-off." },
  { no: "04", title: "Maintain", text: "Preventive maintenance, 24/7 response and continuous optimization." },
];

export default function Process() {
  return (
    <section style={{ padding: "112px 0" }}>
      <div className="wrap">
        <div style={eyebrow()}>The full lifecycle</div>
        <h2 style={heading(56, { margin: "0 0 48px" })}>One Partner. Start to Finish. No Hand-Offs.</h2>
        <div className="grid4">
          {STEPS.map((s) => (
            <div key={s.no} style={{ borderTop: `3px solid ${C.red}`, paddingTop: 20 }}>
              <div style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 64, color: "#E2D9CB", lineHeight: 1 }}>{s.no}</div>
              <div style={{ fontWeight: 700, fontSize: 20, margin: "8px 0" }}>{s.title}</div>
              <div style={{ fontSize: 15, lineHeight: 1.6, color: C.slate }}>{s.text}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
