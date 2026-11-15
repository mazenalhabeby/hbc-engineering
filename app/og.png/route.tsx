import { ImageResponse } from "next/og";

// Social-sharing preview card (LinkedIn, WhatsApp, Slack, X, ...), served at /og.png.
// A fixed URL so every page's og:image / twitter:image can reference it explicitly.
export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "white",
          background: "linear-gradient(135deg, #0f172a 0%, #0b3c63 55%, #066eb0 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 14, height: 56, background: "#3da2dc", borderRadius: 4 }} />
          <div style={{ fontSize: 34, letterSpacing: 6, textTransform: "uppercase", opacity: 0.85 }}>
            HBC Group
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 108, fontWeight: 800, lineHeight: 1.05 }}>HBC Engineering</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 40, opacity: 0.9, lineHeight: 1.35 }}>
            <div>Industrial maintenance · Fire protection</div>
            <div>Smart buildings · IT solutions</div>
          </div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.7 }}>hbc-engineering.com</div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
