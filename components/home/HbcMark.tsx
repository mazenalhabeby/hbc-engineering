import type { ReactNode } from "react";
import SleighOrbit from "../SleighOrbit";
import XmasOnly from "../XmasSeason";
import { COMET_PATH, RING_PATH } from "./markPaths";

// Orbit ellipse of the mark in viewBox units, least-squares fit to COMET_PATH (the comet's full loop;
// RING_PATH gives the same ellipse within 4 units). Max deviation of the drawn path: 9.5 units.
const ORBIT = { cx: 781, cy: 354, rx: 572, ry: 153, angle: -34.6 };
// Bounding box of the opaque pixels of hbc-letters.webp, scaled to the viewBox.
const LETTERS_BOX: [number, number, number, number] = [16, 246, 1360, 512];

/**
 * The HBC mark: letters image plus an SVG ring with an orbiting comet (CSS animation
 * "hbcOrbit" in home.css). Used in the flag hero and in the intro.
 * `sleigh` adds Santa's sleigh on the orbit during the Christmas season (hero only, not the intro).
 * `idSuffix` keeps the SVG gradient/filter/mask ids unique when the mark appears twice.
 */
export default function HbcMark({
  idSuffix = "",
  sleigh = false,
  children,
}: {
  idSuffix?: string;
  sleigh?: boolean;
  children: ReactNode;
}) {
  const g = `hbcRingG${idSuffix}`;
  const f = `hbcGlow${idSuffix}`;
  const m = `hbcRingM${idSuffix}`;
  return (
    <div style={{ position: "relative" }}>
      <svg
        viewBox="0 0 1390 736"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={g} gradientUnits="userSpaceOnUse" x1="1390" y1="0" x2="0" y2="736">
            <stop offset="0" stopColor="#4B6E91" />
            <stop offset=".25" stopColor="#9FD6FF" />
            <stop offset=".45" stopColor="#1EA2F6" />
            <stop offset=".7" stopColor="#B9E2FF" />
            <stop offset=".85" stopColor="#1E8FE0" />
            <stop offset="1" stopColor="#3F6587" />
          </linearGradient>
          <filter id={f} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <mask id={m} maskUnits="userSpaceOnUse" x="-50" y="-50" width="1490" height="836">
            <path d={RING_PATH} fill="none" stroke="#fff" strokeWidth="44" strokeLinecap="round" />
          </mask>
        </defs>
        <path d={RING_PATH} fill="none" stroke={`url(#${g})`} strokeWidth="13" strokeLinecap="round" />
        <g mask={`url(#${m})`}>
          <path
            className="hbc-comet-glow"
            d={COMET_PATH}
            fill="none"
            stroke="#7CCBFF"
            strokeWidth="24"
            strokeLinecap="round"
            strokeDasharray="322 2154"
            filter={`url(#${f})`}
            opacity=".85"
          />
          <path
            className="hbc-comet"
            d={COMET_PATH}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="322 2154"
          />
        </g>
      </svg>
      {children}
      {sleigh && (
        <XmasOnly>
          <SleighOrbit viewBox="0 0 1390 736" {...ORBIT} occlude={LETTERS_BOX} size={320} />
        </XmasOnly>
      )}
    </div>
  );
}
