/**
 * Weihnachtsgruß des HBC-Teams (Englisch).
 * Schrift „Great Vibes“ für „Merry Christmas“: in Next.js per next/font laden, z. B. in layout.tsx:
 *   import { Great_Vibes } from 'next/font/google';
 *   const xmasFont = Great_Vibes({ weight: '400', subsets: ['latin'], variable: '--font-xmas' });
 *   <html className={xmasFont.variable}>
 */

export function XmasGreeting({ large = false }: { large?: boolean }) {
  return (
    <div className={`hbcx-greeting${large ? ' is-large' : ''}`}>
      <p className="g1">The HBC Team wishes you</p>
      <p className="g2">Merry Christmas</p>
      <p className="g3">and a Happy New Year</p>
    </div>
  );
}

export default XmasGreeting;
