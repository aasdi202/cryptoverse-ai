import { useEffect, type RefObject } from 'react';

/**
 * Calls `handler` when a mousedown occurs outside `ref`.
 *
 * Replaces the 8+ identical useEffect blocks scattered across
 * Dashboard, WatchlistPanel, MarketplaceSearch, NotificationPanel,
 * LanguageSelector, CountrySelector, NationsChatRoom, and
 * MarketplaceNotificationBell.
 */
export function useClickOutside(
  ref: RefObject<HTMLElement | null>,
  handler: () => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    const listener = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler, enabled]);
}
