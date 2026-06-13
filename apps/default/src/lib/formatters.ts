/**
 * formatters.ts — Shared number / currency / date formatting utilities.
 *
 * Consolidates the many duplicate fmtUsd, fmtPct, fmtPrice, fmtAddr, fmtNum,
 * timeAgo, and starsArray helpers that were scattered across feature-specific
 * util files (nftUtils, onChainUtils, eventUtils, CopyTradingUtils,
 * MarketplaceUtils, sentimentUtils, trading/*.tsx, BacktestResultsPanel, etc.).
 */

// ── Currency ───────────────────────────────────────────────────────────────────

export function fmtUsd(v: number, showSign = false): string {
  const abs = Math.abs(v);
  const sign = showSign ? (v < 0 ? '-' : v > 0 ? '+' : '') : '';
  if (abs >= 1_000_000_000) return `${sign}$${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000)     return `${sign}$${(abs / 1_000_000).toFixed(2)}M`;
  if (abs >= 1_000)         return `${sign}$${(abs / 1_000).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(showSign ? 2 : 0)}`;
}

// ── Percentage ─────────────────────────────────────────────────────────────────

export function fmtPct(v: number, opts?: { sign?: boolean; decimals?: number }): string {
  const { sign = true, decimals = 2 } = opts ?? {};
  const prefix = sign && v > 0 ? '+' : '';
  return `${prefix}${v.toFixed(decimals)}%`;
}

// ── Number / volume ────────────────────────────────────────────────────────────

export function fmtNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

// ── Price (crypto-aware, adaptive precision) ───────────────────────────────────

export function fmtPrice(p: number, ref?: number): string {
  const r = ref ?? p;
  if (r >= 10_000) return p.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (r >= 1_000)  return p.toLocaleString(undefined, { maximumFractionDigits: 2 });
  if (r >= 100)    return p.toFixed(2);
  if (r >= 1)      return p.toFixed(4);
  return p.toFixed(6);
}

// ── Wallet / tx-hash address truncation ────────────────────────────────────────

export function fmtAddr(addr: string): string {
  if (!addr) return '—';
  if (addr.startsWith('0x')) return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  if (addr.length > 12)      return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
  return addr;
}

export function fmtHash(hash: string): string {
  if (!hash) return '—';
  return `${hash.slice(0, 10)}…${hash.slice(-6)}`;
}

// ── Relative time ──────────────────────────────────────────────────────────────

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60_000)      return 'just now';
  if (diff < 3_600_000)   return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000)  return `${Math.floor(diff / 3_600_000)}h ago`;
  const d = Math.floor(diff / 86_400_000);
  if (d < 30)             return `${d}d ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

// ── Star rating array ──────────────────────────────────────────────────────────

export function starsArray(rating: number): Array<'full' | 'half' | 'empty'> {
  return [1, 2, 3, 4, 5].map(i => {
    if (rating >= i)       return 'full';
    if (rating >= i - 0.5) return 'half';
    return 'empty';
  });
}

// ── Date formatting ────────────────────────────────────────────────────────────

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function fmtDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' +
    d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

// ── CP (CryptoPoints) ─────────────────────────────────────────────────────────

export function fmtCP(v: number): string {
  if (v === 0) return 'FREE';
  return `${v.toLocaleString()} CP`;
}
