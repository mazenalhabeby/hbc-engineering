import Image from "next/image";
import { C, btnPrimary } from "./tokens";

const NAV = [
  { href: "#engineering", label: "Engineering & Build" },
  { href: "#maintenance", label: "Maintenance" },
  { href: "#services", label: "Capabilities" },
  { href: "#industries", label: "Industries" },
  { href: "#careers", label: "Careers" },
  { href: "#hbcfield", label: "HBCField App", accent: true },
];

export default function SiteHeader() {
  return (
    <header style={{ background: C.white, borderBottom: `1px solid ${C.line}`, position: "sticky", top: 0, zIndex: 5 }}>
      <div
        className="wrap"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          paddingTop: 12,
          paddingBottom: 12,
        }}
      >
        <a href="#top" style={{ display: "flex", alignItems: "center" }}>
          {/* Light-mode logo (white header): HBC mark + ENGINEERING, slogan under both. 1372×399 box;
              Intro.tsx aims the intro's flying mark at the mark inside it (see LOGO_MARK there). */}
          <Image
            src="/assets/img/hbc-logo-row-light.svg"
            alt="HBC Engineering"
            width={1372}
            height={399}
            unoptimized
            priority
            id="hdr-logo"
            className="hdr-logo"
            style={{ height: 72, width: "auto", maxWidth: "70vw", display: "block" }}
          />
        </a>

        <nav className="mainnav" style={{ display: "flex", flexWrap: "wrap", gap: 22, fontSize: 15, fontWeight: 600 }}>
          {NAV.map((n) => (
            <a key={n.href} href={n.href} style={{ color: n.accent ? C.red : C.navy }}>
              {n.label}
            </a>
          ))}
        </nav>

        <a href="#quote" className="hdr-cta" style={btnPrimary(15, "14px 22px")}>
          Request a Proposal
        </a>

        {/* Mobile menu: native <details>, works without JavaScript */}
        <details className="mnav">
          <summary
            style={{
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 15,
              padding: "10px 0",
              listStyle: "none",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={C.navy} strokeWidth="2" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
            Menu
          </summary>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 16, fontWeight: 600, paddingBottom: 8 }}>
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                style={{ color: n.accent ? C.red : C.navy, padding: "12px 0", borderTop: `1px solid ${C.line}` }}
              >
                {n.label}
              </a>
            ))}
          </div>
        </details>
      </div>
    </header>
  );
}
