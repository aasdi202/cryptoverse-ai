/**
 * designTokens.ts — Shared colour / spacing design tokens.
 *
 * Merges the nearly-identical CV (MarketplaceUtils) and CTV (CopyTradingUtils)
 * constant objects into a single source of truth.
 */

export const CV = {
  gold:        '#FFD700',
  goldMuted:   '#B8960C',
  goldAlpha:   'rgba(255,215,0,0.10)',
  goldBorder:  'rgba(255,215,0,0.18)',
  goldGlow:    '0 0 20px rgba(255,215,0,0.15)',
  navy:        '#0A1929',
  navyLight:   'rgba(10,25,41,0.80)',
  surface:     'rgba(255,255,255,0.04)',
  surfaceMid:  'rgba(255,255,255,0.07)',
  border:      'rgba(255,255,255,0.06)',
  gray:        '#9CA3AF',
  green:       '#34d399',
  greenAlpha:  'rgba(52,211,153,0.12)',
  greenBorder: 'rgba(52,211,153,0.22)',
  red:         '#ef4444',
  redAlpha:    'rgba(239,68,68,0.12)',
  redBorder:   'rgba(239,68,68,0.22)',
  blue:        '#60a5fa',
  blueAlpha:   'rgba(96,165,250,0.12)',
  orange:      '#f97316',
};

/** @deprecated Use `CV` instead — kept for backward compatibility. */
export const CTV = CV;
