import { hslToHex, type HSL } from './color';

export type Harmony = 'analogous' | 'monochromatic' | 'complementary' | 'split' | 'triadic' | 'tetradic';

export const HARMONIES: { id: Harmony; label: string }[] = [
  { id: 'analogous', label: 'Analogous' },
  { id: 'monochromatic', label: 'Monochromatic' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'split', label: 'Split complementary' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'tetradic', label: 'Tetradic' },
];

/** Hue offsets (degrees) that define each harmony. */
export const HUE_OFFSETS: Record<Harmony, number[]> = {
  analogous: [-30, -15, 0, 15, 30],
  monochromatic: [0],
  complementary: [0, 180],
  split: [0, 150, 210],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
};

const wrap = (h: number) => ((h % 360) + 360) % 360;

/**
 * Build `count` colors from a base HSL using the harmony's hue offsets.
 * Offsets repeat across the palette while lightness steps, so a 5-color
 * triadic palette still has a sensible light-to-dark spread.
 */
export function harmonize(base: HSL, mode: Harmony, count = 5): HSL[] {
  const offsets = HUE_OFFSETS[mode];
  const out: HSL[] = [];
  for (let i = 0; i < count; i++) {
    const hue = wrap(base.h + offsets[i % offsets.length]);
    if (mode === 'monochromatic') {
      const l = 18 + (64 * i) / Math.max(1, count - 1);
      out.push({ h: hue, s: Math.max(20, base.s - Math.abs(i - 2) * 6), l });
    } else if (mode === 'analogous') {
      out.push({ h: hue, s: base.s, l: Math.min(88, Math.max(18, base.l + (i - 2) * 8)) });
    } else {
      const round = Math.floor(i / offsets.length);
      const l = round === 0 ? base.l : base.l > 50 ? base.l - 22 * round : base.l + 22 * round;
      out.push({ h: hue, s: round === 0 ? base.s : Math.max(15, base.s - 15), l: Math.min(90, Math.max(12, l)) });
    }
  }
  return out;
}

/** A pleasant random base color: avoid muddy low-saturation and extreme lightness. */
export function randomBase(rand: () => number = Math.random): HSL {
  return { h: rand() * 360, s: 45 + rand() * 40, l: 40 + rand() * 25 };
}

export interface Swatch {
  hex: string;
  locked: boolean;
}

/** Generate a new palette, keeping locked swatches in place. */
export function generate(current: Swatch[], mode: Harmony, rand: () => number = Math.random): Swatch[] {
  const base = randomBase(rand);
  const fresh = harmonize(base, mode, current.length).map(hslToHex);
  return current.map((s, i) => (s.locked ? s : { hex: fresh[i], locked: false }));
}
