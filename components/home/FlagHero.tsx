import Image from "next/image";
import XmasOnly from "../XmasSeason";
import { SnowDrift, Stars } from "../XmasExtras";
import { XmasGreeting } from "../XmasGreeting";
import HbcMark from "./HbcMark";
import XmasHeroWatch from "./XmasHeroWatch";
import { HeroPitch } from "../USHero";
import { PHONE } from "@/lib/company";
import { C, FONT_BODY } from "./tokens";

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
      <div className="ush-shade" />
      <XmasOnly>
        <Stars />
      </XmasOnly>
      <div
        className="hero-logo"
        style={{ position: "absolute", top: 44, right: "5%", width: "19%", maxWidth: 280, minWidth: 150, textAlign: "center" }}
      >
        <HbcMark sleigh>
          <Image
            src="/assets/img/hbc-mark-letters.svg"
            alt="HBC Engineering"
            width={1390}
            height={736}
            unoptimized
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
      {/* US pitch on the left; the logo (and the Christmas greeting) stay in the right column. */}
      <div className="wrap hero-main" style={{ position: "relative", width: "100%" }}>
        <HeroPitch quoteHref="#quote" phone={PHONE} />
      </div>
      <XmasOnly>
        <SnowDrift firsAt="left" />
        <XmasHeroWatch />
      </XmasOnly>
    </section>
  );
}
