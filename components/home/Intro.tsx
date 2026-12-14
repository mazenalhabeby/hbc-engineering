"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import HbcMark from "./HbcMark";
import { INTRO_CLASS, INTRO_END_EVENT, clearIntroChoice, isRegularIntroActive } from "./introState";

const PARTICLES = Array.from({ length: 12 });

/** Where the HBC mark sits inside the header logo (hbc-logo-row-light.svg, 1372×399), as fractions
 *  of the logo box: mark centre x/y and mark width. Update together with that file. */
const LOGO_MARK = { cx: 315.33 / 1372, cy: 164.64 / 399, w: 583.8 / 1372 };

/**
 * First-visit intro (≈5 s): a bouncing sphere bursts into the HBC mark, which then flies
 * into the header logo. Visible only while <html> has the class set by INTRO_BOOT_SCRIPT
 * (see introState.ts); click anywhere to skip. Styles and keyframes live in home.css.
 */
export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      document.documentElement.classList.remove(INTRO_CLASS);
      clearIntroChoice();
      setGone(true);
      window.dispatchEvent(new Event(INTRO_END_EVENT));
    };

    if (!isRegularIntroActive()) {
      // Intentional: whether the intro runs is only known in the browser (sessionStorage via the
      // boot script, reduced motion). Unmounting after hydration keeps server and client HTML identical.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGone(true); // returning visitor, reduced motion, or the Christmas intro runs instead
      return;
    }

    // Fly target: the mark part of the header logo.
    const hdr = document.getElementById("hdr-logo");
    const il = logoRef.current;
    if (hdr && il) {
      const r = hdr.getBoundingClientRect();
      const markW = r.width * LOGO_MARK.w;
      il.style.setProperty("--tx", `${r.left + r.width * LOGO_MARK.cx}px`);
      il.style.setProperty("--ty", `${r.top + r.height * LOGO_MARK.cy}px`);
      il.style.setProperty("--ts", String(markW / il.offsetWidth)); // same 1390×736 mark box in both
    }

    // If the animation already finished before hydration (slow connection), clean up now.
    if (getComputedStyle(el).visibility === "hidden") {
      end();
      return;
    }
    const onEnd = (e: AnimationEvent) => {
      if (e.animationName === "hbcIntroEnd") end();
    };
    // Keyboard users can skip too (the overlay is aria-hidden and has no focusable control).
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") end();
    };
    el.addEventListener("click", end);
    el.addEventListener("animationend", onEnd);
    window.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("click", end);
      el.removeEventListener("animationend", onEnd);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  if (gone) return null;

  return (
    <div className="hbc-intro" aria-hidden="true" id="hbc-intro" ref={ref}>
      <div className="hbc-intro-bg" />
      <div className="hbc-intro-flash" />
      <div className="hbc-intro-ring" />
      <div style={{ position: "absolute", inset: 0 }}>
        {PARTICLES.map((_, i) => (
          <span key={i} className="hbc-intro-p" />
        ))}
      </div>
      <Image
        src="/assets/img/hbc-sphere.svg"
        alt=""
        width={200}
        height={200}
        unoptimized
        loading="eager"
        className="hbc-intro-dot"
      />
      <div className="hbc-intro-logo" id="hbc-intro-logo" ref={logoRef}>
        <HbcMark idSuffix="I">
          <Image
            src="/assets/img/hbc-mark-letters.svg"
            alt=""
            width={1390}
            height={736}
            unoptimized
            loading="eager"
            style={{ position: "relative" }}
          />
        </HbcMark>
        <div className="hbc-intro-word">HBC-ENGINEERING</div>
      </div>
      <div className="hbc-intro-skip">Click to skip</div>
    </div>
  );
}
