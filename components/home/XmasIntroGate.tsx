"use client";

import { useCallback, useEffect, useState } from "react";
import XmasIntro from "../XmasIntro";
import { INTRO_END_EVENT, XMAS_INTRO_CLASS, XMAS_READY_CLASS } from "./introState";

/** The HBC mark with its orbit, transparent background (640 × 337). */
const LOGO_SRC = "/assets/img/hbc-mark.webp";
const LOGO_RATIO = 640 / 337;

/**
 * Shows the Christmas intro when the boot script chose it (class XMAS_INTRO_CLASS on <html>,
 * see introState.ts). Afterwards everything continues as after the regular intro: the class
 * is removed and INTRO_END_EVENT tells the cookie banner it may open.
 */
export default function XmasIntroGate() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (document.documentElement.classList.contains(XMAS_INTRO_CLASS)) setRun(true);
  }, []);

  // Lift the boot cover (christmas.css) as soon as the intro overlay is on screen.
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const check = () => {
      if (document.querySelector(".hbcx-intro")) document.documentElement.classList.add(XMAS_READY_CLASS);
      else raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  // Stable identity: XmasIntro restarts when onDone changes.
  const done = useCallback(() => {
    document.documentElement.classList.remove(XMAS_INTRO_CLASS, XMAS_READY_CLASS);
    setRun(false);
    window.dispatchEvent(new Event(INTRO_END_EVENT));
  }, []);

  // once={false}: the boot script already decided that this session gets an intro.
  return run ? <XmasIntro logoSrc={LOGO_SRC} logoRatio={LOGO_RATIO} once={false} onDone={done} /> : null;
}
