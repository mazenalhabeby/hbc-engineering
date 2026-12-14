/**
 * First-visit intro state.
 *
 * The intro runs once per browser session: on every newly opened tab/window, but not on
 * reload or when coming back from a subpage. The flag lives in sessionStorage under
 * INTRO_KEY. Add "?intro" to the URL to force the intro (for testing).
 *
 * From 1 Dec to 6 Jan the Christmas intro (components/XmasIntro.tsx) replaces the regular
 * one (Intro.tsx). Both share INTRO_KEY, so a session sees at most one intro.
 * Add "?xmas=1" to the URL to get the Christmas season outside December.
 */
export const INTRO_KEY = "hbc-intro-seen";
export const INTRO_CLASS = "hbc-show-intro";
export const XMAS_INTRO_CLASS = "hbc-xmas-intro";
/** Set once the Christmas intro overlay is on screen; lifts the boot cover (christmas.css). */
export const XMAS_READY_CLASS = "hbc-xmas-ready";
export const INTRO_END_EVENT = "hbc:intro-end";
/**
 * The boot script also stores its choice on window ("xmas" or "regular"). The class on <html> is
 * lost if React has to rebuild the page after a hydration error (error #418, e.g. when a browser
 * or an extension changes the HTML before React starts); restoreIntroClass() puts it back.
 */
const CHOICE_KEY = "__hbcIntro";
type IntroWindow = Window & { [CHOICE_KEY]?: "xmas" | "regular" };

/** Christmas season, MM-DD. Same window as isXmasSeason() in components/XmasIntro.tsx. */
export const XMAS_START = "12-01";
export const XMAS_END = "01-06";

/**
 * Runs inline in the HTML before the page paints, so the intro is visible from the first
 * frame (and never flashes for returning visitors). It also picks which intro runs; the
 * season test repeats isXmasSeason() because this script must work before any bundle loads.
 */
export const INTRO_BOOT_SCRIPT =
  // Reduced motion: no regular intro (it is all motion). The Christmas intro still runs, in its calm
  // version (XmasIntro.tsx: logo and greeting without the flight, no falling snow), so phones with
  // "Reduce Motion" turned on also get the greeting.
  `try{var h=document.documentElement,s=location.search,d=new Date(),` +
  `md=('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),` +
  `x=/[?&]xmas=1\\b/.test(s)||md>='${XMAS_START}'||md<='${XMAS_END}',` +
  `r=matchMedia('(prefers-reduced-motion: reduce)').matches;` +
  `if((x||!r)&&(s.indexOf('intro')>-1||!sessionStorage.getItem('${INTRO_KEY}'))){` +
  `h.className+=x?' ${XMAS_INTRO_CLASS}':' ${INTRO_CLASS}';window.${CHOICE_KEY}=x?'xmas':'regular';` +
  `sessionStorage.setItem('${INTRO_KEY}','1')}}catch(e){}`;

/** Puts the intro class back on <html> if a React rebuild removed it while that intro still runs. */
export function restoreIntroClass(): void {
  if (typeof document === "undefined") return;
  const choice = (window as IntroWindow)[CHOICE_KEY];
  if (choice) document.documentElement.classList.add(choice === "xmas" ? XMAS_INTRO_CLASS : INTRO_CLASS);
}

/** Call when an intro is over (together with removing its class), so it is not restored again. */
export function clearIntroChoice(): void {
  if (typeof window !== "undefined") delete (window as IntroWindow)[CHOICE_KEY];
}

/** True while the regular intro is shown (class set by the boot script, and motion not reduced). */
export function isRegularIntroActive(): boolean {
  if (typeof document === "undefined") return false;
  restoreIntroClass();
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return document.documentElement.classList.contains(INTRO_CLASS) && !reduce;
}

/** True while any intro is shown. The Christmas intro has its own reduced-motion version, so it always counts. */
export function isIntroActive(): boolean {
  if (typeof document === "undefined") return false;
  restoreIntroClass();
  return document.documentElement.classList.contains(XMAS_INTRO_CLASS) || isRegularIntroActive();
}
