"use client";

import { useEffect } from "react";

/**
 * Plays background videos (video[data-bg]) only while they are visible and
 * never with "reduce motion" enabled. Same behaviour as site.js of the static site.
 */
export default function BackgroundVideoController() {
  useEffect(() => {
    const vids = Array.from(document.querySelectorAll<HTMLVideoElement>("video[data-bg]"));
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      vids.forEach((v) => {
        v.removeAttribute("autoplay");
        v.pause();
      });
      return;
    }
    if (!("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          const v = en.target as HTMLVideoElement;
          if (en.isIntersecting) {
            if (v.preload === "none") {
              v.preload = "auto";
              v.load();
            }
            v.play()?.catch(() => {});
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: "200px" }
    );
    vids.forEach((v) => {
      v.muted = true;
      io.observe(v);
    });
    return () => io.disconnect();
  }, []);

  return null;
}
