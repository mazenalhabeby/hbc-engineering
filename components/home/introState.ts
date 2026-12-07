/**
 * First-visit intro state.
 *
 * The intro runs once per browser session: on every newly opened tab/window, but not on
 * reload or when coming back from a subpage. The flag lives in sessionStorage under
 * INTRO_KEY. Add "?intro" to the URL to force the intro (for testing).
 */
export const INTRO_KEY = "hbc-intro-seen";
export const INTRO_CLASS = "hbc-show-intro";
export const INTRO_END_EVENT = "hbc:intro-end";

/**
 * Runs inline in the HTML before the page paints, so the intro is visible from the first
 * frame (and never flashes for returning visitors). Same logic as the static site.
 */
export const INTRO_BOOT_SCRIPT =
  // Reduced motion: never set the class, so the intro can't flash before hydration.
  `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&` +
  `(location.search.indexOf('intro')>-1||!sessionStorage.getItem('${INTRO_KEY}'))){` +
  `document.documentElement.className+=' ${INTRO_CLASS}';sessionStorage.setItem('${INTRO_KEY}','1')}}catch(e){}`;

/** True while the intro is shown (class set by the boot script, and motion not reduced). */
export function isIntroActive(): boolean {
  if (typeof document === "undefined") return false;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return document.documentElement.classList.contains(INTRO_CLASS) && !reduce;
}
