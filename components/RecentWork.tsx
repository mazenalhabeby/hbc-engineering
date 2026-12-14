'use client';

/**
 * HBC Engineering – Bereich „Recent Work“ mit echten Fotos aus dem Einsatz.
 *
 * Bilder liegen in public/work/ (WebP, mit JPG als Fallback).
 * Einbau z. B. in HomePage.tsx unter den Leistungen:  <RecentWork />
 *
 * WICHTIG vor dem Livegang:
 *  - Freigabe des Kunden für die Fotos einholen.
 *  - Die Texte in CASES sind Beispieltexte: durch die echten Angaben zum Einsatz ersetzen
 *    und SHOW_SAMPLE_NOTE auf false setzen.
 */

import { useCallback, useEffect, useState } from 'react';
import './recent-work.css';

const SHOW_SAMPLE_NOTE = true;

type Case = {
  id: string;
  image: string;
  focus?: string;      // Bildausschnitt (CSS object-position)
  alt: string;
  tag: string;
  title: string;
  text: string;
  challenge?: string;
  work?: string;
  result?: string;
  facts?: { value: string; label: string }[];
};

const CASES: Case[] = [
  {
    id: 'precision-alignment',
    image: 'precision-alignment',
    alt: 'Dial indicator measuring runout on a steady rest of a heavy-duty CNC lathe',
    tag: 'Industrial Maintenance · Texas',
    title: 'Heavy-duty CNC lathe: steady rest realignment',
    text: 'Our technicians brought a long-shaft turning center back into tolerance on site.',
    challenge: 'Chatter marks and runout on long shafts were scrapping parts.',
    work: 'Inspected and realigned the steady rests, checked guideways and hydraulics, verified with dial indicators.',
    result: 'Runout back within spec and the machine returned to full production.',
    facts: [
      { value: '0.01 mm', label: 'Runout after alignment' },
      { value: '3 days', label: 'On site' },
    ],
  },
  {
    id: 'spindle-chuck',
    image: 'spindle-chuck',
    alt: 'Hydraulic three-jaw chuck holding a long steel shaft in a CNC lathe',
    tag: 'Mechanical',
    title: 'Spindle and chuck inspection',
    text: 'Chuck jaws, clamping pressure and spindle checked and adjusted for safe, repeatable clamping.',
  },
  {
    id: 'hydraulics-pneumatics',
    image: 'hydraulics-pneumatics',
    alt: 'Pneumatic service units and hydraulic directional valves with indicator lights in a control cabinet',
    tag: 'Electrical · Hydraulics',
    title: 'Hydraulics and pneumatics service',
    text: 'Valves, service units and central lubrication tested, faults traced and fixed – with full documentation.',
  },
];

function Photo({ c, srcBase, sizes, onOpen }: { c: Case; srcBase: string; sizes: string; onOpen: () => void }) {
  return (
    <button type="button" className="rw-zoom" onClick={onOpen} aria-label={`Enlarge photo: ${c.title}`}>
      <picture>
        <source srcSet={`${srcBase}${c.image}.webp`} type="image/webp" />
        <img src={`${srcBase}${c.image}.jpg`} alt={c.alt} loading="lazy" decoding="async" sizes={sizes}
             style={c.focus ? { objectPosition: c.focus } : undefined} />
      </picture>
      <span className="rw-zoom-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5M11 8v6M8 11h6" />
        </svg>
      </span>
    </button>
  );
}

function Lightbox({ index, srcBase, onClose, onMove }: {
  index: number; srcBase: string; onClose: () => void; onMove: (d: number) => void;
}) {
  const c = CASES[index];
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose, onMove]);
  return (
    <div className="rw-lb" role="dialog" aria-modal="true" aria-label={c.title} onClick={onClose}>
      <figure onClick={(e) => e.stopPropagation()}>
        <picture>
          <source srcSet={`${srcBase}${c.image}.webp`} type="image/webp" />
          <img src={`${srcBase}${c.image}.jpg`} alt={c.alt} />
        </picture>
        <figcaption><strong>{c.title}</strong><span>{index + 1} / {CASES.length}</span></figcaption>
      </figure>
      <button type="button" className="rw-lb-btn rw-lb-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); onMove(-1); }}>‹</button>
      <button type="button" className="rw-lb-btn rw-lb-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); onMove(1); }}>›</button>
      <button type="button" className="rw-lb-close" aria-label="Close" autoFocus onClick={onClose}>×</button>
    </div>
  );
}

export default function RecentWork({
  srcBase = '/work/',
  phone = '+1 (469) 475-4604',
  proposalHref = '/contact',
}: { srcBase?: string; phone?: string; proposalHref?: string }) {
  const [main, ...more] = CASES;
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + CASES.length) % CASES.length)), []);
  const tel = `tel:${phone.replace(/[^\d+]/g, '')}`;

  return (
    <section className="rw" aria-labelledby="rw-title">
      <div className="rw-in">
        <header className="rw-head">
          <h2 id="rw-title">Recent work</h2>
          <p>Real machines, real fixes. A look at what our team does on the shop floor every day.</p>
        </header>

        <article className="rw-main">
          <div className="rw-photo">
            <Photo c={main} srcBase={srcBase} sizes="(max-width: 900px) 100vw, 60vw" onOpen={() => setOpen(0)} />
          </div>
          <div className="rw-body">
            <p className="rw-tag">{main.tag}</p>
            <h3>{main.title}</h3>
            <p className="rw-lead">{main.text}</p>
            <dl className="rw-steps">
              <div><dt>Challenge</dt><dd>{main.challenge}</dd></div>
              <div><dt>What we did</dt><dd>{main.work}</dd></div>
              <div><dt>Result</dt><dd>{main.result}</dd></div>
            </dl>
            {main.facts && (
              <ul className="rw-facts">
                {main.facts.map((f) => (
                  <li key={f.label}><strong>{f.value}</strong><span>{f.label}</span></li>
                ))}
              </ul>
            )}
          </div>
        </article>

        <div className="rw-grid">
          {more.map((c, i) => (
            <article key={c.id} className="rw-card">
              <div className="rw-photo"><Photo c={c} srcBase={srcBase} sizes="(max-width: 900px) 100vw, 40vw" onOpen={() => setOpen(i + 1)} /></div>
              <div className="rw-card-body">
                <p className="rw-tag">{c.tag}</p>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            </article>
          ))}
        </div>

        {SHOW_SAMPLE_NOTE && (
          <p className="rw-note">Sample text – replace with the real project details before going live.</p>
        )}

        <div className="rw-cta">
          <div>
            <h3>Machine down?</h3>
            <p>Talk directly to our team in Dallas – we help across the United States.</p>
          </div>
          <div className="rw-cta-actions">
            <a className="rw-btn" href={proposalHref}>Request a Quote</a>
            <a className="rw-call" href={tel}>Call {phone}</a>
          </div>
        </div>
      </div>
      {open !== null && <Lightbox index={open} srcBase={srcBase} onClose={close} onMove={move} />}
    </section>
  );
}
