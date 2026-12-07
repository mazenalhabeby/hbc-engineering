import { US_ENTITY } from "@/lib/company";
import QuoteForm from "./QuoteForm";
import { C, EMAIL, EMAIL_HREF, PHONE, PHONE_HREF, eyebrow, heading, lead } from "./tokens";

const LEADERS = [
  { name: "Patrick Fletzberger", role: "CEO, HBC USA Inc.", email: "p.fletzberger@hbc-group.us", phone: PHONE, phoneHref: PHONE_HREF },
  { name: "Ing. Andreas Holub", role: "CFO, HBC USA Inc.", email: "a.holub@hbc-group.us", phone: "+1 (469) 503-0355", phoneHref: "tel:+14695030355" },
];

export default function QuoteSection() {
  return (
    <section id="quote" style={{ padding: "112px 0" }}>
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 64 }}>
        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          <div style={eyebrow()}>Get started</div>
          <h2 style={heading(56, { margin: "0 0 20px" })}>Let&apos;s Talk About Your Operations</h2>
          <p style={lead(17, { margin: "0 0 32px" })}>
            Request a proposal or a 30-minute executive briefing. A senior project lead — not a call center — responds
            within one business day.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 14, fontSize: 16 }}>
            <div>
              <span style={{ fontWeight: 700 }}>Phone:</span> <a href={PHONE_HREF}>{PHONE}</a>
            </div>
            <div>
              <span style={{ fontWeight: 700 }}>Email:</span> <a href={EMAIL_HREF}>{EMAIL}</a>
            </div>
            <div>
              <span style={{ fontWeight: 700 }}>{US_ENTITY.name}:</span> {US_ENTITY.lines.join(", ")}
            </div>
            <div
              style={{
                marginTop: 12,
                padding: 24,
                background: C.sand,
                borderLeft: `4px solid ${C.red}`,
                borderRadius: 4,
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: ".12em",
                  textTransform: "uppercase",
                  color: C.red,
                  marginBottom: 14,
                }}
              >
                Talk to our leadership directly
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 20 }}>
                {LEADERS.map((l) => (
                  <div key={l.email}>
                    <div style={{ fontWeight: 700 }}>{l.name}</div>
                    <div style={{ fontSize: 14, color: C.slate, marginBottom: 4 }}>{l.role}</div>
                    <div style={{ fontSize: 15 }}>
                      <a href={`mailto:${l.email}`}>{l.email}</a>
                    </div>
                    <div style={{ fontSize: 15 }}>
                      <a href={l.phoneHref}>{l.phone}</a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <QuoteForm />
      </div>
    </section>
  );
}
