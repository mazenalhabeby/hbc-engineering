"use client";

import { useEffect, useRef } from "react";

/** Set on <html> while the flag hero is on screen (christmas.css hides the floating greeting card then). */
export const HERO_IN_VIEW_CLASS = "hbcx-hero-in";

/**
 * Christmas season only (rendered inside XmasOnly in FlagHero.tsx): watches the flag hero and
 * marks <html> while it is visible. The hero already shows the big greeting, and the floating
 * card would cover its "Request a Quote" / call buttons, so the card waits
 * until the visitor scrolls past the hero.
 */
export default function XmasHeroWatch() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const hero = ref.current?.closest("section");
    if (!hero) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(([entry]) => {
      root.classList.toggle(HERO_IN_VIEW_CLASS, entry.isIntersecting);
    });
    io.observe(hero);
    return () => {
      io.disconnect();
      root.classList.remove(HERO_IN_VIEW_CLASS);
    };
  }, []);

  return <span ref={ref} hidden />;
}
