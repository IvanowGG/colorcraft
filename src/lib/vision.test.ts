import { describe, expect, it } from 'vitest';
import { contrast, hexToRgb } from './color';
import { VISIONS, simulate } from './vision';

const dist = (a: string, b: string) => {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b);
};

describe('color vision simulation', () => {
  it('leaves colors unchanged for normal vision', () => {
    expect(simulate('#e63946', 'normal')).toBe('#e63946');
  });

  it('keeps black, white and neutral greys (matrix rows sum to 1)', () => {
    for (const v of VISIONS) {
      expect(simulate('#000000', v.id)).toBe('#000000');
      expect(simulate('#ffffff', v.id)).toBe('#ffffff');
      expect(dist(simulate('#808080', v.id), '#808080')).toBeLessThanOrEqual(2);
    }
  });

  it('makes red and green much harder to tell apart for red-green deficiencies', () => {
    const before = dist('#d62828', '#2a9d3f');
    for (const v of ['protanopia', 'deuteranopia'] as const) {
      expect(dist(simulate('#d62828', v), simulate('#2a9d3f', v))).toBeLessThan(before * 0.6);
    }
  });

  it('shifts saturated blue for tritanopia', () => {
    const t = simulate('#0057ff', 'tritanopia');
    expect(hexToRgb(t).b).toBeLessThan(hexToRgb('#0057ff').b);
  });

  it('achromatopsia returns a grey with the same luminance', () => {
    const g = simulate('#2a9d8f', 'achromatopsia');
    const { r, g: gg, b } = hexToRgb(g);
    expect(r).toBe(gg);
    expect(gg).toBe(b);
    expect(contrast(g, '#000000')).toBeCloseTo(contrast('#2a9d8f', '#000000'), 1);
  });
});
