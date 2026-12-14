/**
 * HBC Engineering – Hero-Botschaft für den US-Markt („Engineered in Austria. Trusted in America.“)
 *
 *  <HeroPitch />     Text + Buttons, links im bestehenden FlagHero (FlagHero braucht position:relative)
 *  <BrandStrip />    Leiste „We service machines & controls from …“ direkt unter dem Hero
 *  <MobileCallBar /> Anruf-Leiste unten am Handy (einmal in layout.tsx)
 *
 * WICHTIG: TRUST und BRANDS enthalten Beispielangaben. Nur behalten, was wirklich stimmt
 * (Versicherung, Schulungen, Antwortzeit, Marken, die ihr tatsächlich betreut).
 */

import './us-hero.css';

const PHONE = '+1 (469) 475-4604';
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, '')}`;

// Beispielangaben – nur Zutreffendes behalten
const TRUST = ['OSHA-trained technicians', 'Fully insured', 'Response within 4 business hours'];
const BRANDS = ['Siemens', 'Bosch Rexroth', 'Festo', 'Weingärtner', 'SMW-Autoblok'];

// Spruch im Hero – hier einfach austauschen
const HEADLINE: [string, string] = ['Engineered in Austria.', 'Trusted in America.'];

export function HeroPitch({ quoteHref = '/contact', phone = PHONE, headline = HEADLINE }: {
  quoteHref?: string; phone?: string; headline?: [string, string];
}) {
  return (
    <div className="ush">
      <p className="ush-where">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" /><circle cx="12" cy="10" r="2.6" /></svg>
        Dallas, TX · Service nationwide
      </p>
      <h1>
        {headline[0]}<br />
        <span>{headline[1]}</span>
      </h1>
      <p className="ush-lead">
        Austrian engineering know-how, delivered by our team in Dallas: industrial maintenance, machine repair
        and new builds for plants across the U.S.
      </p>
      <div className="ush-cta">
        <a className="ush-btn" href={quoteHref}>Request a Quote</a>
        <a className="ush-call" href={tel(phone)}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
          {phone}
        </a>
      </div>
      <ul className="ush-trust">
        {TRUST.map((t) => (
          <li key={t}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BrandStrip() {
  return (
    <section className="usb" aria-label="Machines and controls we service">
      <div className="usb-in">
        <p>We service machines &amp; controls from</p>
        <ul>
          {BRANDS.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </div>
    </section>
  );
}

export function MobileCallBar({ phone = PHONE, quoteHref = '/contact' }: { phone?: string; quoteHref?: string }) {
  return (
    <div className="usm" role="region" aria-label="Quick contact">
      <a className="usm-call" href={tel(phone)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z" /></svg>
        Call now
      </a>
      <a className="usm-quote" href={quoteHref}>Get a Quote</a>
    </div>
  );
}

export default HeroPitch;
