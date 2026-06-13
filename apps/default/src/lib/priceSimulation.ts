/**
 * priceSimulation.ts — Shared simulated price helpers.
 *
 * Extracted from Dashboard.tsx where BASE_PRICES, getBasePrice, and
 * nextPrice were defined inline.
 */

export const BASE_PRICES: Record<string, number> = {
  bitcoin: 67_500, ethereum: 3_420, binancecoin: 580, solana: 172,
  ripple: 0.62, dogecoin: 0.18, cardano: 0.48, tron: 0.125,
  'avalanche-2': 38, polkadot: 8.4, chainlink: 18, litecoin: 84,
  near: 7.2, 'matic-network': 0.98, uniswap: 11, cosmos: 9.5,
  fantom: 0.72, 'the-graph': 0.27, sui: 1.85, pepe: 0.0000112,
};

export function getBasePrice(id: string): number {
  return BASE_PRICES[id] ?? 1.5 + Math.random() * 20;
}

/** GBM-ish random price walk (one tick). */
export function nextPrice(current: number): number {
  const drift = 0.00005;
  const vol   = 0.0008;
  const shock = (Math.random() - 0.5) * 2;
  return Math.max(current * (1 + drift + vol * shock), 0.000001);
}
