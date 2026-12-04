/**
 * Local translation history.
 *
 * It lives in the browser's localStorage on this device only: nothing is sent
 * to a server, it does not sync between devices, and clearing browser data
 * removes it. The pure helpers below take a storage object so they can be
 * unit tested without a browser.
 */

export interface HistoryEntry {
  id: string;
  text: string;
  translation: string;
  sourceLang: string;
  targetLang: string;
  createdAt: string;
  provider: string;
  live: boolean;
}

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const HISTORY_KEY = 'ghost-translate.history.v1';
export const HISTORY_LIMIT = 50;

/** In-memory fallback for private modes where localStorage throws. */
export function memoryStore(): KeyValueStore {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

/** Returns localStorage when it works, otherwise an in-memory stand-in. */
export function defaultStore(): KeyValueStore {
  try {
    const testKey = 'ghost-translate.probe';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return memoryStore();
  }
}

function isEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.text === 'string' &&
    typeof entry.translation === 'string' &&
    typeof entry.sourceLang === 'string' &&
    typeof entry.targetLang === 'string' &&
    typeof entry.createdAt === 'string'
  );
}

/** Read the stored list, dropping anything that is not a valid entry. */
export function readHistory(store: KeyValueStore): HistoryEntry[] {
  try {
    const raw = store.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isEntry).map((entry) => ({
      ...entry,
      provider: entry.provider ?? 'unknown',
      live: entry.live === true,
    }));
  } catch {
    return [];
  }
}

function write(store: KeyValueStore, entries: HistoryEntry[]): HistoryEntry[] {
  try {
    store.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {
    // Storage full or blocked: keep the app usable, history just won't persist.
  }
  return entries;
}

export function newId(now: number = Date.now()): string {
  return `${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Add a finished translation at the top. The same text → same languages is
 * moved to the top instead of being stored twice.
 */
export function addEntry(
  store: KeyValueStore,
  entry: Omit<HistoryEntry, 'id' | 'createdAt'> & { createdAt?: string; id?: string },
  now: number = Date.now(),
): HistoryEntry[] {
  const createdAt = entry.createdAt ?? new Date(now).toISOString();
  const record: HistoryEntry = {
    ...entry,
    createdAt,
    id: entry.id ?? newId(now),
  };
  const existing = readHistory(store).filter(
    (item) =>
      !(
        item.text === record.text &&
        item.sourceLang === record.sourceLang &&
        item.targetLang === record.targetLang
      ),
  );
  return write(store, [record, ...existing].slice(0, HISTORY_LIMIT));
}

export function removeEntry(store: KeyValueStore, id: string): HistoryEntry[] {
  return write(
    store,
    readHistory(store).filter((item) => item.id !== id),
  );
}

export function clearHistory(store: KeyValueStore): HistoryEntry[] {
  return write(store, []);
}
