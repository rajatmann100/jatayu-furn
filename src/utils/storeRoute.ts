import { FinishId } from '../types/product';

export type StoreTab = 'product' | 'parts';

export interface StoreRoute {
  itemId: string | null;
  tab: StoreTab;
  finish: FinishId;
}

export function readStoreRoute(): StoreRoute {
  const params = new URLSearchParams(window.location.search);
  const item = params.get('item');
  const tab: StoreTab = params.get('tab') === 'parts' ? 'parts' : 'product';
  const finish: FinishId = params.get('variant') === 'dark' ? 'dark' : 'light';
  return { itemId: item, tab, finish };
}

/** Relative href that keeps GitHub Pages subpath hosting working. */
export function storeHref(route: StoreRoute): string {
  const params = new URLSearchParams();
  if (route.itemId) params.set('item', route.itemId);
  if (route.itemId && route.tab === 'parts') params.set('tab', 'parts');
  if (route.finish === 'dark') params.set('variant', 'dark');
  const q = params.toString();
  return q ? `?${q}` : './';
}

export function writeStoreRoute(route: StoreRoute, mode: 'push' | 'replace') {
  const href = storeHref(route);
  const url = `${window.location.pathname}${href === './' ? '' : href}`;
  if (mode === 'push') window.history.pushState(route, '', url);
  else window.history.replaceState(route, '', url);
}
