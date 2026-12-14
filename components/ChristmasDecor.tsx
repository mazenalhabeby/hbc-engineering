'use client';

/**
 * HBC Engineering – Weihnachts-Deko (Next.js)
 * Schneefall mit Schalter, Weihnachtsbaum, Nikolausmütze auf dem Logo, Festtags-Banner.
 *
 * Einbau in app/layout.tsx (bzw. app/[locale]/layout.tsx), direkt vor </body>:
 *   import ChristmasDecor from '@/components/ChristmasDecor';
 *   ...
 *   <ChristmasDecor />
 *
 * Erscheint nur vom 1.12. bis 6.1. Zum Testen: ?xmas=1 an die URL hängen.
 * Mütze: dem Logo-Element (z. B. in SiteHeader.tsx / HbcMark.tsx) data-xmas-hat geben.
 */

import { useEffect, useState } from 'react';
import './christmas.css';

type Props = {
  start?: string;          // MM-TT
  end?: string;            // MM-TT
  snow?: boolean;
  tree?: boolean;
  hat?: boolean;
  banner?: boolean;
  flakes?: number;
  bannerText?: string;
  hatSelector?: string;
  force?: boolean;
};

const HAT_SVG =
  '<svg viewBox="0 0 64 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
  '<path d="M8 44 C14 22 30 6 46 8 C56 9 60 18 58 28 C54 22 48 20 44 24 C40 30 44 38 44 44 Z" fill="#B3261E"/>' +
  '<path d="M44 44 C44 38 40 30 44 24 C47 21 51 21 54 24" fill="none" stroke="#8E1D16" stroke-width="2" opacity=".6"/>' +
  '<rect x="3" y="40" width="46" height="13" rx="6.5" fill="#F4F1EA" stroke="#E2DCCD"/>' +
  '<circle cx="58" cy="30" r="6" fill="#F4F1EA" stroke="#E2DCCD"/></svg>';

const LIGHTS: [number, number][] = [
  [30, 20], [24, 30], [36, 32], [20, 44], [31, 42], [41, 46],
  [16, 58], [27, 55], [37, 58], [46, 60], [22, 66], [40, 67],
];
const LIGHT_COLORS = ['#B3261E', '#F4F1EA', '#E0B54A', '#8FB8E8'];

function store(key: string, val?: string): string | null {
  try {
    if (val === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, val);
  } catch {}
  return null;
}

function inSeason(start: string, end: string, force: boolean) {
  if (force || /[?&]xmas=1\b/.test(window.location.search)) return true;
  const d = new Date();
  const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return start <= end ? md >= start && md <= end : md >= start || md <= end;
}

export default function ChristmasDecor({
  start = '12-01',
  end = '01-06',
  snow = true,
  tree = true,
  hat = true,
  banner = true,
  flakes = 70,
  bannerText = 'Merry Christmas & a Happy New Year from Dallas and Laakirchen',
  hatSelector = '[data-xmas-hat]',
  force = false,
}: Props) {
  const [active, setActive] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [snowOn, setSnowOn] = useState(false);
  const [daysLeft, setDaysLeft] = useState(0);
  const bannerKey = `hbcx-banner-${new Date().getFullYear()}`;

  // Saison prüfen (nur im Browser, damit kein Hydration-Fehler entsteht)
  useEffect(() => {
    if (!inSeason(start, end, force)) return;
    // Intentional: the season (visitor's date) is only known in the browser; deciding after
    // hydration keeps server and client HTML identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActive(true);
    const now = new Date();
    const xmas = new Date(now.getFullYear(), 11, 25);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    setDaysLeft(Math.round((xmas.getTime() - today.getTime()) / 86400000));
    setShowBanner(banner && store(bannerKey) !== 'closed');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSnowOn(snow && store('hbcx-snow') !== 'off' && !reduce);
  }, [start, end, force, banner, snow, bannerKey]);

  // Mütze aufs Logo setzen
  useEffect(() => {
    if (!active || !hat) return;
    const el = document.querySelector<HTMLElement>(hatSelector);
    if (!el) return;
    const host = el.tagName === 'IMG' ? el.parentElement! : el;
    const addedClass = getComputedStyle(host).position === 'static';
    if (addedClass) host.classList.add('hbcx-hat-host');
    const hatEl = document.createElement('span');
    hatEl.className = 'hbcx-hat';
    hatEl.innerHTML = HAT_SVG;
    host.appendChild(hatEl);
    const place = () => {
      const h = el.getBoundingClientRect().height || 40;
      const w = Math.max(22, Math.min(54, h * 0.75));
      hatEl.style.width = `${w}px`;
      hatEl.style.left = `${-w * 0.28}px`;
      hatEl.style.top = `${-w * 0.62}px`;
    };
    place();
    window.addEventListener('resize', place);
    if (el instanceof HTMLImageElement && !el.complete) el.addEventListener('load', place);
    return () => {
      window.removeEventListener('resize', place);
      hatEl.remove();
      if (addedClass) host.classList.remove('hbcx-hat-host');
    };
  }, [active, hat, hatSelector]);

  // Schneefall
  useEffect(() => {
    if (!active || !snowOn) return;
    const canvas = document.getElementById('hbcx-snow') as HTMLCanvasElement | null;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, raf = 0, last = 0;
    type F = { x: number; y: number; r: number; v: number; p: number; o: number; c: boolean; s: number };
    const list: F[] = [];
    const make = (y: number): F => ({
      x: Math.random() * W, y, r: Math.random() * 2.2 + 0.9,
      v: Math.random() * 28 + 22, p: Math.random() * 6.28, o: Math.random() * 0.45 + 0.5,
      c: Math.random() < 0.16, s: Math.random() * 6.28,
    });
    const resize = () => {
      W = Math.min(window.innerWidth, window.screen?.width || window.innerWidth);
      H = Math.min(window.innerHeight, window.screen?.height || window.innerHeight);
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = W < 640 ? Math.round(flakes / 2) : flakes;
      while (list.length < n) list.push(make(Math.random() * H));
      list.length = n;
    };
    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < list.length; i++) {
        const f = list[i];
        f.p += dt * 0.9;
        f.y += f.v * dt * (f.r / 2);
        f.x += Math.sin(f.p) * 12 * dt;
        if (f.y > H + 5) { list[i] = make(-5); continue; }
        if (f.x > W + 5) f.x = -5; else if (f.x < -5) f.x = W + 5;
        if (f.c) {
          // Schneekristall mit sechs Armen
          const R = f.r * 3;
          f.s += dt * 0.6;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.s);
          ctx.strokeStyle = `rgba(255,255,255,${f.o})`;
          ctx.lineWidth = 1.1;
          ctx.shadowColor = 'rgba(21,34,59,.35)';
          ctx.shadowBlur = 2;
          ctx.beginPath();
          for (let k = 0; k < 6; k++) {
            ctx.moveTo(0, 0); ctx.lineTo(R, 0);
            ctx.moveTo(R * 0.55, 0); ctx.lineTo(R * 0.8, R * 0.22);
            ctx.moveTo(R * 0.55, 0); ctx.lineTo(R * 0.8, -R * 0.22);
            ctx.rotate(Math.PI / 3);
          }
          ctx.stroke();
          ctx.restore();
          continue;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, 6.283);
        ctx.fillStyle = `rgba(255,255,255,${f.o})`;
        ctx.fill();
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = `rgba(21,34,59,${f.o * 0.25})`;
        ctx.stroke();
      }
      raf = requestAnimationFrame(frame);
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = 0; raf = requestAnimationFrame(frame); }
    };
    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      ctx.clearRect(0, 0, W, H);
    };
  }, [active, snowOn, flakes]);

  if (!active) return null;

  return (
    <>
      {showBanner && (
        <div className="hbcx-banner" role="note">
          <span aria-hidden="true">❄</span>
          {daysLeft > 1 && <><b>{daysLeft} days until Christmas</b> · </>}
          {daysLeft === 1 && <><b>Merry Christmas Eve</b> · </>}
          {bannerText}
          <span aria-hidden="true">❄</span>
          <button
            type="button"
            aria-label="Close"
            onClick={() => { setShowBanner(false); store(bannerKey, 'closed'); }}
          >
            ×
          </button>
        </div>
      )}

      {snow && (
        <>
          <canvas id="hbcx-snow" className="hbcx-snow" aria-hidden="true" hidden={!snowOn} />
          <button
            type="button"
            className="hbcx-toggle"
            aria-pressed={snowOn}
            aria-label="Toggle snow"
            title="Snow on/off"
            onClick={() => { const v = !snowOn; store('hbcx-snow', v ? 'on' : 'off'); setSnowOn(v); }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5-1-3.5M20 13.5l-3.5.5 1 3.5M4 13.5l3.5.5-1 3.5M20 10.5l-3.5-.5 1-3.5" />
            </svg>
          </button>
        </>
      )}

      {tree && (
        <div className="hbcx-tree" aria-hidden="true">
          <svg viewBox="0 0 60 84" xmlns="http://www.w3.org/2000/svg">
            <rect x="26" y="70" width="8" height="10" rx="1.5" fill="#6B4A2E" />
            <path d="M30 12 L48 38 H40 L54 56 H44 L58 72 H2 L16 56 H6 L20 38 H12 Z" fill="#1E4D3A" />
            <path d="M30 12 L48 38 H40 L54 56 H44 L58 72 H30 Z" fill="#17402F" opacity=".55" />
            <path d="M14 40 Q30 48 46 38 M10 58 Q30 66 50 56" fill="none" stroke="#E0B54A" strokeWidth="1.2" opacity=".8" />
            {LIGHTS.map(([cx, cy], i) => (
              <circle key={i} className="l" cx={cx} cy={cy} r="2.2"
                fill={LIGHT_COLORS[i % 4]} style={{ animationDelay: `${(i * 0.27).toFixed(2)}s` }} />
            ))}
            <path className="star" fill="#E0B54A"
              d="M30 1 L32.6 6.4 L38.5 7.2 L34.2 11.3 L35.3 17.2 L30 14.4 L24.7 17.2 L25.8 11.3 L21.5 7.2 L27.4 6.4 Z" />
          </svg>
        </div>
      )}
    </>
  );
}
