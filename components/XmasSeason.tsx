'use client';

/**
 * Season gate for the Christmas decoration: renders its children only from 1 December to
 * 6 January (visitor's local date; isXmasSeason from XmasIntro.tsx). ?xmas=1 forces it.
 *
 * The check runs in the browser after mounting, so server HTML and hydration never differ,
 * and outside the season nothing is rendered at all.
 */

import { useSyncExternalStore, type ReactNode } from 'react';
import { isXmasSeason } from './XmasIntro';
import './christmas.css';

const noSubscribe = () => () => {};

/** false on the server and during hydration, then the browser's answer (no hydration mismatch). */
export function useXmasSeason(): boolean {
  return useSyncExternalStore(noSubscribe, isXmasSeason, () => false);
}

export default function XmasOnly({ children }: { children: ReactNode }) {
  return useXmasSeason() ? <>{children}</> : null;
}
