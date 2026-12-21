"use client";

import { useCallback, useEffect, useState } from "react";
import HBCXmas from "../HBCXmas";
import { INTRO_END_EVENT, XMAS_INTRO_CLASS, XMAS_READY_CLASS, clearIntroChoice, restoreIntroClass } from "./introState";

/**
 * Renders HBCXmas (components/HBCXmas.tsx: HBC Field cowboy intro and Christmas countdown; it checks
 * the season itself). The intro plays only when the boot script chose it (class XMAS_INTRO_CLASS
 * on <html>, see introState.ts); afterwards everything continues as after the regular intro: the
 * class is removed and INTRO_END_EVENT tells the cookie banner it may open.
 */
export default function XmasIntroGate() {
  const [run, setRun] = useState(false);

  useEffect(() => {
    // Intentional: the boot script's class on <html> is only visible in the browser; starting the
    // intro after hydration keeps server and client HTML identical.
    restoreIntroClass(); // in case a React rebuild of <html> removed the class
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (document.documentElement.classList.contains(XMAS_INTRO_CLASS)) setRun(true);
  }, []);

  // Lift the boot cover (christmas.css) as soon as the intro overlay is on screen.
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const check = () => {
      if (document.querySelector(".hbcc-intro")) document.documentElement.classList.add(XMAS_READY_CLASS);
      else raf = requestAnimationFrame(check);
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  // The countdown bar sits above the cookie notice while that is open (christmas.css); its height
  // depends on the screen width, so measure it.
  useEffect(() => {
    const notice = document.querySelector<HTMLElement>('#cookie-banner [role="region"]');
    if (!notice || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => {
      if (notice.offsetHeight) document.documentElement.style.setProperty("--hbc-cookie-h", `${notice.offsetHeight}px`);
    });
    ro.observe(notice);
    return () => ro.disconnect();
  }, []);

  // Stable identity: the intro restarts when onDone changes.
  const done = useCallback(() => {
    document.documentElement.classList.remove(XMAS_INTRO_CLASS, XMAS_READY_CLASS);
    clearIntroChoice();
    setRun(false);
    window.dispatchEvent(new Event(INTRO_END_EVENT));
  }, []);

  // once={false}: the boot script already decided that this session gets an intro. Without an
  // intro, no onDone: HBCXmas would call it outside the season and end the regular intro early.
  return <HBCXmas intro={run} once={false} onDone={run ? done : undefined} />;
}
