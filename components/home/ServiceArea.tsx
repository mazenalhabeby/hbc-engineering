import { C, FONT_HEAD, eyebrow, heading, lead } from "./tokens";

const OFFICES = [
  {
    label: "Headquarters · USA",
    name: "HBC USA Inc.",
    city: "Dallas, Texas",
    address: ["4245 N Central Expy, Suite 490", "Dallas, TX 75205, USA"],
  },
  {
    label: "Headquarters · Austria",
    name: "HBC GmbH",
    city: "Upper Austria",
    address: ["Kapellenstraße 30", "4664 Laakirchen, Austria"],
  },
];

export default function ServiceArea() {
  return (
    <section style={{ background: C.sand, padding: "96px 0" }}>
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
        <div style={{ flex: "1 1 420px", minWidth: 0 }}>
          <div style={eyebrow()}>Service area</div>
          <h2 style={heading(56, { margin: "0 0 20px" })}>Texas-Based. Nationwide Reach.</h2>
          <p style={lead(17, { margin: 0 })}>
            Headquartered in Dallas, we mobilize supervisor-led crews to industrial sites across the United States — one
            point of contact and one set of standards, wherever the job is.
          </p>
        </div>
        <div
          style={{
            flex: "1 1 520px",
            minWidth: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
            gap: 16,
          }}
        >
          {OFFICES.map((o) => (
            <div key={o.name} style={{ background: C.white, borderRadius: 6, borderTop: `4px solid ${C.red}`, padding: 28 }}>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: ".14em",
                  textTransform: "uppercase",
                  color: C.red,
                  marginBottom: 8,
                }}
              >
                {o.label}
              </div>
              <div
                style={{
                  fontFamily: FONT_HEAD,
                  fontWeight: 700,
                  fontSize: 30,
                  lineHeight: 1.05,
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                {o.name}
              </div>
              <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 8 }}>{o.city}</div>
              <div style={{ fontSize: 15, lineHeight: 1.6, color: C.slate }}>
                {o.address[0]}
                <br />
                {o.address[1]}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
