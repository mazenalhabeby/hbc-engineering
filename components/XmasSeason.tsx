'use client';

/**
 * Season gate for the Christmas decoration: renders its children only from 1 December to
 * 6 January (visitor's local date; isXmasSeason from XmasIntro.tsx). ?xmas=1 forces it.
 *
 * The check runs in the browser after mounting, so server HTML and hydration never differ,
 * and outside the season nothing is rendered at all.
 */

import { useEffect, useState, type ReactNode } from 'react';
import { isXmasSeason } from './XmasIntro';
import './christmas.css';

export function useXmasSeason(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(isXmasSeason()), []);
  return on;
}

export default function XmasOnly({ children }: { children: ReactNode }) {
  return useXmasSeason() ? <>{children}</> : null;
}
