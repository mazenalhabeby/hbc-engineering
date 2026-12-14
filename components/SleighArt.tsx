'use client';

/**
 * Gezeichnetes Gespann: Weihnachtsmann im Schlitten + Rentiere, Rudolph vorne.
 * Lokale Koordinaten: Fahrtrichtung +x, Länge 200 Einheiten (x -104 … 92), Mitte bei 0.
 * Benutzt von SleighOrbit (Fahrt um das Logo) und XmasIntro (Intro).
 */

import { useId } from 'react';

export const SLEIGH_LENGTH = 200;
/** Hinterkante des Schlittens in lokalen Koordinaten (Anknüpfpunkt für Seil / Funken) */
export const SLEIGH_REAR: [number, number] = [-100, 12];

export const SLEIGH_CSS = `
.hbcx-deer{animation:hbcx-bob .7s ease-in-out infinite alternate}
.hbcx-deer .fl{transform-origin:9px 4px;animation:hbcx-legf .35s ease-in-out infinite alternate}
.hbcx-deer .bl{transform-origin:-10px 4px;animation:hbcx-legb .35s ease-in-out infinite alternate}
.hbcx-wave{transform-origin:6px -18px;animation:hbcx-wave .5s ease-in-out infinite alternate}
.hbcx-rudolph{animation:hbcx-nose 1.1s ease-in-out infinite}
@keyframes hbcx-bob{from{transform:translateY(-1.6px)}to{transform:translateY(1.6px)}}
@keyframes hbcx-legf{from{transform:rotate(-12deg)}to{transform:rotate(10deg)}}
@keyframes hbcx-legb{from{transform:rotate(12deg)}to{transform:rotate(-10deg)}}
@keyframes hbcx-wave{from{transform:rotate(-14deg)}to{transform:rotate(12deg)}}
@keyframes hbcx-nose{0%,100%{opacity:1}50%{opacity:.7}}
@media (prefers-reduced-motion:reduce){.hbcx-deer,.hbcx-deer .fl,.hbcx-deer .bl,.hbcx-wave,.hbcx-rudolph{animation:none}}
`;

function Reindeer({ x, y = 0, nose = false, shade = false, delay = 0, ids }: {
  x: number; y?: number; nose?: boolean; shade?: boolean; delay?: number; ids: { fur: string; glow: string };
}) {
  const leg = shade ? '#4d3019' : '#5e3a1f';
  return (
    <g transform={`translate(${x} ${y})`} opacity={shade ? 0.82 : 1}>
      <g className="hbcx-deer" style={{ animationDelay: `${delay}s` }}>
        {/* Beine im Flug: vorne nach vorn, hinten nach hinten gestreckt */}
        <g className="bl" style={{ animationDelay: `${delay}s` }}>
          <path d="M-11 3 L-19 9 L-24 8.5 M-8 4 L-15 11 L-20 11.5" stroke={leg} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        <g className="fl" style={{ animationDelay: `${delay}s` }}>
          <path d="M9 3 L17 8 L22 6.5 M6 4 L13 10.5 L18 10" stroke={leg} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        {/* Schwanz */}
        <path d="M-15.5 -4 C-19 -8 -22 -6.5 -20.5 -2.5 Z" fill="#F4F1EA" />
        {/* Körper */}
        <path d="M-16 -2 C-16 -9.5 -6 -10.5 4 -9.5 C12 -9 16.5 -6 17.5 -1 C18.5 4 12 7.5 4 7.5 C-6 7.5 -16 6 -16 -2 Z"
              fill={`url(#${ids.fur})`} />
        <ellipse cx="0" cy="4.4" rx="10" ry="2.4" fill="#E2C39A" opacity=".75" />
        {/* Hals + Kopf */}
        <path d="M10.5 -6.5 C13.5 -12 16.5 -16 19.5 -19.5 L25 -16.5 C22 -12 19 -6 16 -1 Z" fill={`url(#${ids.fur})`} />
        <path d="M14 -6 C16 -10 18 -13 20.5 -16" stroke="#E2C39A" strokeWidth="2" fill="none" opacity=".6" />
        <path d="M18.6 -21 C21.5 -24.5 28 -23.5 33 -19.5 C35.2 -17.6 34.4 -15.2 31.2 -15.2 L25 -15 C21.6 -15 18.6 -17 18.6 -21 Z" fill="#8F5C33" />
        <path d="M20 -22 L14.6 -24.6 L18.6 -19 Z" fill="#6E4424" />
        <circle cx="25" cy="-20.2" r="1" fill="#15223B" />
        <circle cx="25.4" cy="-20.6" r=".35" fill="#fff" />
        {/* Geweih */}
        <path d="M21 -23 C19 -30 19.6 -34 22.6 -38.5 M20.4 -29 L15.6 -32 M21.4 -33.6 L17.6 -37.2
                 M23.6 -23 C25 -30 28 -33.4 31.4 -36.4 M25.6 -29.2 L30.4 -30.2 M27.6 -32.2 L28.6 -37"
              stroke="#EEDFC0" strokeWidth="1.7" strokeLinecap="round" fill="none" />
        {/* Nase */}
        {nose ? (
          <g className="hbcx-rudolph">
            <circle cx="34.6" cy="-17.4" r="12" fill={`url(#${ids.glow})`} />
            <circle cx="34.6" cy="-17.4" r="3.6" fill="#FF2A1F" stroke="#B3140C" strokeWidth=".6" />
            <circle cx="33.6" cy="-18.6" r="1.1" fill="#fff" opacity=".85" />
          </g>
        ) : (
          <circle cx="34" cy="-17.4" r="1.4" fill="#2b1a0e" />
        )}
        {/* Geschirr mit Glöckchen */}
        <path d="M8.5 -8.6 C6 -3 6 2.5 9 7" stroke="#B3261E" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M-6 -9.6 L-5.4 7.4" stroke="#B3261E" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-6 -6 L8 -5" stroke="#E9C04F" strokeWidth=".9" />
        {[[7.4, -2.4], [8.2, 2.6], [-5.6, 0.4]].map(([bx, by], i) => (
          <g key={i}>
            <circle cx={bx} cy={by} r="1.7" fill="#E9C04F" />
            <circle cx={bx} cy={by + 0.7} r=".5" fill="#7a5a12" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Sleigh({ ids, santaScale, x = -66 }: { ids: { red: string; gold: string }; santaScale: number; x?: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {/* Geschenkesack + Pakete */}
      <path d="M-29 -18 C-37 -34 -22 -44 -15 -33 C-12.5 -28 -14 -22 -18 -17 Z" fill="#7A5634" />
      <path d="M-24 -38 C-22 -36 -19 -36 -17.5 -38" stroke="#5b3f22" strokeWidth="1.2" fill="none" />
      <rect x="-30" y="-36" width="8" height="8" rx="1" fill="#2F7A4E" transform="rotate(-12 -26 -32)" />
      <path d="M-26 -36.5 V-28 M-30 -32 H-22" stroke="#E9C04F" strokeWidth="1.2" transform="rotate(-12 -26 -32)" />
      <rect x="-21" y="-42" width="7" height="7" rx="1" fill="#3E7FD0" transform="rotate(10 -17.5 -38.5)" />
      <path d="M-17.5 -42.5 V-35 M-21 -38.5 H-14" stroke="#F4F1EA" strokeWidth="1.1" transform="rotate(10 -17.5 -38.5)" />
      {/* Weihnachtsmann (vergrößert, sitzt auf der Bank) */}
      <g transform={`translate(-1 -6) scale(${santaScale}) translate(1 6)`}>
        <path d="M-12 -6 C-14 -17 -8 -25 0 -25 C8 -25 11 -17 9.5 -6 Z" fill="#C42B22" />
        <path d="M-1 -24.5 V-6" stroke="#F4F1EA" strokeWidth="2.6" />
        <path d="M-11.5 -11.5 H9" stroke="#1d1d1d" strokeWidth="2.6" />
        <rect x="-3.2" y="-13.3" width="4.4" height="3.6" rx=".6" fill="none" stroke="#E9C04F" strokeWidth="1.1" />
        {/* Arm mit Zügeln */}
        <path d="M5 -15 L15 -12.4" stroke="#C42B22" strokeWidth="3.4" strokeLinecap="round" />
        <circle cx="15.6" cy="-12.2" r="2.1" fill="#1d4d33" />
        {/* winkender Arm */}
        <g className="hbcx-wave">
          <path d="M5 -19 C9 -23 11 -27 12 -31" stroke="#C42B22" strokeWidth="3.4" strokeLinecap="round" fill="none" />
          <circle cx="12.4" cy="-32.4" r="2.2" fill="#1d4d33" />
          <path d="M9.6 -27.6 L12.6 -26.6" stroke="#F4F1EA" strokeWidth="2" strokeLinecap="round" />
        </g>
        {/* Kopf */}
        <circle cx="1" cy="-29.6" r="5" fill="#F2C9A5" />
        <path d="M-4.4 -29.4 C-4.6 -19.6 6.6 -19.6 6.4 -29.4 C4.4 -26.4 -2.4 -26.4 -4.4 -29.4 Z" fill="#fff" />
        <path d="M-1 -27.4 C0 -28.6 2 -28.6 3 -27.4" stroke="#e8e3da" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="3.6" cy="-29.4" r="1.2" fill="#E99A85" />
        <circle cx="2.6" cy="-31.4" r=".7" fill="#15223B" />
        <path d="M-5 -32.6 C-3.4 -40 3.4 -42.6 8.4 -39 C10.4 -37.6 11.6 -35.4 12 -33" fill="#C42B22" />
        <circle cx="12.2" cy="-32.6" r="2.1" fill="#fff" />
        <rect x="-6.2" y="-34.8" width="13.4" height="3.4" rx="1.7" fill="#fff" />
      </g>
      {/* Schlittenkorpus */}
      <path d="M-18 -6 L14 -6 C16.6 -9.4 14 -11.4 10 -11.4 L-15.6 -11.4 Z" fill="#5A1410" />
      <path d="M-32 8 C-36.5 -4 -34.5 -18.5 -26.5 -22.5 C-22 -24.5 -18 -20.5 -20 -14 L-16.5 -6 L14 -6 C22.4 -6 26.4 -2 24.4 4 L22.4 8 Z"
            fill={`url(#${ids.red})`} />
      <path d="M-30.5 3.6 C-26 0 -10 1.6 20.6 1.6" stroke="#E9C04F" strokeWidth="1.5" fill="none" />
      <path d="M-26 -18.6 C-21.6 -16.6 -21.6 -12.4 -25 -12.2 M-28.6 -6 C-26 -8 -23 -6.6 -24 -3.8"
            stroke="#E9C04F" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      {/* Kufen mit Locke vorne */}
      <path d="M-24 14 L-22 8 M-4 14 L-2.4 8 M13 14 L13.6 8" stroke={`url(#${ids.gold})`} strokeWidth="2" />
      <path d="M-36 14 H22 C32 14 36.4 8 34.4 2 C32.6 -3.2 26 -2.2 27.2 2.8" stroke={`url(#${ids.gold})`} strokeWidth="2.8"
            fill="none" strokeLinecap="round" />
      <path d="M-36 14 C-40 14 -41 10 -38 9" stroke={`url(#${ids.gold})`} strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </g>
  );
}


type Ids = { fur: string; glow: string; red: string; gold: string };

export function useSleighIds(): Ids {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return { fur: `f${uid}`, glow: `g${uid}`, red: `r${uid}`, gold: `o${uid}` };
}

export function SleighDefs({ ids }: { ids: Ids }) {
  return (
    <defs>
        <linearGradient id={ids.fur} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A4B27" />
          <stop offset="1" stopColor="#A06A3E" />
        </linearGradient>
        <radialGradient id={ids.glow}>
          <stop offset="0" stopColor="#FF3B2F" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF5A3C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.red} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E0453A" />
          <stop offset=".55" stopColor="#B3261E" />
          <stop offset="1" stopColor="#7E1A14" />
        </linearGradient>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B8861F" />
          <stop offset=".5" stopColor="#F3D36B" />
          <stop offset="1" stopColor="#C8951F" />
        </linearGradient>
    </defs>
  );
}

/* Einzelteile für das gelenkige Gespann – jeweils um den eigenen Mittelpunkt, Unterkante bei y≈12 */
export function SleighPart({ ids, santaScale = 1 }: { ids: Ids; santaScale?: number }) {
  return <Sleigh ids={ids} santaScale={santaScale} x={0} />;
}
export function ReindeerPairPart({ ids }: { ids: Ids }) {
  return (
    <g>
      <Reindeer x={-9} y={-4} shade delay={0.2} ids={ids} />
      <Reindeer x={-5} y={0} delay={0} ids={ids} />
    </g>
  );
}
export function RudolphPart({ ids }: { ids: Ids }) {
  return <Reindeer x={-5} y={0} nose delay={0.35} ids={ids} />;
}

/** santaScale: Weihnachtsmann im Schlitten vergrößern (1 = normal) */
export function SleighTeam({ santaScale = 1 }: { santaScale?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const ids = {
    fur: `f${uid}`, glow: `g${uid}`, red: `r${uid}`, gold: `o${uid}`,
  };
  return (
    <g>
      <defs>
        <linearGradient id={ids.fur} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A4B27" />
          <stop offset="1" stopColor="#A06A3E" />
        </linearGradient>
        <radialGradient id={ids.glow}>
          <stop offset="0" stopColor="#FF3B2F" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF5A3C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.red} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E0453A" />
          <stop offset=".55" stopColor="#B3261E" />
          <stop offset="1" stopColor="#7E1A14" />
        </linearGradient>
        <linearGradient id={ids.gold} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#B8861F" />
          <stop offset=".5" stopColor="#F3D36B" />
          <stop offset="1" stopColor="#C8951F" />
        </linearGradient>
      </defs>
      {/* Zugleinen */}
      <path d="M-43 -4 C-30 -6 -20 -4 -6 -5 M-43 -2 C-30 -1 -20 -1 -6 -3 M20 -5 C30 -6 38 -5 50 -6"
            stroke="#E9C04F" strokeWidth="1.1" fill="none" />
      {/* Zügel vom Weihnachtsmann */}
      <path d="M-50 -12 C-30 -18 -12 -14 4 -10 C20 -8 34 -12 56 -12" stroke="#7a1a12" strokeWidth=".9" fill="none" />
      {/* hinteres Rentier des Paares */}
      <Reindeer x={-12} y={-4} shade delay={0.2} ids={ids} />
      <Sleigh ids={ids} santaScale={santaScale} />
      <Reindeer x={-8} y={0} delay={0} ids={ids} />
      <Reindeer x={52} y={-2} nose delay={0.35} ids={ids} />
    </g>
  );
}
