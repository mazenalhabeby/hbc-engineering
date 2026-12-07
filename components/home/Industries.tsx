import Image from "next/image";
import { C, FONT_HEAD, eyebrow, heading } from "./tokens";

const INDUSTRIES = [
  { title: "Food & Beverage", image: "hall.webp", h: 387, alt: "Food and Beverage facility", text: "Sanitary-ready maintenance, line changeovers and relocations." },
  { title: "Automotive", image: "welding.webp", h: 450, alt: "Automotive facility", text: "Assembly, commissioning and controls for high-volume lines." },
  { title: "Chemical", image: "refinery.webp", h: 387, alt: "Chemical facility", text: "Mechanical and electrical support under strict safety protocols." },
  { title: "Renewable Energy", image: "wiring.webp", h: 387, alt: "Renewable Energy facility", text: "Installation, commissioning and service for energy assets." },
  { title: "Wood Products", image: "woodbuild.webp", h: 387, alt: "Wood Products facility", text: "Equipment maintenance plus fire-retardant protection." },
  {
    title: "Utilities & General Manufacturing",
    image: "gauge.webp",
    h: 450,
    alt: "Utilities and General Manufacturing facility",
    text: "Troubleshooting, mechatronics and plant relocation.",
  },
];

export default function Industries() {
  return (
    <section id="industries" style={{ background: C.sand, padding: "112px 0" }}>
      <div className="wrap">
        <div style={eyebrow()}>Industries we serve</div>
        <h2 style={heading(56, { margin: "0 0 48px", maxWidth: 760 })}>Built for the Facilities That Power America</h2>
        <div className="grid3">
          {INDUSTRIES.map((ind) => (
            <div
              key={ind.title}
              style={{ background: C.white, borderRadius: 6, overflow: "hidden", borderBottom: `4px solid ${C.red}` }}
            >
              <Image
                src={`/assets/img/${ind.image}`}
                alt={ind.alt}
                width={800}
                height={ind.h}
                sizes="(max-width: 700px) 100vw, 400px"
                style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
              />
              <div style={{ padding: "24px 28px 28px" }}>
                <div
                  style={{ fontFamily: FONT_HEAD, fontWeight: 700, fontSize: 24, textTransform: "uppercase", marginBottom: 8 }}
                >
                  {ind.title}
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.6, color: C.slate }}>{ind.text}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
