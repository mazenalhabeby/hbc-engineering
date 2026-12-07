import type { ReactNode } from "react";
import { C, eyebrow, heading, lead } from "./tokens";

const iconProps = {
  width: 40,
  height: 40,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: C.red,
  strokeWidth: 1.6,
  "aria-hidden": true,
} as const;

const CAPABILITIES: { title: string; icon: ReactNode; items: string[] }[] = [
  {
    title: "Fire Protection",
    icon: (
      <svg {...iconProps}>
        <path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3 1-6 1-8.5z" />
        <path d="M12 22v-3" />
      </svg>
    ),
    items: [
      "Fire-retardant wood preservation",
      "Facade shielding & exterior coatings",
      "Protective films",
      "Compliance testing & documentation",
    ],
  },
  {
    title: "Smart Buildings & Energy",
    icon: (
      <svg {...iconProps}>
        <path d="M3 21h18M5 21V8l7-5 7 5v13" />
        <path d="M9 21v-6h6v6M13 9l-2 3h3l-2 3" />
      </svg>
    ),
    items: [
      "Building automation & controls",
      "Solar PV & energy monitoring",
      "Access control, cameras, alarms",
      "Server & network infrastructure",
    ],
  },
  {
    title: "IT & Automation",
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="4" width="18" height="12" rx="1" />
        <path d="M8 20h8M12 16v4M8 9l2 2-2 2M13 13h3" />
      </svg>
    ),
    items: [
      "Custom software & SaaS",
      "Cloud, DevOps & observability",
      "AI assistants & process automation",
      "IAM / SSO & security",
    ],
  },
];

export default function Capabilities() {
  return (
    <section id="services" style={{ padding: "112px 0" }}>
      <div className="wrap">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 24,
            marginBottom: 56,
          }}
        >
          <div style={{ maxWidth: 680 }}>
            <div style={eyebrow()}>Integrated capabilities</div>
            <h2 style={heading(56, { margin: 0 })}>Everything Around the Line</h2>
          </div>
          <p style={lead(17, { maxWidth: 440, margin: 0 })}>
            Protection, building systems and digital tools that complete your engineering and maintenance projects — no
            extra vendors to manage.
          </p>
        </div>
        <div className="grid3">
          {CAPABILITIES.map((c) => (
            <div
              key={c.title}
              style={{
                border: `1px solid ${C.line}`,
                borderRadius: 6,
                padding: 32,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              {c.icon}
              <h3 style={heading(28, { lineHeight: "normal", margin: 0 })}>{c.title}</h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 15, lineHeight: 1.8, color: C.slate }}>
                {c.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
              <a href="#quote" style={{ fontWeight: 700, fontSize: 15, marginTop: "auto" }}>
                Learn more →
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
