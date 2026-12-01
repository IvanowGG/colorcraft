import { parseHex } from './color';

export interface SavedPalette {
  id: string;
  colors: string[];
  at: number;
}

const KEY = 'colorcraft:saved';
export const MAX_SAVED = 30;

function valid(p: unknown): p is SavedPalette {
  if (typeof p !== 'object' || p === null) return false;
  const o = p as Record<string, unknown>;
  return typeof o.id === 'string' && typeof o.at === 'number' && Array.isArray(o.colors) && o.colors.every((c) => typeof c === 'string' && parseHex(c) === c);
}

export function loadSaved(storage: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): SavedPalette[] {
  try {
    const v: unknown = JSON.parse(storage?.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter(valid) : [];
  } catch {
    return [];
  }
}

export function persistSaved(list: SavedPalette[], storage: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable */
  }
}

/** Add to the front; an identical palette is moved to the front instead of duplicated. */
export function addSaved(list: SavedPalette[], colors: string[], now = Date.now()): SavedPalette[] {
  const sig = colors.join();
  const rest = list.filter((p) => p.colors.join() !== sig);
  return [{ id: now.toString(36) + Math.random().toString(36).slice(2, 6), colors: [...colors], at: now }, ...rest].slice(0, MAX_SAVED);
}
