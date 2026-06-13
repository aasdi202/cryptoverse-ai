/**
 * CopyTradingUtils.ts
 * Shared constants, formatters, and color tokens for the Copy Trading feature.
 */
import { TopTrader, CopyRelationship } from '../../lib/copyTradingTypes';
import {
  fmtUsd as sharedFmtUsd,
  fmtPct as sharedFmtPct,
  fmtCP as sharedFmtCP,
  timeAgo as sharedTimeAgo,
  fmtDate as sharedFmtDate,
  fmtDateTime as sharedFmtDateTime,
  starsArray,
} from '../../lib/formatters';
import { CV } from '../../lib/designTokens';

// ─────────────────────────────────────────────────────────────────────────────
// Design tokens (mirrors CV from MarketplaceUtils but copy-trading themed)
// ─────────────────────────────────────────────────────────────────────────────

export const CTV = CV;

// ─────────────────────────────────────────────────────────────────────────────
// Minimum Academy level to start copying
// ─────────────────────────────────────────────────────────────────────────────

export const MIN_COPY_LEVEL = 3;

// ─────────────────────────────────────────────────────────────────────────────
// Formatters
// ─────────────────────────────────────────────────────────────────────────────

export const fmtUsd     = (v: number) => sharedFmtUsd(v, true);
export const fmtPct     = (v: number, forceSign = true) => sharedFmtPct(v, { sign: forceSign, decimals: 1 });
export const fmtCP      = sharedFmtCP;
export const timeAgo    = sharedTimeAgo;
export const fmtDate    = sharedFmtDate;
export const fmtDateTime = sharedFmtDateTime;

// ─────────────────────────────────────────────────────────────────────────────
// Trader badge helpers
// ─────────────────────────────────────────────────────────────────────────────

export function badgeEmoji(t: TopTrader): string {
  if (t.rank === 1) return '👑';
  if (t.rank === 2) return '🥈';
  if (t.rank === 3) return '🥉';
  return '📈';
}

export function badgeLabel(t: TopTrader): string {
  if (t.rank === 1) return '#1 Top Trader';
  if (t.rank === 2) return '#2 Elite';
  if (t.rank === 3) return '#3 Expert';
  return `#${t.rank}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Star array for rating display
// ─────────────────────────────────────────────────────────────────────────────

export const starsArr = starsArray;

// ─────────────────────────────────────────────────────────────────────────────
// Relationship helpers
// ─────────────────────────────────────────────────────────────────────────────

export function relWinRate(rel: CopyRelationship): number {
  const total = rel.winCopied + rel.lossCopied;
  return total === 0 ? 0 : +((rel.winCopied / total) * 100).toFixed(1);
}

export function lastFiveTrades(rel: CopyRelationship): Array<'win' | 'loss' | 'open'> {
  const out: Array<'win' | 'loss' | 'open'> = [];
  const win  = rel.winCopied;
  const loss = rel.lossCopied;
  for (let i = 0; i < 5; i++) {
    if (i < Math.min(5, win)) out.push('win');
    else if (i < Math.min(5, win + loss)) out.push('loss');
    else out.push('open');
  }
  return out;
}

// ─────────────────────────────────────────────────────────────────────────────
// Follower growth seed data (for chart)
// ─────────────────────────────────────────────────────────────────────────────

export function generateFollowerGrowth(total: number): Array<{ date: string; followers: number }> {
  const pts = 30;
  const arr: Array<{ date: string; followers: number }> = [];
  let cur = Math.max(10, total - pts * Math.floor(total / pts));
  for (let i = pts; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86_400_000);
    arr.push({ date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), followers: cur });
    cur = Math.min(total, cur + Math.floor(Math.random() * Math.floor(total / pts) * 1.5));
  }
  return arr;
}
