'use client';

/**
 * Zusätzliche Weihnachts-Elemente für die HBC-Seite.
 * Jedes Element legt sich absolut in sein Eltern-Element (das braucht position:relative).
 *
 *  <Garland />   unter den Header:         <header style={{position:'relative'}}> … <Garland /></header>
 *  <SnowCap />   auf einen Button/Kasten:  <a className="btn" style={{position:'relative'}}>… <SnowCap /></a>
 *  <SnowDrift /> unten in den Hero:        <section className="hero"> … <SnowDrift /></section>
 *  <Stars />     in den Himmel des Hero:   <section className="hero"> … <Stars /></section>
 */

import { useEffect, useMemo, useRef, useState } from 'react';

const BULBS = ['#E8382C', '#F2C14E', '#4FA3FF', '#F4F1EA', '#3DBA6F'];

function useWidth<T extends Element>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.getBoundingClientRect().width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ---------- Lichterkette ---------- */
export function Garland({ span = 170, sag = 16, spacing = 30 }: { span?: number; sag?: number; spacing?: number }) {
  const [ref, w] = useWidth<SVGSVGElement>();
  const { wire, bulbs } = useMemo(() => {
    if (!w) return { wire: '', bulbs: [] as { x: number; y: number; a: number }[] };
    const n = Math.max(2, Math.round(w / span));
    const seg = w / n;
    let d = `M0 4`;
    const pts: { x: number; y: number; a: number }[] = [];
    for (let i = 0; i < n; i++) {
      const x0 = i * seg;
      d += ` Q${x0 + seg / 2} ${4 + sag * 2} ${x0 + seg} 4`;
      const k = Math.max(3, Math.round(seg / spacing));
      for (let j = 1; j < k; j++) {
        const t = j / k;
        const x = x0 + seg * t;
        const y = (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * (4 + sag * 2) + t * t * 4;
        const slope = 2 * (1 - t) * (sag * 2) - 2 * t * (sag * 2);
        pts.push({ x, y, a: (Math.atan2(slope, seg) * 180) / Math.PI });
      }
    }
    return { wire: d, bulbs: pts };
  }, [w, span, sag, spacing]);

  return (
    <svg ref={ref} className="hbcx-garland" aria-hidden="true" height={sag + 26} style={{ height: sag + 26 }}>
      <path d={wire} fill="none" stroke="#1d2a22" strokeWidth="1.6" />
      {bulbs.map((b, i) => {
        const c = BULBS[i % BULBS.length];
        return (
          <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a})`}>
            <rect x="-2.2" y="0" width="4.4" height="4" rx="1" fill="#2b3a2f" />
            <g className="hbcx-bulb" style={{ animationDelay: `${((i * 0.37) % 2.4).toFixed(2)}s` }}>
              <circle cx="0" cy="11" r="9" fill={c} opacity=".28" className="hbcx-glow" />
              <ellipse cx="0" cy="9.5" rx="3.6" ry="5.4" fill={c} />
              <ellipse cx="-1.2" cy="8" rx="1" ry="2" fill="#fff" opacity=".6" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------- Schneehaube auf Buttons ---------- */
export function SnowCap() {
  return (
    <svg className="hbcx-snowcap" viewBox="0 0 200 22" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M2 14 Q0 6 10 6 Q16 1 26 4 Q36 -1 48 4 Q58 2 66 6 Q78 0 92 5 Q104 1 114 5 Q126 0 138 4 Q150 1 160 6 Q172 2 182 5 Q196 4 198 12
           Q199 16 194 15 Q190 21 186 15 Q176 17 168 14 Q160 19 154 14 Q140 16 128 13 Q118 18 110 13 Q96 16 84 13 Q74 20 68 13
           Q54 16 42 13 Q34 18 28 14 Q16 16 10 15 Q3 18 2 14 Z"
        fill="#fff"
      />
      <path d="M10 6 Q16 1 26 4 Q36 -1 48 4 Q58 2 66 6 Q78 0 92 5 Q104 1 114 5 Q126 0 138 4 Q150 1 160 6 Q172 2 182 5"
            fill="none" stroke="#dfe9f5" strokeWidth="1.2" />
    </svg>
  );
}

/* ---------- Schneedecke mit Tannen ---------- */
function Fir({ x, h }: { x: number; h: number }) {
  const w = h * 0.62;
  return (
    <g transform={`translate(${x} ${-h})`}>
      <rect x={-h * 0.04} y={h * 0.86} width={h * 0.08} height={h * 0.16} fill="#3a2a1d" />
      {[0, 0.28, 0.54].map((o, i) => {
        const top = h * o;
        const bw = w * (0.55 + i * 0.22);
        const bh = h * 0.42;
        return (
          <g key={i}>
            <path d={`M0 ${top} L${bw / 2} ${top + bh} H${-bw / 2} Z`} fill="#123a2a" />
            <path d={`M0 ${top} L${bw * 0.22} ${top + bh * 0.42} Q0 ${top + bh * 0.52} ${-bw * 0.22} ${top + bh * 0.42} Z`} fill="#fff" />
            <path d={`M${-bw / 2} ${top + bh} Q${-bw / 4} ${top + bh - 5} 0 ${top + bh - 2} Q${bw / 4} ${top + bh - 5} ${bw / 2} ${top + bh}`}
                  fill="#fff" opacity=".9" />
          </g>
        );
      })}
    </g>
  );
}

export function SnowDrift({ height = 70, firs = true, firsAt = 'right' }: { height?: number; firs?: boolean; firsAt?: 'left' | 'right' }) {
  const [ref, w] = useWidth<SVGSVGElement>();
  const sparkles = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({ x: (i * 0.618034) % 1, y: 0.45 + ((i * 0.37) % 0.5), d: (i * 0.41) % 3 })),
    [],
  );
  const H = height;
  const hills = (pts: [number, number][]) => {
    let d = `M0 ${H * pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
      const mx = (x0 + x1) / 2;
      d += ` C${w * mx} ${H * y0} ${w * mx} ${H * y1} ${w * x1} ${H * y1}`;
    }
    return d + ` V${H} H0 Z`;
  };
  const back = w ? hills([[0, .22], [.14, .04], [.3, .3], [.47, .1], [.63, .34], [.8, .06], [1, .2]]) : '';
  const drift = w ? hills([[0, .5], [.1, .3], [.24, .58], [.4, .36], [.55, .6], [.7, .34], [.86, .52], [1, .32]]) : '';
  return (
    <svg ref={ref} className="hbcx-drift" height={H} aria-hidden="true" style={{ height: H }}>
      {w > 0 && (
        <>
          <path d={back} fill="#cfdcec" opacity=".85" />
          {firs && (
            <g transform={`translate(0 ${H * 0.3})`}>
              {(firsAt === 'right' ? [[0.9, 1.5], [0.955, 1.1], [0.84, 0.9]] : [[0.1, 1.5], [0.045, 1.1], [0.16, 0.9]]).map(([fx, fh]) => (
                <Fir key={fx} x={w * fx} h={H * fh} />
              ))}
            </g>
          )}
          <path d={drift} fill="#fff" />
          <path d={drift} fill="url(#hbcx-drift-shade)" />
          <defs>
            <linearGradient id="hbcx-drift-shade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="1" stopColor="#c9d8ea" stopOpacity=".7" />
            </linearGradient>
          </defs>
          {sparkles.map((s, i) => (
            <circle key={i} className="hbcx-sparkle" cx={s.x * w} cy={s.y * H} r="1.4" fill="#fff"
                    style={{ animationDelay: `${s.d.toFixed(2)}s` }} />
          ))}
        </>
      )}
    </svg>
  );
}

/* ---------- Funkelnde Sterne + Sternschnuppe ---------- */
export function Stars({ count = 34, area = 0.55 }: { count?: number; area?: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 0.754877) % 1) * 100,
        y: ((i * 0.569840) % 1) * area * 100,
        r: i % 7 === 0 ? 2.2 : 1 + ((i * 0.31) % 1),
        d: ((i * 0.53) % 4).toFixed(2),
      })),
    [count, area],
  );
  return (
    <div className="hbcx-stars" aria-hidden="true">
      {stars.map((s, i) => (
        <span key={i} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.r * 2, height: s.r * 2, animationDelay: `${s.d}s` }}
              className={s.r > 2 ? 'big' : undefined} />
      ))}
      <i className="hbcx-shoot" />
    </div>
  );
}
