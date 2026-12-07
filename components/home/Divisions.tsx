import Image from "next/image";
import { C, btnPrimary, eyebrow, heading, lead } from "./tokens";

type Division = {
  id: string;
  image: string;
  objectPosition: string;
  label: string;
  title: string;
  text: string;
  items: string[];
  cta: string;
};

const DIVISIONS: Division[] = [
  {
    id: "engineering",
    image: "/assets/img/engineering-desk.webp",
    objectPosition: "50% 60%",
    label: "01 · Engineering & New Build",
    title: "Engineer. Build. Commission.",
    text: "New production lines, plant build-outs and expansions — engineered, installed and started up by one accountable team.",
    items: [
      "Engineering & design",
      "New production lines",
      "Plant build-outs & expansions",
      "Mechanical assembly",
      "Electrical installation",
      "Controls & PLC programming",
      "Commissioning & start-up",
      "Plant relocation",
    ],
    cta: "Discuss a New Project",
  },
  {
    id: "maintenance",
    image: "/assets/img/flashlight.webp",
    objectPosition: "30% 50%",
    label: "02 · Industrial Maintenance",
    title: "Maintain. Repair. Optimize.",
    text: "Supervisor-led maintenance crews that keep lines running — scheduled, on call, or for full shutdowns and turnarounds.",
    items: [
      "Preventive & recurring maintenance",
      "Troubleshooting & repair",
      "24/7 emergency response",
      "Mechatronics & controls",
      "Hydraulics & welding",
      "Shutdowns & turnarounds",
      "Scalable on-site crews",
      "Maintenance contracts",
    ],
    cta: "Set Up a Maintenance Program",
  },
];

function DivisionCard({ d }: { d: Division }) {
  return (
    <div
      id={d.id}
      className="pill"
      style={{
        position: "relative",
        overflow: "hidden",
        flex: "1 1 520px",
        minWidth: 0,
        background: C.navy,
        color: C.white,
        borderRadius: 6,
        padding: 48,
        borderTop: `6px solid ${C.red}`,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <Image
        src={d.image}
        alt=""
        aria-hidden="true"
        fill
        sizes="(max-width: 1100px) 100vw, 620px"
        className="bgx"
        style={{ objectFit: "cover", objectPosition: d.objectPosition }}
      />
      <div
        className="bgx"
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(14,22,38,.92) 0%, rgba(14,22,38,.82) 55%, rgba(14,22,38,.6) 100%)",
        }}
      />
      <div style={eyebrow(C.coral, 0)}>{d.label}</div>
      <h3 style={heading(48, { margin: 0 })}>{d.title}</h3>
      <p style={{ fontSize: 17, lineHeight: 1.6, color: C.mist, margin: 0 }}>{d.text}</p>
      <ul
        style={{
          margin: 0,
          paddingLeft: 20,
          fontSize: 16,
          lineHeight: 1.9,
          color: C.white,
          columns: "2 220px",
          columnGap: 24,
        }}
      >
        {d.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <a href="#quote" style={{ ...btnPrimary(15, "16px 26px"), alignSelf: "flex-start", marginTop: "auto" }}>
        {d.cta}
      </a>
    </div>
  );
}

export default function Divisions() {
  return (
    <section style={{ padding: "112px 0 0" }}>
      <div className="wrap">
        <div style={eyebrow()}>Two core divisions</div>
        <h2 style={heading(56, { margin: "0 0 16px", maxWidth: 900 })}>Engineering &amp; Maintenance. Equally Strong.</h2>
        <p style={lead(18, { maxWidth: 760, margin: "0 0 48px" })}>
          We engineer and build what you need next — and keep what you already run at peak uptime. Same team, same
          standards, from first drawing to daily operation.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
          {DIVISIONS.map((d) => (
            <DivisionCard key={d.id} d={d} />
          ))}
        </div>
      </div>
    </section>
  );
}
