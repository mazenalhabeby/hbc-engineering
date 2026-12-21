/* eslint-disable */
// @ts-nocheck
"use client";

/*
 * HBC Christmas: cowboy intro + countdown, everything in this one file.
 *
 *   import HBCXmas from "@/components/HBCXmas";
 *   <HBCXmas />
 *
 * Runs December 1 to January 6. Test any time with ?xmas=1
 *
 * On this site: rendered by components/home/XmasIntroGate.tsx for the whole visit, so the countdown
 * stays after the intro. The gate passes intro={false} when the boot script (introState.ts)
 * decided this visit gets no intro.
 */
import { useEffect, useRef, useState } from "react";

export default function HBCXmas({ once = true, onDone, intro = true }: { once?: boolean; onDone?: () => void; intro?: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (daysLeft(false) !== null) setOn(true);
    else onDone?.();
  }, []);
  if (!on) return null;
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      {intro && <XmasIntro once={once} onDone={onDone} />}
      <XmasCountdown />
    </>
  );
}

// ---------- Intro ----------
const SEEN = "hbcx-intro-seen";

type IntroProps = {
  /** Show the intro only once per browser session */
  once?: boolean;
  /** Called when the intro is over, or straight away if it was already seen */
  onDone?: () => void;
  /** Change this number to play the intro again */
  replayKey?: number;
  /** Used by the old Santa intro. Accepted so existing code keeps working. */
  logoSrc?: string;
  logoRatio?: number;
};

export function XmasIntro({ once = true, onDone, replayKey = 0 }: IntroProps) {
  const host = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    let seen = false;
    try {
      seen = once && sessionStorage.getItem(SEEN) === "1";
    } catch {}
    if (seen || !host.current) {
      done.current?.();
      return;
    }
    return cowboyIntro(host.current, () => {
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
      done.current?.();
    });
  }, [once, replayKey]);

  return <div ref={host} />;
}


// ---------- Countdown ----------
type CountdownProps = {
  /** Greeting after the countdown */
  text?: string;
  /** Show it outside December 1 to January 6 too */
  force?: boolean;
};

/** Whole days until December 25 in the visitor's time zone, or null outside the season */
function daysLeft(force: boolean): number | null {
  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  const season = month === 11 || (month === 0 && day <= 6);
  if (!season && !force && !/[?&]xmas=1\b/.test(window.location.search)) return null;
  const today = Date.UTC(now.getFullYear(), month, day);
  return Math.round((Date.UTC(now.getFullYear(), 11, 25) - today) / 864e5);
}

function headline(days: number, season: boolean) {
  if (!season) return "";
  if (days > 1) return `${days} days until Christmas`;
  if (days === 1) return "It's Christmas Eve";
  if (days === 0) return "It's Christmas Day";
  return "";
}

export function XmasCountdown({
  text = "Merry Christmas & a Happy New Year from Dallas and Laakirchen",
  force = false,
}: CountdownProps) {
  const [days, setDays] = useState<number | null>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const update = () => setDays(daysLeft(force));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [force]);

  if (days === null || closed) return null;
  // In January the next December 25 is far away: show the greeting only
  const lead = headline(days, days <= 60);

  return (
    <div className="hbcc-countdown" role="note" lang="en">
      <span aria-hidden="true">❄</span>
      <p>
        {lead && <b>{lead}</b>}
        {lead && " · "}
        {text}
      </p>
      <span aria-hidden="true">❄</span>
      <button
        type="button"
        aria-label="Close"
        onClick={() => setClosed(true)}
      >
        ×
      </button>
    </div>
  );
}


// ---------- Animation ----------
/* HBC Field cowboy intro: rides in, jumps off, lassoes the greeting and pulls it on screen.
   cowboyIntro(host, onDone) starts it and returns a function that removes it. */
  const ART = `<defs>
<linearGradient id="hbcc-hbc-top" x1="0" y1="0" x2="0.15" y2="1">
<stop offset="0" stop-color="#059669"/>
<stop offset="1" stop-color="#10b981"/>
</linearGradient>
<linearGradient id="hbcc-hbc-band" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#2f8a73"/>
<stop offset="0.42" stop-color="#407b92"/>
<stop offset="1" stop-color="#4a68c4"/>
</linearGradient>
<linearGradient id="hbcc-hbc-bottom" x1="0" y1="0" x2="0.15" y2="1">
<stop offset="0" stop-color="#3b82f6"/>
<stop offset="1" stop-color="#57a0fa"/>
</linearGradient>
<linearGradient id="hbcc-fell" gradientUnits="userSpaceOnUse" x1="0" y1="1365" x2="0" y2="2600"><stop offset="0" stop-color="#c07a42"/><stop offset="1" stop-color="#a8622f"/></linearGradient>
<clipPath id="hbcc-kopf"><path d="M2040 1960C2170 1880 2260 1640 2370 1490C2420 1420 2470 1370 2530 1365C2630 1380 2700 1470 2755 1580L2880 1780C2925 1860 2905 1935 2845 1950C2790 1965 2745 1945 2715 1900C2680 1862 2630 1850 2580 1838C2540 1828 2510 1810 2490 1780C2440 1880 2425 1980 2420 2080C2430 2220 2380 2340 2280 2420C2100 2510 1800 2530 1500 2480C1350 2455 1250 2420 1180 2400C1000 2440 860 2350 842 2180C825 2030 920 1930 1080 1920C1250 1910 1400 1990 1560 2000C1750 2010 1930 2010 2040 1960Z"/></clipPath>
<clipPath id="hbcc-up-h"><path d="M0 0H4000V2770H0Z"/></clipPath><clipPath id="hbcc-low-h"><path d="M0 2770H4000V4000H0Z"/></clipPath>
<clipPath id="hbcc-up-f"><path d="M0 0H4000V2710H0Z"/></clipPath><clipPath id="hbcc-low-f"><path d="M0 2710H4000V4000H0Z"/></clipPath>
<linearGradient id="hbcc-snowfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9cbe4"/></linearGradient>
<g id="hbcc-fir"><path d="M-4-8H4V6H-4Z" fill="#3a2a1d"/><path d="M0-42L31-6H-31ZM0-70L25-32H-25ZM0-100L19-58H-19Z" fill="#123a2a"/><path d="M0-100L10-78Q0-72-10-78ZM0-66L12-49Q0-44-12-49ZM0-38L14-22Q0-16-14-22Z" fill="#eef4fb"/></g></defs>
<g data-p="stage"><path data-p="hillBack" fill="#8fa3c4"/><g data-p="firs"></g><path data-p="hillFront" fill="url(#hbcc-snowfill)"/>
<ellipse data-p="shadowH" rx="1150" ry="55" fill="#15223b" opacity=".22"/><ellipse data-p="shadowC" rx="1150" ry="55" fill="#15223b" opacity=".22"/>
<path data-p="backA" class="rope-a" fill="none" stroke="#b98a4e" stroke-linecap="round"/><path data-p="backB" class="rope-b" fill="none" stroke="#e9c88f"/><g data-p="text" text-anchor="middle" font-family="'HBC Great Vibes','Brush Script MT',cursive"><text data-p="l1" fill="#f3d36b">Merry Christmas</text><text data-p="l2" fill="#fff">and a Happy New Year</text><g data-p="sender" fill="#fff" font-weight="600" style="font-family:var(--font-inter),Inter,'Helvetica Neue',Arial,sans-serif"><text data-p="l3">from your HBC Engineering team</text><text data-p="l4">and the HBC Field app</text><g data-p="appLogo">
<polygon points="363,0 0,999 718,941" fill="#9dc1b4"/>
<polygon points="363,0 718,941 1737,999" fill="url(#hbcc-hbc-top)"/>
<polygon points="0,999 718,941 1737,999 718,1059" fill="url(#hbcc-hbc-band)"/>
<polygon points="0,999 718,1059 363,2000" fill="#c8cee3"/>
<polygon points="718,1059 1737,999 363,2000" fill="url(#hbcc-hbc-bottom)"/>
</g></g></g>
<g data-p="sparks"><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#fff"/><path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2Z" fill="#f3d36b"/></g>
<g data-p="horse"><g data-p="tail"><path id="hbcc-schweif" d="M900 1975C740 1930 640 2050 625 2250C612 2450 570 2610 470 2740C530 2745 580 2735 625 2710C610 2750 590 2780 565 2805C700 2770 780 2640 800 2490C815 2360 815 2230 890 2130Z" fill="#2e1a10"/>
<path d="M790 2040C710 2130 710 2300 690 2450C680 2540 650 2620 610 2680" fill="none" stroke="#54331f" stroke-width="14" stroke-linecap="round"/>
</g><g transform="translate(190 -30)"><g data-p="hindFar"><g data-p="hindFarL"><g clip-path="url(#hbcc-low-h)"><path d="M845 2180C835 2380 925 2480 935 2590C935 2660 880 2700 882 2765C890 2850 922 2930 922 3025H1018C1016 2930 1002 2860 1008 2795C1030 2700 1120 2630 1190 2530C1250 2450 1290 2380 1290 2250Z" fill="#7c4420"/><path d="M904 2900C913 2940 919 2980 919 3025H1021C1020 2980 1016 2940 1012 2900Z" fill="#d9cfc2"/><path d="M916 3020H1024L1066 3130H902Z" fill="#2b2320"/></g></g><circle cx="945" cy="2770" r="64" fill="#7c4420"/><g clip-path="url(#hbcc-up-h)"><path d="M845 2180C835 2380 925 2480 935 2590C935 2660 880 2700 882 2765C890 2850 922 2930 922 3025H1018C1016 2930 1002 2860 1008 2795C1030 2700 1120 2630 1190 2530C1250 2450 1290 2380 1290 2250Z" fill="#7c4420"/><path d="M904 2900C913 2940 919 2980 919 3025H1021C1020 2980 1016 2940 1012 2900Z" fill="#d9cfc2"/><path d="M916 3020H1024L1066 3130H902Z" fill="#2b2320"/></g></g></g><g transform="translate(80 -30)"><g data-p="foreFar"><g data-p="foreFarL"><g clip-path="url(#hbcc-low-f)"><path d="M2110 2300C2130 2480 2162 2600 2165 2700C2160 2800 2172 2900 2174 3025H2266C2264 2900 2276 2800 2282 2700C2300 2580 2335 2480 2310 2250Z" fill="#7c4420"/><path d="M2167 2900L2171 3025H2269L2270 2900Z" fill="#d9cfc2"/><path d="M2168 3020H2272L2312 3130H2156Z" fill="#2b2320"/></g></g><circle cx="2223" cy="2710" r="59" fill="#7c4420"/><g clip-path="url(#hbcc-up-f)"><path d="M2110 2300C2130 2480 2162 2600 2165 2700C2160 2800 2172 2900 2174 3025H2266C2264 2900 2276 2800 2282 2700C2300 2580 2335 2480 2310 2250Z" fill="#7c4420"/><path d="M2167 2900L2171 3025H2269L2270 2900Z" fill="#d9cfc2"/><path d="M2168 3020H2272L2312 3130H2156Z" fill="#2b2320"/></g></g></g>
<path d="M2470 1420C2440 1330 2450 1260 2490 1210C2540 1260 2560 1330 2550 1400Z" fill="#7c4420"/>
<path id="hbcc-koerper" d="M2040 1960C2170 1880 2260 1640 2370 1490C2420 1420 2470 1370 2530 1365C2630 1380 2700 1470 2755 1580L2880 1780C2925 1860 2905 1935 2845 1950C2790 1965 2745 1945 2715 1900C2680 1862 2630 1850 2580 1838C2540 1828 2510 1810 2490 1780C2440 1880 2425 1980 2420 2080C2430 2220 2380 2340 2280 2420C2100 2510 1800 2530 1500 2480C1350 2455 1250 2420 1180 2400C1000 2440 860 2350 842 2180C825 2030 920 1930 1080 1920C1250 1910 1400 1990 1560 2000C1750 2010 1930 2010 2040 1960Z" fill="url(#hbcc-fell)"/>
<path d="M2280 2420C2100 2510 1800 2530 1500 2480C1350 2455 1250 2420 1180 2400C1500 2440 2000 2440 2180 2330Z" fill="#7c4420" opacity=".45"/>
<g transform=""><g data-p="hindNear"><g data-p="hindNearL"><g clip-path="url(#hbcc-low-h)"><path d="M845 2180C835 2380 925 2480 935 2590C935 2660 880 2700 882 2765C890 2850 922 2930 922 3025H1018C1016 2930 1002 2860 1008 2795C1030 2700 1120 2630 1190 2530C1250 2450 1290 2380 1290 2250Z" fill="url(#hbcc-fell)"/><path d="M904 2900C913 2940 919 2980 919 3025H1021C1020 2980 1016 2940 1012 2900Z" fill="#f6efe6"/><path d="M916 3020H1024L1066 3130H902Z" fill="#2b2320"/></g></g><circle cx="945" cy="2770" r="64" fill="#a8622f"/><g clip-path="url(#hbcc-up-h)"><path d="M845 2180C835 2380 925 2480 935 2590C935 2660 880 2700 882 2765C890 2850 922 2930 922 3025H1018C1016 2930 1002 2860 1008 2795C1030 2700 1120 2630 1190 2530C1250 2450 1290 2380 1290 2250Z" fill="url(#hbcc-fell)"/><path d="M904 2900C913 2940 919 2980 919 3025H1021C1020 2980 1016 2940 1012 2900Z" fill="#f6efe6"/><path d="M916 3020H1024L1066 3130H902Z" fill="#2b2320"/></g></g></g><g transform=""><g data-p="foreNear"><g data-p="foreNearL"><g clip-path="url(#hbcc-low-f)"><path d="M2110 2300C2130 2480 2162 2600 2165 2700C2160 2800 2172 2900 2174 3025H2266C2264 2900 2276 2800 2282 2700C2300 2580 2370 2480 2390 2250Z" fill="url(#hbcc-fell)"/><path d="M2167 2900L2171 3025H2269L2270 2900Z" fill="#f6efe6"/><path d="M2168 3020H2272L2312 3130H2156Z" fill="#2b2320"/></g></g><circle cx="2223" cy="2710" r="59" fill="#a8622f"/><g clip-path="url(#hbcc-up-f)"><path d="M2110 2300C2130 2480 2162 2600 2165 2700C2160 2800 2172 2900 2174 3025H2266C2264 2900 2276 2800 2282 2700C2300 2580 2370 2480 2390 2250Z" fill="url(#hbcc-fell)"/><path d="M2167 2900L2171 3025H2269L2270 2900Z" fill="#f6efe6"/><path d="M2168 3020H2272L2312 3130H2156Z" fill="#2b2320"/></g></g></g>
<g data-p="mane"><path id="hbcc-maehne" d="M2540 1350C2440 1340 2350 1400 2290 1500C2210 1620 2130 1790 2010 1950C2080 1960 2130 1950 2170 1920C2165 1960 2150 1990 2130 2020C2220 1990 2280 1920 2300 1840C2315 1860 2318 1885 2315 1910C2380 1850 2400 1770 2395 1690C2415 1705 2425 1725 2430 1745C2470 1670 2480 1590 2465 1520C2500 1490 2530 1430 2540 1350Z" fill="#2e1a10"/>
<path d="M2420 1440C2330 1540 2270 1700 2190 1830M2430 1540C2400 1640 2350 1720 2300 1780" fill="none" stroke="#54331f" stroke-width="14" stroke-linecap="round"/>
</g><path id="hbcc-blesse" clip-path="url(#hbcc-kopf)" d="M2640 1412C2690 1460 2725 1520 2755 1580L2880 1780C2890 1800 2897 1820 2899 1840C2850 1800 2790 1700 2740 1620C2700 1560 2660 1490 2640 1412Z" fill="#f6efe6"/>
<path d="M2520 1395C2490 1310 2505 1240 2555 1180C2605 1240 2620 1320 2595 1400Z" fill="#a8622f"/><path d="M2540 1385C2525 1320 2535 1275 2558 1235C2582 1280 2588 1330 2572 1385Z" fill="#7c4420"/>
<path id="hbcc-stirnlocke" d="M2530 1345C2610 1340 2670 1400 2680 1500C2650 1470 2630 1460 2610 1455C2615 1480 2612 1500 2605 1520C2580 1450 2540 1410 2530 1345Z" fill="#2e1a10"/>
<ellipse cx="2650" cy="1590" rx="36" ry="42" fill="#fff"/><ellipse cx="2658" cy="1594" rx="26" ry="33" fill="#1c100a"/><circle cx="2667" cy="1580" r="9" fill="#fff"/>
<path d="M2598 1548Q2636 1505 2686 1526" fill="none" stroke="#2e1a10" stroke-width="16" stroke-linecap="round"/>
<ellipse cx="2852" cy="1836" rx="15" ry="23" transform="rotate(-30 2852 1836)" fill="#2e1a10"/>
<path d="M2878 1898Q2820 1905 2775 1868" fill="none" stroke="#2e1a10" stroke-width="12" stroke-linecap="round"/>
<g id="hbcc-zaumzeug" fill="none" stroke="#3b2314" stroke-width="22" stroke-linecap="round" stroke-linejoin="round">
<path d="M2478 1440C2510 1560 2530 1680 2560 1825M2560 1700C2640 1760 2710 1800 2772 1862M2816 1682C2780 1740 2735 1810 2700 1880"/>
<circle cx="2768" cy="1864" r="24" stroke="#c9ced6" stroke-width="13"/>
<path id="hbcc-zuegel" d="M2758 1886C2600 2080 2350 2050 2165 1875" stroke-width="18"/>
</g><g>
<path d="M1210 1945C1400 1995 1700 2010 1905 1985L1930 2300Q1570 2380 1190 2270Z" fill="url(#hbcc-hbc-band)"/>
<path d="M1203 2222Q1570 2330 1926 2250" fill="none" stroke="#fff" stroke-width="14" opacity=".7"/>
<path d="M1240 1900C1290 1960 1700 2000 1820 1960C1835 1900 1850 1870 1880 1850C1920 1850 1925 1885 1895 1905C1885 1950 1895 1990 1900 2060C1890 2180 1780 2230 1560 2230C1400 2230 1270 2180 1255 2080C1250 2020 1220 1950 1240 1900Z" fill="#6b4426"/>
<path d="M1275 2070C1290 2150 1410 2205 1560 2205C1760 2205 1870 2160 1878 2060" fill="none" stroke="#c08f5c" stroke-width="8" stroke-dasharray="18 13"/>
</g><path d="M1660 2220L1650 2520" stroke="#4a2c17" stroke-width="44"/><g data-p="rideLeg">
<path d="M1500 2000C1660 2060 1690 2180 1650 2320L1618 2560" fill="none" stroke="#2563eb" stroke-width="76" stroke-linecap="round" stroke-linejoin="round"/>
<path id="hbcc-stiefel" d="M1548 2440Q1615 2475 1690 2450L1684 2600C1720 2640 1800 2650 1832 2690C1845 2710 1842 2730 1835 2742H1655L1640 2720L1625 2765H1555C1560 2700 1558 2560 1548 2440Z" fill="#17191d"/>
<path d="M1575 2500Q1615 2580 1660 2505" fill="none" stroke="#7d838d" stroke-width="9" stroke-linecap="round"/>
<path d="M1562 2690H1515" stroke="#c9ced6" stroke-width="14"/><path d="M1500 2655V2725M1465 2690H1535M1475 2665L1525 2715M1525 2665L1475 2715" stroke="#c9ced6" stroke-width="10"/>
</g><g data-p="stirrup"><path id="hbcc-steigbuegel" d="M1655 2520C1640 2600 1650 2700 1662 2752H1775C1780 2660 1740 2570 1655 2520Z" fill="none" stroke="#c9ced6" stroke-width="18" stroke-linejoin="round"/></g></g>
<path data-p="lineA" class="rope-a" fill="none" stroke="#b98a4e" stroke-linecap="round"/><path data-p="lineB" class="rope-b" fill="none" stroke="#e9c88f"/>
<g data-p="cowboy"><g data-p="legs"><g fill="none" stroke-width="96" stroke-linecap="round"><path data-p="legL" stroke="#047857"/><path data-p="legR" stroke="#2563eb"/></g>
<g data-p="shoeL"><polygon points="742,2160 620,2160 330,2300 290,2400 742,2400" fill="#0ea472"/><polygon points="742,2160 620,2160 742,2400" fill="#047857"/><path d="M290 2400H742" stroke="#14283c" stroke-width="44" stroke-linecap="round"/></g><g data-p="shoeR"><polygon points="1258,2160 1380,2160 1670,2300 1710,2400 1258,2400" fill="#4a90f8"/><polygon points="1258,2160 1380,2160 1258,2400" fill="#2563eb"/><path d="M1258 2400H1710" stroke="#14283c" stroke-width="44" stroke-linecap="round"/></g></g>
<g fill="none" stroke-width="92" stroke-linecap="round"><path data-p="armL" stroke="#047857"/><path data-p="armR" stroke="#2563eb"/></g>
<g data-p="body"><g id="hbcc-logo" transform="translate(0 1737) rotate(-90)">
<polygon points="363,0 0,999 718,941" fill="#9dc1b4"/>
<polygon points="363,0 718,941 1737,999" fill="url(#hbcc-hbc-top)"/>
<polygon points="0,999 718,941 1737,999 718,1059" fill="url(#hbcc-hbc-band)"/>
<polygon points="0,999 718,1059 363,2000" fill="#c8cee3"/>
<polygon points="718,1059 1737,999 363,2000" fill="url(#hbcc-hbc-bottom)"/>
</g><g data-p="eyes"><ellipse cx="850" cy="690" rx="104" ry="122" fill="#fff"/><ellipse cx="1150" cy="690" rx="104" ry="122" fill="#fff"/><g data-p="pupils"><ellipse cx="872" cy="706" rx="56" ry="68" fill="#14283c"/><circle cx="892" cy="678" r="20" fill="#fff"/><ellipse cx="1128" cy="706" rx="56" ry="68" fill="#14283c"/><circle cx="1148" cy="678" r="20" fill="#fff"/></g></g><g data-p="brows"><path d="M760 560Q840 505 925 545M1075 545Q1160 505 1240 560" fill="none" stroke="#14283c" stroke-width="40" stroke-linecap="round"/></g><g data-p="mouth"><path id="hbcc-mund" d="M850 1020H1150Q1150 1290 1000 1290Q850 1290 850 1020Z" fill="#8f2436"/>
<path id="hbcc-zunge" d="M893 1228Q1000 1140 1107 1228Q1070 1290 1000 1290Q930 1290 893 1228Z" fill="#f27d72"/></g><g id="hbcc-schnauzbart">
<path d="M1000 925C930 865 800 885 725 980C660 1065 640 1190 600 1325C700 1320 790 1265 830 1175C890 1165 960 1140 1000 1090Z" fill="#14283c"/>
<path d="M1000 925C1070 865 1200 885 1275 980C1340 1065 1360 1190 1400 1325C1300 1320 1210 1265 1170 1175C1110 1165 1040 1140 1000 1090Z" fill="#223f5c"/>
<path d="M925 985Q800 990 735 1130M940 1050Q830 1050 765 1170M800 960Q715 1040 680 1200" fill="none" stroke="#2f4c69" stroke-width="13" stroke-linecap="round"/>
<path d="M1075 985Q1200 990 1265 1130M1060 1050Q1170 1050 1235 1170M1200 960Q1285 1040 1320 1200" fill="none" stroke="#446889" stroke-width="13" stroke-linecap="round"/>
</g><g id="hbcc-nase">
<polygon points="1000,760 895,925 1000,970" fill="#ffd08a"/>
<polygon points="1000,760 1105,925 1000,970" fill="#f5b05c"/>
</g><g data-p="hat"><g id="hbcc-cowboyhut">
<defs>
<linearGradient id="hbcc-hut-krone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0f11"/><stop offset=".3" stop-color="#2b2e33"/><stop offset=".5" stop-color="#1d1f23"/><stop offset=".72" stop-color="#33363c"/><stop offset="1" stop-color="#121316"/></linearGradient>
<linearGradient id="hbcc-hut-krempe" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c4047"/><stop offset=".25" stop-color="#202227"/><stop offset=".5" stop-color="#2c2f35"/><stop offset=".75" stop-color="#202227"/><stop offset="1" stop-color="#3c4047"/></linearGradient>
<linearGradient id="hbcc-hut-delle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08090a"/><stop offset="1" stop-color="#08090a" stop-opacity="0"/></linearGradient>
<linearGradient id="hbcc-hut-leder" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a33"/><stop offset="1" stop-color="#5e3a1e"/></linearGradient>
</defs>
<path id="hbcc-krempe-unterseite" d="M165 -20C60 -10 50 170 190 300C370 455 700 515 1000 515C1300 515 1630 455 1810 300C1950 170 1940 -10 1835 -20C1700 200 1400 300 1000 300C600 300 300 200 165 -20Z" fill="#0f1012"/>
<path id="hbcc-krempe-oberseite" d="M165 -20C270 -30 330 90 420 170C500 235 580 260 660 265H1340C1420 260 1500 235 1580 170C1670 90 1730 -30 1835 -20C1800 150 1690 270 1540 340C1390 405 1200 440 1000 440C800 440 610 405 460 340C310 270 200 150 165 -20Z" fill="url(#hbcc-hut-krempe)"/>
<path d="M222 45C270 170 370 260 490 313C630 372 810 403 1000 403C1190 403 1370 372 1510 313C1630 260 1730 170 1778 45" fill="none" stroke="#5a5f68" stroke-width="7" stroke-dasharray="24 16" stroke-linecap="round"/>
<path id="hbcc-krone" d="M612 300C640 150 640 0 668 -130C690 -235 780 -285 870 -262C935 -245 960 -205 1000 -200C1040 -205 1065 -245 1130 -262C1220 -285 1310 -235 1332 -130C1360 0 1360 150 1388 300Q1000 400 612 300Z" fill="url(#hbcc-hut-krone)"/>
<path d="M735 -120C770 -205 850 -190 880 -110C905 -30 880 80 835 120C780 90 725 -20 735 -120Z" fill="url(#hbcc-hut-delle)" opacity=".75"/>
<path d="M1265 -120C1230 -205 1150 -190 1120 -110C1095 -30 1120 80 1165 120C1220 90 1275 -20 1265 -120Z" fill="url(#hbcc-hut-delle)" opacity=".75"/>
<path d="M1000 -198C985 -140 985 -80 1000 -20C1015 -80 1015 -140 1000 -198Z" fill="#08090a"/>
<path d="M622 215Q1000 305 1378 215L1390 303Q1000 400 610 303Z" fill="url(#hbcc-hut-leder)"/>
<path d="M630 230Q1000 319 1370 230M622 290Q1000 385 1378 290" fill="none" stroke="#c08f5c" stroke-width="5" stroke-dasharray="16 12"/>
<g id="hbcc-schnalle"><rect x="1168" y="232" width="104" height="112" rx="16" transform="rotate(-6 1220 288)" fill="none" stroke="#c9ced6" stroke-width="16"/><path d="M1168 294L1236 287" stroke="#c9ced6" stroke-width="12" stroke-linecap="round"/></g>
<path id="hbcc-schriftzug" fill="#eef1f6" transform="translate(1000 154) scale(1.6) translate(-1000 -159.5)" d="M795.9 190H806.9V163.4H835.3V190H846.2V128.9H835.3V154.2H806.9V128.9H795.9ZM861.5 190H886.2C900.2 190 907 182.9 907 173.3C907 164.1 900.5 158.7 894 158.4V157.8C899.9 156.4 904.6 152.2 904.6 144.8C904.6 135.7 898.1 128.9 884.9 128.9H861.5ZM872.5 180.9V162.8H884.8C891.6 162.8 895.9 167.1 895.9 172.5C895.9 177.4 892.5 180.9 884.5 180.9ZM872.5 154.9V138H883.8C890.3 138 893.7 141.4 893.7 146.2C893.7 151.6 889.3 154.9 883.5 154.9ZM946 190.8C960.4 190.8 970.1 181.3 971.7 169.7H960.7C959.3 176.9 953.4 181 946.1 181C936.1 181 929 173.5 929 159.5C929 145.6 936.1 137.9 946.1 137.9C953.4 137.9 959.3 142 960.7 149.2H971.7C969.8 135.9 959.4 128.1 946 128.1C930 128.1 918 139.7 918 159.5C918 179.2 929.9 190.8 946 190.8ZM1009 190H1019.9V165.6H1045.3V156.4H1019.9V138.1H1048.1V128.9H1009ZM1060.9 190H1071.5V144.1H1060.9ZM1066.2 137.7C1069.6 137.7 1072.4 135 1072.4 131.8C1072.4 128.6 1069.6 126 1066.2 126C1062.8 126 1060 128.6 1060 131.8C1060 135 1062.8 137.7 1066.2 137.7ZM1106.1 190.9C1116.3 190.9 1123.4 186.1 1125.7 178.6L1115.9 176.6C1114.4 180.5 1110.9 182.6 1106.2 182.6C1099.4 182.6 1094.7 178.2 1094.5 170.1H1126.4V166.7C1126.4 150.6 1116.6 143.6 1105.4 143.6C1092.3 143.6 1083.8 153.2 1083.8 167.4C1083.8 181.7 1092.3 190.9 1106.1 190.9ZM1094.5 162.8C1095 156.7 1098.9 151.9 1105.4 151.9C1111.8 151.9 1115.4 156.2 1116 162.8ZM1149.2 128.9H1138.5V190H1149.2ZM1180.4 190.8C1188.3 190.8 1191.8 186.1 1193.5 182.7H1194.2V190H1204.6V128.9H1194V151.7H1193.5C1191.9 148.5 1188.5 143.6 1180.3 143.6C1169.8 143.6 1161.5 151.9 1161.5 167.2C1161.5 182.2 1169.5 190.8 1180.4 190.8ZM1183.3 182C1176.2 182 1172.4 175.7 1172.4 167.1C1172.4 158.6 1176.1 152.3 1183.3 152.3C1190.3 152.3 1194.2 158.2 1194.2 167.1C1194.2 176.1 1190.2 182 1183.3 182Z"/>
</g></g></g>
<g data-p="fistL"><rect x="845" y="1205" width="138" height="132" rx="44" fill="#0ea472"/><path d="M858 1240H908M856 1271H912M858 1302H908" stroke="#047857" stroke-width="9" stroke-linecap="round"/><path d="M960 1225L900 1195" stroke="#0ea472" stroke-width="46" stroke-linecap="round"/></g><g data-p="palm"><g id="hbcc-hand-winkend" stroke="#0ea472" stroke-linecap="round" fill="none">
<path d="M-325 520L-415 375M-283 490L-318 310M-230 490L-208 310M-185 520L-108 380" stroke-width="82"/>
<path d="M-190 600L-50 530" stroke-width="84"/>
<circle cx="-255" cy="565" r="118" fill="#0ea472" stroke="none"/>
</g></g><g data-p="fistR"><rect x="2095" y="1800" width="138" height="132" rx="44" fill="#4a90f8"/><path d="M2170 1835H2220M2166 1866H2222M2170 1897H2220" stroke="#2563eb" stroke-width="9" stroke-linecap="round"/><path d="M2118 1812L2180 1790" stroke="#4a90f8" stroke-width="46" stroke-linecap="round"/></g><g data-p="thumb"><g id="hbcc-hand-daumen-hoch">
<path d="M2185 680L2205 530" stroke="#4a90f8" stroke-width="100" stroke-linecap="round"/>
<rect x="2130" y="620" width="260" height="250" rx="80" fill="#4a90f8"/>
<path d="M2270 690H2362M2262 750H2368M2270 810H2362" stroke="#2563eb" stroke-width="16" stroke-linecap="round"/>
</g></g></g>
<path data-p="frontA" class="rope-a" fill="none" stroke="#b98a4e" stroke-linecap="round"/><path data-p="frontB" class="rope-b" fill="none" stroke="#e9c88f"/><ellipse data-p="knot" fill="none" stroke="#8f6530"/><g data-p="puffs"></g></g>`;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const smooth = p => p * p * (3 - 2 * p);
  const out = p => 1 - (1 - p) ** 3;
  const mix = (A, B, p) => [lerp(A[0], B[0], p), lerp(A[1], B[1], p)];
  const TAU = Math.PI * 2;

  // Story, in seconds
  const T = { stop: 2.9, jump: 3.45, land: 4.45, grab: 4.85, throwAt: 6.0, caught: 6.7, pull: 7.05, done: 9.15, pose: 9.35, end: 14 };
  const TUGS = [[T.pull, T.pull + .6, .38], [T.pull + .72, T.pull + 1.32, .33], [T.pull + 1.44, T.done, .29]];

  // Follow a list of [time, value] keys
  const keys = (t, list) => {
    if (t <= list[0][0]) return list[0][1];
    for (let i = 1; i < list.length; i++) if (t < list[i][0]) {
      const p = smooth(seg(t, list[i - 1][0], list[i][0])), a = list[i - 1][1], b = list[i][1];
      return Array.isArray(a) ? mix(a, b, p) : lerp(a, b, p);
    }
    return list[list.length - 1][1];
  };
  // Bent limb from a to b: two bones of length len, bend to one side
  const limb = (a, b, len, side) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const h = Math.sqrt(Math.max(0, len * len - d * d / 4)) * side;
    const cx = (a[0] + b[0]) / 2 - dy / d * h * 1.6, cy = (a[1] + b[1]) / 2 + dx / d * h * 1.6;
    return `M${a[0]} ${a[1]}Q${cx} ${cy} ${b[0]} ${b[1]}`;
  };

  function cowboyIntro(host, onDone) {
    const root = document.createElement('div');
    root.className = 'hbcc-intro';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Merry Christmas and a Happy New Year from your HBC Engineering team and the HBC Field app');
    root.innerHTML = `<div class="hbcc-stars" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => {
      const r = i % 7 ? 1 + i * .31 % 1 : 2.2;
      return `<span style="left:${i * .754877 % 1 * 100}%;top:${i * .56984 % 1 * 66}%;width:${r * 2}px;height:${r * 2}px;animation-delay:${i * .53 % 4}s"></span>`;
    }).join('')}</div><div class="hbcc-intro-moon"></div><svg class="hbcc-intro-stage" aria-hidden="true">${ART}</svg>
    <div class="hbcc-intro-snow" aria-hidden="true">${Array.from({ length: 36 }, (_, i) =>
      `<i style="left:${i * .618034 * 100 % 100}%;animation-duration:${7 + i * 1.7 % 6}s;animation-delay:${-(i * .83 % 8)}s;width:${3 + i % 4}px;height:${3 + i % 4}px"></i>`).join('')}</div>
    <button type="button" class="hbcc-intro-skip">Skip intro</button>`;
    host.append(root);
    const $ = n => root.querySelector(`[data-p="${n}"]`);
    const P = {};
    root.querySelectorAll('[data-p]').forEach(e => P[e.dataset.p] = e);
    const set = (e, a, v) => e.setAttribute(a, v);
    const show = (e, on) => { e.style.display = on ? '' : 'none'; };
    const puffs = Array.from({ length: 46 }, () => {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      set(c, 'fill', '#fff'); P.puffs.append(c); return c;
    });

    let L; // layout in pixels
    function layout() {
      const W = root.clientWidth, H = root.clientHeight, wide = W > H * 1.15;
      const k = Math.min(H * (wide ? .00026 : .0002), W * .00031), gy = H * (wide ? .9 : .87);
      const gap = (wide ? 880 : 690) * k;
      const cx = wide ? Math.max(W * .5, gap + 2480 * k) : W * .73;
      const hx = cx - gap - 2900 * k;
      set(P.l1, 'font-size', 100); set(P.l2, 'font-size', 56);
      const w1 = P.l1.getComputedTextLength() || 560;
      const left = wide ? cx - 90 * k : W * .07, maxW = W * (wide ? .95 : .93) - left;
      const hatTop = gy - 1500 * k;
      const fs = Math.min(maxW / w1 * 100, (wide ? hatTop - H * .07 : H * .335) / 2.6);
      const tw = w1 * fs / 100, tx = left + (maxW - tw) / 2;
      const ty = wide ? H * .07 + (hatTop - H * .07 - fs * 2.6) * .55 + fs * .85 : H * .14 + fs * .85;
      set(P.l1, 'font-size', fs); set(P.l2, 'font-size', fs * .6);
      set(P.l1, 'x', tw / 2); set(P.l2, 'x', tw / 2); set(P.l2, 'y', fs * .84);
      const small = Math.max(14, fs * .23);
      for (const [n, line] of [['l3', 0], ['l4', 1]]) { set(P[n], 'font-size', small); set(P[n], 'x', tw / 2); set(P[n], 'y', fs * 1.12 + small * (1 + line * 1.75)); }
      // HBC Field logo beside its name
      const logoH = small * 2.1, logoW = logoH * .8685, nameW = P.l4.getComputedTextLength(), gapL = small * .5;
      const lx = (tw - logoW - gapL - nameW) / 2;
      set(P.l4, 'x', lx + nameW / 2);
      set(P.appLogo, 'transform', `translate(${lx + nameW + gapL} ${fs * 1.12 + small * 2.4 - logoH / 2}) scale(${logoH / 2000})`);
      // snow ground, drawn wide enough to scroll past
      const hill = (y, amp, step, x0) => {
        let d = `M${x0} ${H + 20}V${y}`;
        for (let x = x0, i = 0; x < W * 2.2 + 6500 * k; x += step, i++) d += `q${step / 2} ${i % 2 ? amp : -amp} ${step} 0`;
        return d + `V${H + 20}Z`;
      };
      set(P.hillBack, 'd', hill(gy - H * .045, H * .05, W * .3 + 90, -W * .2));
      set(P.hillFront, 'd', hill(gy - 26 * k, H * .012, W * .22 + 70, -W * .2));
      let firs = '';
      for (let i = 0; i < 22; i++) {
        const h = H * (.12 + (i * .37 % 1) * .1), x = i * (W * .12 + 90) - 20;
        firs += `<use href="#hbcc-fir" transform="translate(${x} ${gy - H * .03}) scale(${h / 100})"/>`;
      }
      P.firs.innerHTML = firs;
      for (const e of root.querySelectorAll('.rope-a')) set(e, 'stroke-width', Math.max(3.4, 27 * k));
      for (const e of root.querySelectorAll('.rope-b')) { set(e, 'stroke-width', Math.max(1.7, 14 * k)); set(e, 'stroke-dasharray', `${Math.max(3, 20 * k)} ${Math.max(2, 13 * k)}`); }
      L = { W, H, k, gy, cx, hx, fs, tw, tx, ty };
    }

    const rope = (name, d, o = 1) => { for (const s of ['A', 'B']) { set(P[name + s], 'd', d); P[name + s].style.opacity = o; } };

    function render(t) {
      const { W, k, gy, cx, hx, fs, tx, ty } = L, u = .55 * k;

      // ---- ride: the camera follows, then everything slows to a stop
      const rp = seg(t, 0, T.stop), left = (1 - rp) ** 1.7;
      const cam = 6500 * k * left, ride = (hx + 3300 * k) * left;
      const speed = clamp((1 - rp) * 3), stride = -(cam + ride) / k / 1900 * TAU;
      const X = hx - ride;
      // scenery passes to the left while he rides right
      const pass = 6500 * k * (1 - left);
      set(P.hillBack, 'transform', `translate(${-pass * .4} 0)`);
      set(P.firs, 'transform', `translate(${-pass * .4} 0)`);
      set(P.hillFront, 'transform', `translate(${-pass} 0)`);

      // ---- horse
      const rear = keys(t, [[T.stop - .35, 0], [T.stop + .02, 1], [T.stop + .4, 0]]);
      const kick = keys(t, [[T.jump, 0], [T.jump + .12, 1], [T.jump + .5, 0]]);
      const breathe = Math.sin(t * 2.2) * (1 - speed);
      const hop = -Math.abs(Math.sin(stride / 2)) * 90 * speed + kick * 26;
      const tilt = Math.sin(stride + .6) * 3.2 * speed - rear * 13;
      const horseT = `translate(${X} ${gy}) scale(${k}) translate(0 ${-3130 + hop}) rotate(${tilt} 1010 3090)`;
      set(P.horse, 'transform', horseT);
      const leg = (n, off, hind, extra = 0) => {
        const a = stride + off, bend = Math.max(0, Math.cos(a));
        const up = Math.sin(a) * -34 * speed + extra * (hind ? 13 : -46);
        const low = (hind ? -bend * 34 + Math.max(0, -Math.sin(a)) * 24 : bend * 78) * speed + extra * (hind ? 0 : 88);
        set(P[n], 'transform', `rotate(${up} ${hind ? '1070 2260' : '2250 2330'})`);
        set(P[n + 'L'], 'transform', `rotate(${low} ${hind ? '945 2770' : '2223 2710'})`);
      };
      const paw = t > T.land + 1 ? Math.max(0, Math.sin((t - T.land - 1) * 1.7)) ** 3 * .55 : 0;
      leg('hindFar', .75, true, rear); leg('hindNear', 0, true, rear);
      leg('foreFar', 3.5, false, Math.max(rear, paw)); leg('foreNear', 2.8, false, rear * .75);
      set(P.tail, 'transform', `rotate(${speed * (22 + Math.sin(stride) * 9) + breathe * 3 + rear * 12} 890 2010)`);
      set(P.mane, 'transform', `rotate(${speed * (3 + Math.sin(stride + 1) * 3)} 2480 1450)`);
      show(P.rideLeg, t < T.jump);
      set(P.stirrup, 'transform', `rotate(${t > T.jump ? Math.sin((t - T.jump) * 7) * 16 * Math.exp(-(t - T.jump) * 1.3) : 0} 1655 2230)`);

      // ---- cowboy
      const riding = t < T.jump, jp = seg(t, T.jump, T.land), air = t >= T.jump && t < T.land;
      const squash = keys(t, [[T.land - .02, 0], [T.land + .1, 1], [T.land + .38, 0]]);
      let tug = 0, pulled = 0;
      for (const [a, b, share] of TUGS) { const p = seg(t, a, b); pulled += share * smooth(p); tug += Math.sin(p * Math.PI); }
      tug = clamp(tug);
      const wind = keys(t, [[T.throwAt - .4, 0], [T.throwAt - .08, 1], [T.throwAt + .14, 0]]);
      const thrown = keys(t, [[T.throwAt - .05, 0], [T.throwAt + .16, 1], [T.caught, .5], [T.pull, .4], [T.done, 0]]);
      const pose = smooth(seg(t, T.pose, T.pose + .45));
      const cheer = pose * Math.abs(Math.sin((t - T.pose) * 4.6)) * Math.exp(-(t - T.pose) * .9);

      const lean = riding ? Math.sin(stride) * 3 * speed + rear * 9 : air ? 0 : -wind * 9 + thrown * 9 - tug * 15 + pose * Math.sin(t * 2.4) * 1.6;
      const crouch = air ? 0 : squash * 260 + tug * 120 + wind * 60 + Math.sin(t * 2.6) * 6 * !riding;
      const shift = riding ? 0 : -tug * 130 + thrown * 60 - wind * 50;
      const rad = lean * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad);
      const body = (x, y) => [1000 + shift + (x - 1000) * cos - (y - 1737) * sin, 1737 + crouch + (x - 1000) * sin + (y - 1737) * cos];

      const from = [hx + 1550 * k, gy - 1465 * k], to = [cx, gy - 1424 * u];
      let place, C = to, spin = 0;
      if (riding) place = `${horseT} translate(1000 ${1115 - Math.abs(Math.sin(stride / 2 + .5)) * 34 * speed}) scale(.55)`;
      else {
        C = [lerp(from[0], to[0], jp), lerp(from[1], to[1], jp) - Math.sin(jp * Math.PI) * 820 * k - (jp === 1 ? cheer * 210 * u : 0)];
        spin = 360 * smooth(seg(jp, .1, .92));
        place = `translate(${C}) rotate(${spin}) scale(${u}) translate(-1000 -1000)`;
      }
      set(P.cowboy, 'transform', place);
      set(P.body, 'transform', `translate(${shift} ${crouch}) rotate(${lean} 1000 1737)`);
      set(P.hat, 'transform', `translate(0 ${air ? -Math.sin(jp * Math.PI) * 50 : -keys(t, [[T.land, 0], [T.land + .16, 110], [T.land + .42, 0]])})`);

      // legs
      show(P.legs, !riding);
      if (!riding) {
        const tuck = air ? Math.sin(jp * Math.PI) ** .6 : 0, step = thrown * 130;
        const f1 = [lerp(694 - tug * 60, 760, tuck), lerp(2230, 1960, tuck)], f2 = [lerp(1306 + step + tug * 110, 1240, tuck), lerp(2230, 1960, tuck)];
        set(P.legL, 'd', limb(body(700, 1540), [f1[0], f1[1]], 352, 1));
        set(P.legR, 'd', limb(body(1300, 1540), [f2[0], f2[1]], 352, -1));
        set(P.shoeL, 'transform', `translate(${f1[0] - 694} ${f1[1] - 2230})`);
        set(P.shoeR, 'transform', `translate(${f2[0] - 1306} ${f2[1] - 2230})`);
      }

      // hands: green swings the rope on the horse, blue throws and pulls
      const circ = [Math.cos(t * 11) * 34, Math.sin(t * 11) * 26];
      const gh = keys(t, [[T.jump - .08, [-155, 282]], [T.jump + .2, [-120, 700]], [T.land, [-330, 760]], [T.grab, [-260, 1120]], [T.throwAt - .1, [-300, 900]],
        [T.throwAt + .2, [-330, 1150]], [T.pull, [-230, 1050]], [T.done, [-250, 1050]], [T.pose + .4, [-250, 640]]]);
      if (riding) { gh[0] += circ[0]; gh[1] += circ[1]; }
      let bh = keys(t, [[T.jump - .08, [2109, 1364]], [T.jump + .25, [2080, 760]], [T.land, [2300, 760]], [T.grab, [2140, 300]], [T.throwAt - .42, [2140, 300]],
        [T.throwAt - .1, [1990, 210]], [T.throwAt + .14, [2560, 640]], [T.caught, [2480, 800]], [T.pull, [2450, 860]], [T.done, [2300, 860]], [T.pose + .4, [2255, 760]]]);
      const swing = seg(t, T.grab, T.grab + .2) * (1 - seg(t, T.throwAt - .4, T.throwAt - .25));
      bh = [bh[0] + circ[0] * swing - tug * 420, bh[1] + circ[1] * swing + tug * 190];
      const gs = body(330, 1110), bs = body(1670, 1110);
      set(P.armL, 'd', limb(gs, gh, riding ? 560 : 480, 1));
      set(P.armR, 'd', limb(bs, bh, riding ? 330 : 480, riding ? 1 : -1));
      const thumb = t > T.pose + .12, wave = thumb;
      show(P.fistL, !wave); show(P.palm, wave); show(P.fistR, !thumb); show(P.thumb, thumb);
      set(P.fistL, 'transform', `translate(${gh}) scale(1.82) translate(-914 -1271)`);
      set(P.palm, 'transform', `translate(${gh[0] + 5} ${gh[1]}) rotate(${Math.sin((t - T.pose) * 9) * 15}) translate(250 -640)`);
      const br = riding ? 20 : keys(t, [[T.jump, 20], [T.grab, -70], [T.throwAt, -60], [T.throwAt + .15, 0]]);
      set(P.fistR, 'transform', `translate(${bh}) rotate(${br}) scale(1.82) translate(-2164 -1866)`);
      set(P.thumb, 'transform', `translate(${bh[0] - 2255} ${bh[1] - 760}) rotate(${Math.sin((t - T.pose) * 5) * 5} 2250 850)`);

      // face
      const look = keys(t, [[T.stop, [10, 0]], [T.jump, [14, 20]], [T.land, [0, 0]], [T.grab, [8, -34]], [T.throwAt - .1, [14, -34]], [T.throwAt + .2, [38, -14]], [T.pull, [38, -18]], [T.done, [18, -36]], [T.pose + .4, [0, 0]]]);
      set(P.pupils, 'transform', `translate(${look})`);
      const blink = [1.4, 5.1, 9.7, 11.6].some(b => t > b && t < b + .12);
      set(P.eyes, 'transform', blink ? 'translate(0 640) scale(1 .08)' : '');
      set(P.brows, 'transform', `translate(0 ${-thrown * 22 + tug * 26})`);
      set(P.mouth, 'transform', `translate(0 45) translate(0 1020) scale(1 ${.72 + .28 * Math.max(speed, thrown, pose, air) - tug * .3}) translate(0 -1020)`);

      // ---- greeting
      const start = W + 60 - tx, glide = start * (1 - pulled);
      const since = t - T.done, sway = since > 0 ? Math.sin(since * 7) * 3 * Math.exp(-since * 2.2) : -tug * 3;
      const gx = tx + glide + (since > 0 ? -Math.sin(since * 7) * fs * .09 * Math.exp(-since * 2.4) : 0);
      const gyy = ty + Math.sin(t * 5) * fs * .02 * (1 - seg(t, T.done, T.done + .8)) + glide * .1;
      show(P.text, t > T.pull - .1);
      set(P.text, 'transform', `translate(${gx} ${gyy}) rotate(${sway})`);
      const from2 = smooth(seg(t, T.done + .25, T.done + .95));
      P.sender.style.opacity = from2; set(P.sender, 'transform', `translate(0 ${(1 - from2) * fs * .15})`);
      const noose = [gx + fs * .5, gyy - fs * .28];

      // ---- lasso: loop centre, radii, tilt and the hand that holds it
      const scr = (h) => { // cowboy space -> pixels
        const m = P.cowboy.getCTM(), s = P.stage.getCTM().inverse().multiply(m);
        return [s.a * h[0] + s.c * h[1] + s.e, s.b * h[0] + s.d * h[1] + s.f];
      };
      const above = (c, dir, high) => [c[0] + 70 * k * dir + Math.cos(t * 8) * 34 * k, c[1] - high * k + Math.sin(t * 8) * 16 * k];
      const rideC = [X + 1550 * k, gy - 1465 * k + hop * k * .6 - rear * 300 * k];
      let c, rx = 720 * k, ry = 205 * k, rot = Math.sin(t * 8) * 4, a = 2.5, hold;
      if (t < T.jump) { c = above(rideC, -1, 1005); hold = scr(gh); }
      else if (t < T.throwAt) {
        const p = smooth(seg(t, T.jump, T.grab));
        c = mix(above(from, -1, 1005), above(to, 1, 1010), p); c[1] -= Math.sin(p * Math.PI) * 330 * k;
        c[0] -= wind * 260 * k; rot -= wind * 10;
        a = lerp(2.5, .64, p);
        hold = t > T.grab - .12 ? scr(bh) : null;
      } else {
        const p = seg(t, T.throwAt, T.caught), q = 1 - (1 - p) ** 1.6, s0 = above(to, 1, 1010);
        c = mix(s0, noose, q); c[1] -= Math.sin(q * Math.PI) * 60 * k;
        rx = lerp(720 * k, fs * .5, q); ry = lerp(205 * k, fs * .15, q); rot = lerp(rot, -12 + sway, q);
        a = lerp(.64, 2.6, smooth(p)); hold = scr(bh);
      }
      const r = rot * Math.PI / 180, on = an => { const x = Math.cos(an) * rx, y = Math.sin(an) * ry; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
      const knot = on(a), l = on(Math.PI), rr = on(0), fade = 1 - seg(t, T.done - .2, T.done + .15);
      rope('back', `M${l}A${rx} ${ry} ${rot} 0 1 ${rr}`, fade);
      rope('front', `M${rr}A${rx} ${ry} ${rot} 0 1 ${l}`, fade);
      for (const n of ['backB', 'frontB']) set(P[n], 'stroke-dashoffset', -t * 900 * k * (t < T.caught ? 1 : 0));
      let line;
      if (!hold) { const w = Math.sin(t * 9) * 90 * k; line = `M${knot}q${w} ${230 * k} ${-w} ${480 * k}`; }
      else {
        const mid = mix(knot, hold, .5), len = Math.hypot(knot[0] - hold[0], knot[1] - hold[1]);
        const slack = t < T.throwAt ? 0 : t < T.caught ? Math.sin(seg(t, T.throwAt, T.caught) * Math.PI) * .16 : t < T.pull ? Math.sin((t - T.caught) * 60) * .02 * (1 - seg(t, T.caught, T.pull)) : (1 - tug) * .05;
        line = `M${knot}Q${mid[0] + (t < T.throwAt ? (a > 1.5 ? -90 : 90) * k : 0)} ${mid[1] + slack * len} ${hold}`;
        const tail = (t < T.throwAt ? 420 : lerp(420, 900, pulled)) * k, w = Math.sin(t * 6) * 60 * k, dir = t < T.jump ? -1 : 1;
        line += `c${dir * 40 * k} ${tail * .3} ${dir * 190 * k + w} ${tail * .45} ${dir * 120 * k - w * .4} ${tail}`;
      }
      rope('line', line, fade);
      set(P.knot, 'cx', knot[0]); set(P.knot, 'cy', knot[1]); set(P.knot, 'rx', 36 * k); set(P.knot, 'ry', 25 * k);
      set(P.knot, 'stroke-width', 18 * k); P.knot.style.opacity = fade;

      // sparkles when the greeting arrives
      set(P.sparks, 'transform', `translate(${tx + L.tw / 2} ${ty - fs * .1})`);
      const sp = seg(t, T.done - .1, T.done + 1.1);
      P.sparks.style.opacity = sp > 0 && sp < 1 ? 1 - sp : 0;
      [...P.sparks.children].forEach((e, i) => {
        const an = i / 18 * TAU, d = out(sp);
        set(e, 'transform', `translate(${Math.cos(an) * L.tw * (.3 + d * (.28 + i % 3 * .06))} ${Math.sin(an) * fs * (.6 + d * (.9 + i % 2 * .3))}) scale(${(1 - sp * .6) * fs / 90}) rotate(${sp * 120})`);
      });

      // snow kicked up by hooves, the stop and the landing
      puffs.forEach((e, i) => {
        let born, x, dx, dy, size, life = .7;
        const rnd = i * .618034 % 1;
        if (i < 22) {
          born = i * T.stop / 22; const b = (1 - born / T.stop) ** 1.7;
          x = hx - (hx + 3300 * k) * b + (i % 2 ? 1000 : 2150) * k - 6500 * k * (b - left); dx = -320 * rnd; dy = 220 + 190 * rnd; size = 60 + 60 * rnd;
        } else if (i < 34) { born = T.stop - .3 + rnd * .3; x = hx + (900 + rnd * 700) * k; dx = 700 * (i * .37 % 1) + 100; dy = 60 + 330 * (i * .73 % 1); size = 70 + 60 * rnd; }
        else { born = T.land - .03; const s = i % 2 ? 1 : -1; x = cx + s * 200 * k; dx = s * (250 + 480 * rnd); dy = 120 + 260 * (i * .37 % 1); size = 60 + 50 * rnd; }
        const p = (t - born) / life;
        if (p <= 0 || p >= 1) { e.style.opacity = 0; return; }
        set(e, 'cx', x + dx * k * out(p)); set(e, 'cy', gy + 10 * k - dy * k * Math.sin(p * Math.PI * .8)); set(e, 'r', size * k * (.5 + p));
        e.style.opacity = (1 - p) * .85;
      });
      set(P.shadowH, 'transform', `translate(${X + 1650 * k} ${gy + 8 * k}) scale(${k * (1 - rear * .15)} ${k})`);
      show(P.shadowC, !riding);
      const sh = 1 - clamp((to[1] - C[1]) / (1500 * k)) * .6;
      set(P.shadowC, 'transform', `translate(${C[0]} ${gy + 14 * k}) scale(${k * sh * .52} ${k * sh * .8})`);
    }

    // ---- run
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0, last = 0, t = 0, over = false, timer = 0, seeking = false;
    const finish = () => {
      if (over) return; over = true; root.classList.add('is-out');
      timer = setTimeout(() => { remove(); onDone && onDone(); }, 800);
    };
    const tick = now => {
      if (seeking) return;
      const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
      if (root.clientWidth && !document.hidden) { t += dt; render(t); if (t > T.end) finish(); }
      raf = requestAnimationFrame(tick);
    };
    const onKey = e => { if (e.key === 'Escape') finish(); };
    const onSize = () => { layout(); render(still ? 12 : t); };
    const remove = () => {
      cancelAnimationFrame(raf); clearTimeout(timer); root.remove();
      removeEventListener('keydown', onKey); removeEventListener('resize', onSize);
      document.documentElement.style.overflow = '';
    };
    document.documentElement.style.overflow = 'hidden';
    addEventListener('keydown', onKey); addEventListener('resize', onSize);
    root.addEventListener('click', finish);
    layout(); render(still ? 12 : 0);
    document.fonts.load('40px "HBC Great Vibes"').then(() => { if (!over) onSize(); }, () => {});
    if (still) timer = setTimeout(finish, 4000); else raf = requestAnimationFrame(tick);
    cowboyIntro.seek = s => { seeking = true; render(s); }; // for checking single frames
    return remove;
  }

// ---------- Styles and font ----------
const CSS = "@font-face{font-family:\"HBC Great Vibes\";src:url(\"data:font/woff2;base64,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\") format(\"woff2\");font-display:swap}\n.hbcc-intro{position:fixed;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:10050;overflow:hidden;cursor:pointer;background:radial-gradient(ellipse at 50% 120%,#d0652e,#8a3a2c 22%,#3a2440 48%,#15223b 78%,#0c1426);transition:opacity .8s ease}\n.hbcc-intro.is-out{opacity:0;pointer-events:none}\n.hbcc-intro-stage{position:absolute;inset:0;width:100%;height:100%;max-width:none;overflow:visible;z-index:3}\n.hbcc-stars{position:absolute;inset:0;pointer-events:none;overflow:hidden}\n.hbcc-stars span{position:absolute;border-radius:50%;background:#fff8e6;box-shadow:0 0 6px 1px #ffecbeb3;animation:hbcc-twinkle 4s ease-in-out infinite;opacity:.2}\n@keyframes hbcc-twinkle{0%,to{opacity:.15}50%{opacity:1}}\n.hbcc-intro-moon{position:absolute;left:9%;top:9%;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fffaf0,#f1e3c4 60%,#d8c49b);box-shadow:0 0 60px 18px #fff0c840}\n.hbcc-intro-snow{position:absolute;inset:0;pointer-events:none;z-index:4}\n.hbcc-intro-snow i{position:absolute;top:-10px;border-radius:50%;background:#fff;opacity:.85;animation:hbcc-fall linear infinite}\n@keyframes hbcc-fall{to{transform:translate(40px,110vh)}}\n.hbcc-intro-skip{position:absolute;right:20px;bottom:20px;z-index:5;background:#15223bcc;color:#f4f1ea;border:1px solid rgba(244,241,234,.4);border-radius:999px;padding:14px 20px;font:600 14px/1 var(--font-inter),system-ui,sans-serif;cursor:pointer}\n.hbcc-intro-skip:hover{background:#b3261e}\n.hbcc-intro-skip:focus-visible{outline:2px solid #f3d36b;outline-offset:3px}\n@media(max-width:900px){.hbcc-intro-moon{width:56px;height:56px;left:8%;top:4%}}\n@media(prefers-reduced-motion:reduce){.hbcc-intro-snow{display:none}.hbcc-stars span{animation:none;opacity:.7}}\n@media print{.hbcc-intro{display:none}}\n.hbcc-countdown{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;box-sizing:border-box;width:max-content;max-width:calc(100% - 180px);padding:8px 8px 10px 20px;background:#15223b;color:#f4f1ea;font-size:14px;font-weight:500;line-height:1.4;text-align:center;border:1px solid rgba(244,241,234,.2);border-radius:28px;box-shadow:0 10px 30px #15223b59,inset 0 -3px #b3261e}\n.hbcc-countdown p{margin:0;color:inherit;font:inherit}\n.hbcc-countdown b{color:#f2c14e;font-weight:700}\n.hbcc-countdown button{flex:none;width:40px;height:40px;background:none;border:0;color:inherit;font-size:20px;line-height:1;cursor:pointer;opacity:.75}\n.hbcc-countdown button:hover{opacity:1}\n.hbcc-countdown button:focus-visible{outline:2px solid #f3d36b;border-radius:50%}\n@media(max-width:640px){.hbcc-countdown{bottom:74px;max-width:calc(100% - 24px);font-size:13px;padding-left:14px;border-radius:16px}}\n@media print{.hbcc-countdown{display:none}}\n";
