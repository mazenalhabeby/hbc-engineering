"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { INTRO_END_EVENT } from "./introState";
import { ENGINEERING_LETTERS, LOGO_BOX, LOGO_RED, LOGO_TAG, TAGLINE_PATH } from "./logoText";

/**
 * The header logo (light mode), built from parts so the end of the intro can animate it: the mark
 * (image) cross-fades with the intro's flying mark, then ENGINEERING is typed letter by letter and
 * the slogan fades in (classes and keyframes in home.css). Without the intro it is static and looks
 * exactly like hbc-logo-row-light.svg. Intro.tsx aims its flying mark at #hdr-logo (LOGO_MARK there).
 */
export default function HeaderLogo({ style }: { style?: CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // Added in the same task in which the intro removes its <html> class, so the text never flashes.
    const start = () => ref.current?.classList.add("hdr-typing");
    window.addEventListener(INTRO_END_EVENT, start);
    return () => window.removeEventListener(INTRO_END_EVENT, start);
  }, []);

  return (
    <span
      ref={ref}
      id="hdr-logo"
      className="hdr-logo"
      role="img"
      aria-label="HBC Engineering"
      style={{ position: "relative", display: "block", aspectRatio: `${LOGO_BOX.w} / ${LOGO_BOX.h}`, ...style }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, nothing to optimize */}
      <img
        className="hdr-logo-mark"
        src="/assets/img/hbc-logo-row-light-mark.svg"
        alt=""
        width={LOGO_BOX.w}
        height={LOGO_BOX.h}
        fetchPriority="high"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      />
      <svg
        viewBox={`0 0 ${LOGO_BOX.w} ${LOGO_BOX.h}`}
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
      >
        {ENGINEERING_LETTERS.map((d, i) => (
          <path key={i} className="hdr-l" d={d} fill={LOGO_RED} style={{ "--i": i } as CSSProperties} />
        ))}
        <path className="hdr-tag" d={TAGLINE_PATH} fill={LOGO_TAG} />
      </svg>
    </span>
  );
}
