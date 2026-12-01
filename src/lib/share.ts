import { parseHex } from './color';
import { HARMONIES, type Harmony, type Swatch } from './harmony';

export interface ShareState {
  colors: string[];
  locked: boolean[];
  mode: Harmony;
}

/** Encode as a compact, readable hash: `#e63946-f1faee~-a8dadc/triadic` (`~` marks a locked color). */
export function encode(swatches: Swatch[], mode: Harmony): string {
  return `#${swatches.map((s) => s.hex.slice(1) + (s.locked ? '~' : '')).join('-')}/${mode}`;
}

export function decode(hash: string): ShareState | null {
  const [list, mode = 'analogous'] = hash.replace(/^#/, '').split('/');
  if (!list) return null;
  const parts = list.split('-');
  if (parts.length < 2 || parts.length > 10) return null;
  const colors: string[] = [];
  const locked: boolean[] = [];
  for (const p of parts) {
    const hex = parseHex(p.replace(/~$/, ''));
    if (!hex) return null;
    colors.push(hex);
    locked.push(p.endsWith('~'));
  }
  const m = HARMONIES.some((h) => h.id === mode) ? (mode as Harmony) : 'analogous';
  return { colors, locked, mode: m };
}

export function toSwatches(s: ShareState): Swatch[] {
  return s.colors.map((hex, i) => ({ hex, locked: s.locked[i] ?? false }));
}
