import BackgroundVideo from "./BackgroundVideo";
import { C, heading } from "./tokens";

export default function TwoCountries() {
  return (
    <section style={{ position: "relative", overflow: "hidden", color: C.white, background: C.navy, marginTop: 112 }}>
      <BackgroundVideo src="/assets/video/flags-loop.mp4" poster="/assets/img/flags-poster.webp" />
      <div style={{ position: "absolute", inset: 0, background: "rgba(21,34,59,.55)" }} />
      <div className="wrap" style={{ position: "relative", paddingTop: 120, paddingBottom: 120, textAlign: "center" }}>
        <div style={{ width: 96, height: 4, background: C.red, margin: "0 auto 28px" }} />
        <h2 style={heading(68, { margin: "0 0 20px" })}>
          Two Countries.
          <br />
          One Standard.
        </h2>
        <p style={{ fontSize: 18, lineHeight: 1.6, color: "#E6EAF0", maxWidth: 720, margin: "0 auto 28px" }}>
          European engineering precision, delivered by American crews. Backed by HBC GmbH in Upper Austria and run
          locally by HBC USA Inc. in Dallas, Texas.
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "12px 32px",
            fontSize: 15,
            color: "#E6EAF0",
          }}
        >
          <span>HBC GmbH · Upper Austria</span>
          <span>HBC USA Inc. · Dallas, Texas</span>
        </div>
      </div>
    </section>
  );
}
