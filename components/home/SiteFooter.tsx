import Image from "next/image";
import Link from "next/link";
import { CookieSettingsLink } from "./CookieConsent";
import { AT_ENTITY, US_ENTITY } from "@/lib/company";
import { C, EMAIL, EMAIL_HREF, PHONE, PHONE_HREF } from "./tokens";

const col = { display: "flex", flexDirection: "column", gap: 10, fontSize: 14 } as const;
const colTitle = { color: C.white, fontWeight: 700, marginBottom: 4 } as const;
const link = { color: C.mist } as const;

export default function SiteFooter() {
  return (
    <footer style={{ background: C.navy, color: C.mist, padding: "72px 0 32px" }}>
      <div className="wrap">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 40,
            paddingBottom: 48,
            borderBottom: "1px solid rgba(255,255,255,.12)",
          }}
        >
          <div>
            {/* Dark-mode logo (navy footer): HBC mark + ENGINEERING, slogan under both. */}
            <Image
              src="/assets/img/hbc-logo-row-dark.svg"
              alt="HBC Engineering"
              width={1372}
              height={399}
              unoptimized
              style={{ width: 300, height: "auto", maxWidth: "100%", display: "block", marginBottom: 18 }}
            />
            <div style={{ fontSize: 14, lineHeight: 1.6 }}>
              Engineering, new build and industrial maintenance — plus fire protection, smart buildings and IT.
              Texas-based, operating nationwide. HBC USA Inc., Dallas, TX.
            </div>
          </div>
          <div style={col}>
            <div style={colTitle}>Services</div>
            <a href="#engineering" style={link}>Engineering &amp; New Build</a>
            <a href="#maintenance" style={link}>Industrial Maintenance</a>
            <a href="#services" style={link}>Fire Protection</a>
            <a href="#services" style={link}>Smart Buildings &amp; IT</a>
          </div>
          <div style={col}>
            <div style={colTitle}>Company</div>
            <a href="#industries" style={link}>Industries</a>
            <a href="#careers" style={link}>Careers</a>
            <a href="https://shop.hbc-engineering.com" style={link}>Shop</a>
            <a href="#quote" style={link}>Contact</a>
          </div>
          <div style={col}>
            <div style={colTitle}>24/7 Service</div>
            <a href={PHONE_HREF} style={{ color: C.white, fontWeight: 700, fontSize: 18 }}>{PHONE}</a>
            <a href={EMAIL_HREF} style={link}>{EMAIL}</a>
            <div>
              {US_ENTITY.name}
              <br />
              {US_ENTITY.lines[0]}
              <br />
              {US_ENTITY.lines[1]}
            </div>
            <div style={{ marginTop: 8 }}>
              {AT_ENTITY.name}
              <br />
              {AT_ENTITY.lines[0]}
              <br />
              {AT_ENTITY.lines[1]}
            </div>
          </div>
        </div>
        <div
          style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16, paddingTop: 24, fontSize: 13 }}
        >
          <div>© 2026 HBC USA Inc. All rights reserved.</div>
          <div style={{ display: "flex", gap: 20 }}>
            <Link href="/privacy" style={link}>Privacy Policy</Link>
            <Link href="/terms" style={link}>Terms of Use</Link>
            <CookieSettingsLink style={link} />
          </div>
        </div>
      </div>
    </footer>
  );
}
