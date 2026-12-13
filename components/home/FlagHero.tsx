import Image from "next/image";
import { Fragment } from "react";
import XmasOnly from "../XmasSeason";
import { SnowDrift, Stars } from "../XmasExtras";
import { XmasGreeting } from "../XmasGreeting";
import HbcMark from "./HbcMark";
import { C, FONT_BODY, btnOutline, btnPrimary } from "./tokens";

const ENTITIES = ["HBC GmbH · Upper Austria", "HBC USA Inc. · Dallas, Texas", "hbc-engineering.com"];

export default function FlagHero() {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        minHeight: 780,
        background: "#120d0c",
        color: C.white,
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
      }}
    >
      <Image
        src="/assets/img/flag-hero-1920.webp"
        alt="American flag waving at sunset"
        fill
        priority
        sizes="100vw"
        style={{ objectFit: "cover", objectPosition: "35% 40%" }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(10,10,14,.05) 40%, rgba(10,10,14,.82) 100%)",
        }}
      />
      <XmasOnly>
        <Stars />
      </XmasOnly>
      <div
        className="hero-logo"
        style={{ position: "absolute", top: 44, right: "5%", width: "19%", maxWidth: 280, minWidth: 150, textAlign: "center" }}
      >
        <HbcMark sleigh>
          <Image
            src="/assets/img/hbc-letters.webp"
            alt="HBC Engineering"
            width={700}
            height={371}
            sizes="(max-width: 700px) 40vw, 280px"
            loading="eager"
            style={{ position: "relative", width: "100%", height: "auto", display: "block" }}
          />
        </HbcMark>
        <div
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 500,
            fontSize: 14,
            letterSpacing: ".32em",
            color: "#E6EAF2",
            marginTop: 6,
            paddingLeft: ".32em",
            whiteSpace: "nowrap",
          }}
        >
          HBC-ENGINEERING
        </div>
        <XmasOnly>
          <div className="hero-xmas-greeting">
            <XmasGreeting />
          </div>
        </XmasOnly>
      </div>
      <div className="wrap" style={{ position: "relative", textAlign: "center", paddingTop: 360, paddingBottom: 64 }}>
        <div style={{ width: 120, height: 4, background: C.red, margin: "0 auto 28px" }} />
        <h1
          style={{
            fontFamily: FONT_BODY,
            fontWeight: 700,
            fontSize: 54,
            lineHeight: 1.1,
            letterSpacing: "-.01em",
            margin: "0 0 24px",
            textShadow: "0 2px 24px rgba(0,0,0,.5)",
          }}
        >
          Engineered in Austria. Trusted in America.
        </h1>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: "10px 40px",
            fontSize: 18,
            color: "#ECEFF4",
            marginBottom: 36,
          }}
        >
          {ENTITIES.map((e, i) => (
            <Fragment key={e}>
              {i > 0 && (
                <span className="hero-sep" style={{ color: "#8a8f99" }} aria-hidden="true">
                  |
                </span>
              )}
              <span>{e}</span>
            </Fragment>
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16 }}>
          <a href="#quote" style={btnPrimary(16, "18px 32px")}>Request a Proposal</a>
          <a href="#film" style={btnOutline(16, "16px 30px")}>Watch Our Film</a>
        </div>
      </div>
      <XmasOnly>
        <SnowDrift firsAt="left" />
      </XmasOnly>
    </section>
  );
}
