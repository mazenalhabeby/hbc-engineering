'use client';

/**
 * Schlitten mit Rentieren, der auf der Kreisbahn (Orbit) des HBC-Logos fährt.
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
 * occlude: Rechteck [x1, y1, x2, y2] der Buchstaben. Dort wird der Schlitten blasser,
 * damit es aussieht, als fahre er hinter dem Schriftzug durch.
 */

import { useEffect, useRef } from 'react';
import { SleighTeam, SLEIGH_CSS, SLEIGH_LENGTH } from './SleighArt';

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
  occlude?: [number, number, number, number];
  className?: string;
};

const TRAIL = 14;

export default function SleighOrbit({
  viewBox, cx, cy, rx, ry, angle = 0, size = 200, seconds = 10,
  clockwise = true, occlude, className,
}: Props) {
  const teamRef = useRef<SVGGElement>(null);
  const trailRef = useRef<SVGGElement>(null);

  useEffect(() => {
    const team = teamRef.current;
    const trail = trailRef.current;
    if (!team || !trail) return;
    const a = (angle * Math.PI) / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    const dir = clockwise ? 1 : -1;
    const scale = size / SLEIGH_LENGTH;
    const dots = Array.from(trail.children) as SVGCircleElement[];

    const point = (t: number): [number, number] => {
      const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      return [cx + ex * ca - ey * sa, cy + ex * sa + ey * ca];
    };
    const fade = (x: number, y: number) => {
      if (!occlude) return 1;
      const [x1, y1, x2, y2] = occlude;
      const dx = Math.max(x1 - x, 0, x - x2);
      const dy = Math.max(y1 - y, 0, y - y2);
      const d = Math.hypot(dx, dy);
      return 0.22 + 0.78 * Math.min(1, d / (size * 0.25));
    };
    const draw = (t: number) => {
      const [x, y] = point(t);
      const [x2, y2] = point(t + dir * 0.01);
      const rot = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI;
      const flip = x2 < x; // nach links fahren: spiegeln, damit niemand kopfüber fliegt
      let tilt = flip ? rot + 180 : rot;
      tilt = ((tilt + 540) % 360) - 180;
      tilt = Math.max(-26, Math.min(26, tilt)); // nur leicht in die Kurve legen, nie senkrecht
      team.setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${tilt}) scale(${flip ? -scale : scale} ${scale})`,
      );
      team.style.opacity = String(fade(x, y));
      // Funkenspur: hinter den Kufen entlang der Bahn zurückgehen
      let tt = t, px = x, py = y, dist = 0;
      dots.forEach((dot, i) => {
        const target = size * 0.5 + i * size * 0.055;
        while (dist < target) {
          tt -= dir * 0.004;
          const [nx, ny] = point(tt);
          dist += Math.hypot(nx - px, ny - py);
          px = nx; py = ny;
        }
        const jitter = Math.sin(i * 12.9 + t * 7) * size * 0.012;
        dot.setAttribute('cx', String(px));
        dot.setAttribute('cy', String(py + jitter));
        dot.style.opacity = String((1 - i / TRAIL) * 0.85 * fade(px, py));
      });
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      draw(-Math.PI / 2.4);
      return;
    }
    let raf = 0, start = 0;
    const loop = (now: number) => {
      if (!start) start = now;
      const t = dir * ((now - start) / 1000 / seconds) * Math.PI * 2 - Math.PI / 2;
      draw(t);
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
      <g ref={trailRef}>
        {Array.from({ length: TRAIL }, (_, i) => (
          <circle key={i} r={(3.2 - i * 0.17) * (size / SLEIGH_LENGTH)} fill={i % 3 ? '#F4E2A1' : '#FFFFFF'} opacity="0" />
        ))}
      </g>
      <g ref={teamRef} className="hbcx-sleigh" style={{ filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.45))' }}>
        <SleighTeam />
      </g>
    </svg>
  );
}
