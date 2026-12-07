import { C, eyebrow, heading, lead } from "./tokens";

export default function Film() {
  return (
    <section id="film" style={{ padding: "112px 0 0" }}>
      <div className="wrap" style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "center" }}>
        <div style={{ flex: "1 1 340px", minWidth: 0 }}>
          <div style={eyebrow()}>See us at work</div>
          <h2 style={heading(56, { margin: "0 0 20px" })}>Real Crews. Real Sites.</h2>
          <p style={lead(17, { margin: 0 })}>
            Watch our image film — a look inside our engineering builds and maintenance operations — from installation
            and commissioning to daily service on the floor.
          </p>
        </div>
        <div style={{ flex: "2 1 560px", minWidth: 0 }}>
          {/* The film (≈16 MB) only loads when the visitor presses play. */}
          <video
            src="/assets/video/imagefilm.mp4"
            poster="/assets/img/film-poster.webp"
            controls
            preload="none"
            style={{ width: "100%", aspectRatio: "16 / 9", display: "block", borderRadius: 6, background: C.navy }}
          />
        </div>
      </div>
    </section>
  );
}
