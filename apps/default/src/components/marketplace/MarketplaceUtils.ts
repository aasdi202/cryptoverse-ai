/**
 * MarketplaceUtils.ts — shared helpers for the Strategy Marketplace UI
 */

import type { RiskLevel, StrategyType } from '../../lib/strategyTypes';
import {
  fmtPct as sharedFmtPct,
  fmtNum as sharedFmtNum,
  fmtCP as sharedFmtCP,
  timeAgo as sharedTimeAgo,
  starsArray as sharedStarsArray,
} from '../../lib/formatters';
import { CV as sharedCV } from '../../lib/designTokens';

// ── Level helpers ─────────────────────────────────────────────────────────────

export function getLevelFromXP(xp: number): number {
  if (xp < 500)  return 1;
  if (xp < 1250) return 2;
  if (xp < 2250) return 3;
  if (xp < 4000) return 4;
  return 5;
}

// ── Formatting (delegated to shared lib/formatters) ─────────────────────────────────────────

export const fmtCP   = sharedFmtCP;
export const fmtPct  = (n: number, sign = true) => sharedFmtPct(n, { sign, decimals: 1 });
export const fmtNum  = sharedFmtNum;
export const timeAgo = sharedTimeAgo;

// ── Risk ──────────────────────────────────────────────────────────────────────

export const RISK_META: Record<RiskLevel, { label: string; color: string; bg: string }> = {
  'low':       { label: 'Low Risk',   color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
  'medium':    { label: 'Med Risk',   color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' },
  'high':      { label: 'High Risk',  color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  'very-high': { label: 'Very High',  color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
};

// ── Strategy type ─────────────────────────────────────────────────────────────

export const TYPE_META: Record<StrategyType, { label: string; emoji: string; color: string }> = {
  grid:       { label: 'Grid',       emoji: '📊', color: '#818cf8' },
  dca:        { label: 'DCA',        emoji: '📈', color: '#34d399' },
  martingale: { label: 'Martingale', emoji: '🎯', color: '#f97316' },
  arbitrage:  { label: 'Arbitrage',  emoji: '⚡', color: '#fbbf24' },
  custom:     { label: 'Custom',     emoji: '🔧', color: '#a78bfa' },
};

// ── Category helpers (for marketplace home) ───────────────────────────────────

export const CATEGORIES = [
  { id: 'grid',       label: 'Grid Trading',  emoji: '📊', count: 201 },
  { id: 'dca',        label: 'DCA / Passive', emoji: '📈', count: 189 },
  { id: 'martingale', label: 'Martingale',    emoji: '🎯', count: 156 },
  { id: 'arbitrage',  label: 'Arbitrage',     emoji: '⚡', count: 234 },
  { id: 'custom',     label: 'AI / Custom',   emoji: '🔧', count: 67 },
] as const;

// ── Stars renderer helper ─────────────────────────────────────────────────────

export const starsArray = sharedStarsArray;

// ── Gold design constants (from shared designTokens) ───────────────────────────────────

export const CV = sharedCV;
