import { C, heading } from "./tokens";

export default function CareersBanner() {
  return (
    <section id="careers" style={{ background: C.red, color: C.white, padding: "80px 0" }}>
      <div
        className="wrap"
        style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 32 }}
      >
        <div style={{ flex: "1 1 560px", minWidth: 0 }}>
          <h2 style={heading(52, { margin: "0 0 12px" })}>Build Your Career With HBC</h2>
          <p style={{ fontSize: 18, lineHeight: 1.55, margin: 0 }}>
            We&apos;re hiring in Dallas: industrial mechanics, industrial electricians, Siemens S7 PLC programmers and
            office staff — working on projects across the US.
          </p>
        </div>
        <a
          href="#positions"
          style={{ background: C.navy, color: C.white, fontWeight: 700, fontSize: 16, padding: "18px 30px", borderRadius: 4 }}
        >
          View Open Positions
        </a>
      </div>
    </section>
  );
}
