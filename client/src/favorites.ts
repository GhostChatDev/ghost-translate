import type { KeyValueStore } from './history';

const FAVORITES_KEY = 'ghost-translate.favorites.v1';

export function readFavorites(store: KeyValueStore): string[] {
  try {
    const value: unknown = JSON.parse(store.getItem(FAVORITES_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(store: KeyValueStore, id: string): string[] {
  const saved = readFavorites(store);
  const next = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
  try {
    store.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // Favorites still work for this visit if browser storage is unavailable.
  }
  return next;
}
