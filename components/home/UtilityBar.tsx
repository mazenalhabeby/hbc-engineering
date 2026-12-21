import { C, EMAIL, EMAIL_HREF, PHONE, PHONE_HREF } from "./tokens";

export default function UtilityBar() {
  return (
    <div style={{ background: C.navy, color: C.mist, fontSize: 13 }}>
      <div
        className="wrap"
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 8,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: C.coral }} />
          <span style={{ fontWeight: 600, color: C.white }}>24/7 Emergency Service</span>
          <span className="u-sub">— Nationwide response from Dallas, TX</span>
        </div>
        <div className="u-links" style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
          <a href={PHONE_HREF} style={{ color: C.white, fontWeight: 600 }}>{PHONE}</a>
          <a href={EMAIL_HREF} style={{ color: C.mist }}>{EMAIL}</a>
          <a href="https://shop.hbc-engineering.com" style={{ color: C.mist }}>Shop</a>
          <a href="https://www.hbcfield.com" style={{ color: C.mist }}>HBC Field App</a>
        </div>
      </div>
    </div>
  );
}
