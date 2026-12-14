'use client';

/**
 * Weihnachts-Intro: Der Weihnachtsmann fliegt mit Schlitten und Rentieren durchs Bild
 * und zieht das HBC-Logo an einem goldenen Seil hinter sich her. In der Mitte lässt er
 * es los und fliegt davon, dann erscheint der Gruß, danach blendet das Intro aus.
 *
 * Ersetzt in der Weihnachtszeit das normale Intro (Kugel), z. B. in HomePage.tsx:
 *   {isXmasSeason() ? <XmasIntro logoSrc="/hbc-letters.webp" /> : <Intro />}
 *
 * Läuft einmal pro Browser-Sitzung. Klick, Esc oder „Skip“ überspringt es.
 */

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SleighTeam, SLEIGH_CSS, SLEIGH_REAR } from './SleighArt';
import { XmasGreeting } from './XmasGreeting';
import { Stars } from './XmasExtras';

export function isXmasSeason(start = '12-01', end = '01-06') {
  if (typeof window !== 'undefined' && /[?&]xmas=1\b/.test(window.location.search)) return true;
  const d = new Date();
  const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return start <= end ? md >= start && md <= end : md >= start || md <= end;
}

type Props = {
  logoSrc: string;
  logoRatio?: number;     // Breite / Höhe des Logo-Bildes
  once?: boolean;         // nur einmal pro Sitzung
  onDone?: () => void;
  replayKey?: number;     // ändern, um das Intro erneut abzuspielen
};

const KEY = 'hbcx-intro-seen';
// Sichtbare Größe: In eingebetteten Ansichten (z. B. Apps, die die Seite in voller Höhe einbetten)
// ist innerHeight die ganze Seitenhöhe. Dann auf die Bildschirmhöhe begrenzen.
function viewport() {
  const sw = window.screen?.width || window.innerWidth;
  const sh = window.screen?.height || window.innerHeight;
  return { W: Math.min(window.innerWidth, sw), H: Math.min(window.innerHeight, sh) };
}

/** Writes to the ?debug=1 overlay (components/home/debugOverlay.ts) when it is active; otherwise does nothing. */
const debugLog = (msg: string) => {
  if (typeof window !== 'undefined') (window as Window & { __hbcDebug?: (s: string) => void }).__hbcDebug?.(msg);
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export default function XmasIntro({ logoSrc, logoRatio = 595 / 318, once = true, onDone, replayKey = 0 }: Props) {
  const [show, setShow] = useState(false);
  const [phase, setPhase] = useState<'fly' | 'greet' | 'out'>('fly');
  const teamRef = useRef<SVGGElement>(null);
  const ropeRef = useRef<SVGPathElement>(null);
  const burstRef = useRef<SVGGElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let seen = false;
    try { seen = once && sessionStorage.getItem(KEY) === '1'; } catch {}
    if (seen) { debugLog('intro skipped: already seen'); onDone?.(); return; }
    debugLog('intro start');
    doneRef.current = false;
    // Intentional: sessionStorage is only readable in the browser, so the intro starts after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhase('fly');
    setShow(true);
  }, [once, onDone, replayKey]);

  const finish = useCallback((reason: string) => {
    if (doneRef.current) return;
    doneRef.current = true;
    debugLog(`intro end: ${reason}`);
    setPhase('out');
    try { sessionStorage.setItem(KEY, '1'); } catch {}
    window.setTimeout(() => { setShow(false); onDone?.(); }, 800);
  }, [onDone]);

  useEffect(() => {
    if (!show) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish('Esc key'); };
    window.addEventListener('keydown', onKey);
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.style.overflow = '';
    };
  }, [show, finish]);

  useEffect(() => {
    if (!show) return;
    const team = teamRef.current, rope = ropeRef.current, logo = logoRef.current, burst = burstRef.current;
    if (!team || !rope || !logo || !burst) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FLY = 4600;          // Flug quer durchs Bild
    let raf = 0, t0 = 0, released = -1, relY = 0, pausedAt = 0;
    const timers: number[] = [];

    const frame = (now: number) => {
      const { W, H } = viewport();
      if (rootRef.current) rootRef.current.style.height = `${H}px`;
      // Erst loslegen, wenn die Seite sichtbar ist und eine echte Größe hat (Handy, eingebettete Ansichten)
      if (document.hidden || W < 120 || H < 120) { raf = requestAnimationFrame(frame); return; }
      if (!t0) t0 = now;
      const t = now - t0;
      const scale = clamp(W / 1400, 0.55, 1.15) * 1.75;
      const logoW = Math.min(640, W * 0.8), logoH = logoW / logoRatio;
      const L = Math.min(W * 0.2, 260);                 // Seillänge
      const cx = W / 2, cy = H * 0.36;

      // Gespann: von links nach rechts, im Bogen, nach dem Loslassen steigt es auf
      const p = t / FLY;
      // Strecke so gewählt, dass das Logo auf jeder Bildschirmbreite die Mitte erreicht
      const rearOff = -SLEIGH_REAR[0] * scale;
      const startX = -0.05 * W - rearOff;
      const endX = cx + logoW * 0.5 + L + rearOff + W * 0.9;
      const tx = startX + ease(clamp(p, 0, 1)) * (endX - startX);
      let ty = cy - Math.sin(clamp(p, 0, 1) * Math.PI) * H * 0.1 + Math.sin(t / 260) * 5;
      if (released >= 0) ty -= ((t - released) / 1000) ** 2 * H * 0.55;
      const rx = tx + SLEIGH_REAR[0] * scale, ry = ty + SLEIGH_REAR[1] * scale;
      const climb = released >= 0 ? -clamp((t - released) / 900, 0, 1) * 14 : Math.cos(p * Math.PI) * -4;
      team.setAttribute('transform', `translate(${tx} ${ry - SLEIGH_REAR[1] * scale}) rotate(${climb}) scale(${scale})`);

      // Logo hängt am Seil hinter dem Schlitten
      let lx = rx - L - logoW * 0.5;
      let ly = ry + logoH * 0.15;
      let rot = -3 + Math.sin(t / 300) * 2;
      if (released < 0 && (lx >= cx || p >= 0.9)) { released = t; relY = ly; setPhase('greet'); debugLog('intro greeting'); timers.push(window.setTimeout(() => finish('greeting done'), 3600)); }
      if (released >= 0) {
        const k = (t - released);
        lx = cx + 22 * Math.exp(-k / 260) * Math.sin(k / 95);
        const settle = clamp(k / 700, 0, 1);
        ly = relY + (cy - relY) * ease(settle);
        rot = rot * (1 - settle);
      }
      logo.style.transform = `translate(${lx - logoW / 2}px, ${ly - logoH / 2}px) rotate(${rot}deg)`;
      logo.style.width = `${logoW}px`;

      // Seil (mit Durchhang) vom Schlitten zum Logo
      if (released < 0) {
        const ax = lx + logoW * 0.36, ay = ly - logoH * 0.12;
        const mx = (ax + rx) / 2, my = Math.max(ay, ry) + 26;
        rope.setAttribute('d', `M${rx} ${ry} Q${mx} ${my} ${ax} ${ay}`);
        burst.setAttribute('transform', `translate(${ax} ${ay})`);
      } else {
        rope.style.opacity = String(clamp(1 - (t - released) / 250, 0, 1));
      }

      if (released < 0 || t - released < 2500) raf = requestAnimationFrame(frame);
    };

    if (reduce) {
      const { W, H } = viewport();
      if (rootRef.current) rootRef.current.style.height = `${H}px`;
      const logoW = Math.min(640, W * 0.8), logoH = logoW / logoRatio;
      logo.style.width = `${logoW}px`;
      logo.style.transform = `translate(${W / 2 - logoW / 2}px, ${H * 0.36 - logoH / 2}px)`;
      const sc = clamp(W / 1400, 0.55, 1.15) * 1.75;
      team.setAttribute('transform', `translate(${W / 2 + logoW * 0.18} ${H * 0.36 - logoH * 0.62}) scale(${sc})`);
      rope.style.display = 'none';
      // Reduced motion: no flight, go straight to the greeting (decided in the browser).
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPhase('greet');
      timers.push(window.setTimeout(() => finish('calm version done'), 3200));
    } else {
      raf = requestAnimationFrame(frame);
    }
    // Pausieren, solange die Seite im Hintergrund ist; danach genau dort weitermachen
    const onVis = () => {
      if (document.hidden) { pausedAt = performance.now(); }
      else if (pausedAt && t0) { t0 += performance.now() - pausedAt; pausedAt = 0; }
    };
    document.addEventListener('visibilitychange', onVis);
    // Sicherheitsnetz: Intro endet immer, gezählt ab dem ersten sichtbaren Moment
    const safety = window.setInterval(() => {
      if (t0 && !document.hidden && performance.now() - t0 > 12000) finish('safety timeout');
    }, 500);
    return () => {
      cancelAnimationFrame(raf); timers.forEach(clearTimeout); clearInterval(safety);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [show, logoRatio, finish]);

  if (!show) return null;

  return (
    <div ref={rootRef} className={`hbcx-intro is-${phase}`} onClick={() => finish('tap on intro')} role="dialog" aria-label="Merry Christmas from the HBC Team">
      <style>{SLEIGH_CSS}</style>
      <Stars count={46} area={0.7} />
      <div className="hbcx-intro-snow" aria-hidden="true">
        {Array.from({ length: 36 }, (_, i) => (
          <i key={i} style={{
            left: `${(i * 0.618034 * 100) % 100}%`,
            animationDuration: `${7 + ((i * 1.7) % 6)}s`,
            animationDelay: `${-((i * 0.83) % 8)}s`,
            width: `${3 + (i % 4)}px`, height: `${3 + (i % 4)}px`,
          }} />
        ))}
      </div>
      <div className="hbcx-intro-moon" aria-hidden="true" />

      <svg className="hbcx-intro-stage" aria-hidden="true">
        <path ref={ropeRef} fill="none" stroke="#E9C04F" strokeWidth="2.2" strokeLinecap="round" />
        <g ref={burstRef} className="hbcx-intro-burst">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * 26} cy={Math.sin(a) * 26} r="2.4" fill={i % 2 ? '#F3D36B' : '#fff'} />;
          })}
        </g>
        <g ref={teamRef} style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))' }}>
          <SleighTeam />
        </g>
      </svg>

      <div ref={logoRef} className="hbcx-intro-logo">
        <Image src={logoSrc} alt="HBC Engineering" width={760} height={Math.round(760 / logoRatio)}
               sizes="(max-width: 950px) 80vw, 760px" priority draggable={false} />
      </div>

      <div className="hbcx-intro-greeting">
        <XmasGreeting large />
      </div>

      <button type="button" className="hbcx-intro-skip" onClick={(e) => { e.stopPropagation(); finish('Skip button'); }}>
        Skip intro
      </button>
    </div>
  );
}
