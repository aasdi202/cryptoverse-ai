import { useState, useEffect } from 'react';

export interface CountdownResult {
  d: number;
  h: number;
  m: number;
  s: number;
  done: boolean;
}

/**
 * Counts down to `endMs` (epoch millis) with 1-second resolution.
 *
 * Consolidates the identical useCountdown implementations from
 * Nations.tsx and Leaderboard.tsx.
 */
export function useCountdown(endMs: number): CountdownResult {
  const calc = () => Math.max(0, endMs - Date.now());
  const [remaining, setRemaining] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setRemaining(calc()), 1_000);
    return () => clearInterval(id);
  }, [endMs]);

  const d = Math.floor(remaining / 86_400_000);
  const h = Math.floor((remaining % 86_400_000) / 3_600_000);
  const m = Math.floor((remaining % 3_600_000) / 60_000);
  const s = Math.floor((remaining % 60_000) / 1_000);
  return { d, h, m, s, done: remaining === 0 };
}
