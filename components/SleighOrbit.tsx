'use client';

/**
 * Weihnachtsmann mit Rentieren, der auf der Kreisbahn (Orbit) des HBC-Logos fährt.
 * Das Gespann ist gelenkig: Rudolph, das Rentierpaar und der Schlitten sitzen jeweils
 * einzeln auf dem Ring und folgen der Rundung wie ein Zug. In den Kehren dreht es sich
 * wie in 3D (wird schmal und zeigt dann die andere Seite).
 *
 * Wird als Overlay über das Logo gelegt: Das Eltern-Element braucht position:relative,
 * viewBox muss dieselbe sein wie beim Logo-SVG (HbcMark), und cx/cy/rx/ry/angle
 * beschreiben die Ellipse der Bahn in diesen Koordinaten.
 *
 *   <div style={{ position: 'relative' }}>
 *     <HbcMark />
 *     <SleighOrbit viewBox="0 0 1000 500" cx={500} cy={250} rx={420} ry={110} angle={-35} />
 *   </div>
 *
 * occlude: Rechteck [x1, y1, x2, y2] der Buchstaben. Dort wird das Gespann blasser,
 * damit es aussieht, als fahre es hinter dem Schriftzug durch.
 */

import { useEffect, useRef } from 'react';
import {
  SLEIGH_CSS, SLEIGH_LENGTH, SleighDefs, SleighPart, ReindeerPairPart, RudolphPart, useSleighIds,
} from './SleighArt';

type Props = {
  viewBox: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  angle?: number;        // Neigung der Bahn in Grad
  size?: number;         // Länge des Gespanns in viewBox-Einheiten
  seconds?: number;      // Dauer einer Runde
  clockwise?: boolean;
  santaScale?: number;   // Weihnachtsmann im Schlitten größer zeichnen
  occlude?: [number, number, number, number];
  className?: string;
};

const TRAIL = 14;
const N = 900;                       // Stützpunkte der Ellipse
// Abstand der Teile hinter Rudolph, in Gespann-Einheiten (Gesamtlänge 200)
const GAP_PAIR = 58;
const GAP_SLEIGH = 120;
const MAX_TILT = 58;                 // so weit darf sich ein Teil in die Kurve legen

export default function SleighOrbit({
  viewBox, cx, cy, rx, ry, angle = 0, size = 260, seconds = 10,
  clockwise = true, santaScale = 1.3, occlude, className,
}: Props) {
  const ids = useSleighIds();
  const rudolphRef = useRef<SVGGElement>(null);
  const pairRef = useRef<SVGGElement>(null);
  const sleighRef = useRef<SVGGElement>(null);
  const reinsRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const parts = [rudolphRef.current, pairRef.current, sleighRef.current];
    const reins = reinsRef.current;
    const trail = trailRef.current;
    if (parts.some((p) => !p) || !reins || !trail) return;
    const dots = Array.from(trail.children) as SVGCircleElement[];
    const sc = size / SLEIGH_LENGTH;
    const dir = clockwise ? 1 : -1;

    // Ellipse einmal abtasten und nach Bogenlänge vermessen → gleichmäßiges Tempo
    const a = (angle * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    const px = new Float64Array(N + 1), py = new Float64Array(N + 1), len = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2 * dir - Math.PI / 2;
      const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      px[i] = cx + ex * ca - ey * sa;
      py[i] = cy + ex * sa + ey * ca;
      if (i) len[i] = len[i - 1] + Math.hypot(px[i] - px[i - 1], py[i] - py[i - 1]);
    }
    const total = len[N];

    // Punkt + Fahrtrichtung bei Bogenlänge s
    const at = (s: number) => {
      s = ((s % total) + total) % total;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (len[m] <= s) lo = m; else hi = m; }
      const f = (s - len[lo]) / (len[hi] - len[lo] || 1);
      const x = px[lo] + (px[hi] - px[lo]) * f;
      const y = py[lo] + (py[hi] - py[lo]) * f;
      const i0 = Math.max(0, lo - 3), i1 = Math.min(N, hi + 3);
      let tx = px[i1] - px[i0], ty = py[i1] - py[i0];
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      return { x, y, tx, ty };
    };

    // Ausrichtung: folgt der Tangente, spiegelt sich weich in den Kehren (3D-Wende)
    const pose = (tx: number, ty: number) => {
      let sx = Math.max(-1, Math.min(1, tx * 2.4));
      if (Math.abs(sx) < 0.16) sx = sx < 0 ? -0.16 : 0.16;
      let th = sx >= 0 ? Math.atan2(ty, tx) : Math.atan2(-ty, -tx);
      th = (th * 180) / Math.PI;
      th = Math.max(-MAX_TILT, Math.min(MAX_TILT, th));
      return { sx, th };
    };

    const fade = (x: number, y: number) => {
      if (!occlude) return 1;
      const [x1, y1, x2, y2] = occlude;
      const d = Math.hypot(Math.max(x1 - x, 0, x - x2), Math.max(y1 - y, 0, y - y2));
      return 0.22 + 0.78 * Math.min(1, d / (size * 0.18));
    };

    // Teile sitzen mit der Unterkante auf dem Ring (lokal 12 Einheiten nach oben versetzt)
    const placePart = (el: SVGGElement, s: number) => {
      const p = at(s);
      const { sx, th } = pose(p.tx, p.ty);
      el.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${th}) scale(${sx * sc} ${sc}) translate(0 -12)`);
      el.style.opacity = String(fade(p.x, p.y));
      return { p, th };
    };

    // Punkt über dem Ring (für Zügel), passend zur Neigung des Teils
    const lifted = (s: number, h: number) => {
      const p = at(s);
      const { th } = pose(p.tx, p.ty);
      const r = (th * Math.PI) / 180;
      return [p.x + Math.sin(r) * h * sc, p.y - Math.cos(r) * h * sc] as const;
    };

    const draw = (lead: number) => {
      placePart(parts[0]!, lead);
      placePart(parts[1]!, lead - GAP_PAIR * sc);
      placePart(parts[2]!, lead - GAP_SLEIGH * sc);

      // Zügel folgen der Rundung vom Schlitten bis zu Rudolph
      let d = '';
      const from = lead - (GAP_SLEIGH - 22) * sc, to = lead + 6 * sc;
      for (let k = 0; k <= 16; k++) {
        const s = from + ((to - from) * k) / 16;
        const [x, y] = lifted(s, 20);
        d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
      }
      reins.setAttribute('d', d);
      reins.style.opacity = String(fade(...lifted((from + to) / 2, 20)));

      // Funkenspur hinter den Kufen, entlang des Rings
      dots.forEach((dot, i) => {
        const s = lead - (GAP_SLEIGH + 40) * sc - i * size * 0.05;
        const p = at(s);
        const jitter = Math.sin(i * 12.9 + lead * 0.05) * size * 0.012;
        dot.setAttribute('cx', String(p.x));
        dot.setAttribute('cy', String(p.y - 4 * sc + jitter));
        dot.style.opacity = String((1 - i / TRAIL) * 0.85 * fade(p.x, p.y));
      });
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(total * 0.18);
      return;
    }
    let raf = 0, start = 0;
    const loop = (now: number) => {
      if (!start) start = now;
      draw((((now - start) / 1000) / seconds) * total);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cx, cy, rx, ry, angle, size, seconds, clockwise, occlude]);

  return (
    <svg
      className={className}
      viewBox={viewBox}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}
    >
      <style>{SLEIGH_CSS}</style>
      <SleighDefs ids={ids} />
      <g ref={trailRef}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <circle key={i} r={(3.2 - i * 0.17) * (size / SLEIGH_LENGTH)} fill={i % 3 ? '#F4E2A1' : '#FFFFFF'} opacity="0" />
        ))}
      </g>
      <g style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.45))' }}>
        <path ref={reinsRef} fill="none" stroke="#E9C04F" strokeWidth={1.4 * (size / SLEIGH_LENGTH)} strokeLinejoin="round" />
        <g ref={sleighRef}><SleighPart ids={ids} santaScale={santaScale} /></g>
        <g ref={pairRef}><ReindeerPairPart ids={ids} /></g>
        <g ref={rudolphRef}><RudolphPart ids={ids} /></g>
      </g>
    </svg>
  );
}
