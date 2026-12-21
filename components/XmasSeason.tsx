'use client';

/**
 * Season gate for the Christmas decoration: renders its children only from 1 December to
 * 6 January (visitor's local date). ?xmas=1 forces it.
 *
 * The check runs in the browser after mounting, so server HTML and hydration never differ,
 * and outside the season nothing is rendered at all.
 */

import { useSyncExternalStore, type ReactNode } from 'react';
import './christmas.css';

const noSubscribe = () => () => {};

/** true from start to end (MM-DD, visitor's local date), or with ?xmas=1 in the URL. */
export function isXmasSeason(start = '12-01', end = '01-06') {
  if (typeof window !== 'undefined' && /[?&]xmas=1\b/.test(window.location.search)) return true;
  const d = new Date();
  const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return start <= end ? md >= start && md <= end : md >= start || md <= end;
}

/** false on the server and during hydration, then the browser's answer (no hydration mismatch). */
export function useXmasSeason(): boolean {
  return useSyncExternalStore(noSubscribe, isXmasSeason, () => false);
}

export default function XmasOnly({ children }: { children: ReactNode }) {
  return useXmasSeason() ? <>{children}</> : null;
}
