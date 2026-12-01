import { describe, expect, it } from 'vitest';
import { contrast, hexToHsl, hexToRgb, hslToHex, luminance, parseHex, readableOn, rgbToHex, wcag } from './color';
import { HUE_OFFSETS, generate, harmonize } from './harmony';
import { exportPalette, tokenNames } from './exporters';
import { decode, encode, toSwatches } from './share';
import { evenStops, gradientCss } from './gradient';

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('color conversions', () => {
  it('parses short and long hex, rejects junk', () => {
    expect(parseHex('#ABC')).toBe('#aabbcc');
    expect(parseHex('112233')).toBe('#112233');
    expect(parseHex('#12345')).toBeNull();
    expect(parseHex('zzzzzz')).toBeNull();
  });

  it('converts hex <-> rgb', () => {
    expect(hexToRgb('#ff8000')).toEqual({ r: 255, g: 128, b: 0 });
    expect(rgbToHex({ r: 255, g: 128, b: 0 })).toBe('#ff8000');
    expect(() => hexToRgb('nope')).toThrow();
  });

  it('converts to HSL for known colors', () => {
    expect(hexToHsl('#ff0000')).toEqual({ h: 0, s: 100, l: 50 });
    const teal = hexToHsl('#008080');
    expect(Math.round(teal.h)).toBe(180);
    expect(hexToHsl('#808080').s).toBe(0);
  });

  it('round-trips hex -> hsl -> hex for many colors', () => {
    const rand = seeded(3);
    for (let i = 0; i < 200; i++) {
      const hex = rgbToHex({ r: rand() * 255, g: rand() * 255, b: rand() * 255 });
      expect(hslToHex(hexToHsl(hex))).toBe(hex);
    }
  });
});

describe('WCAG contrast', () => {
  it('matches reference values', () => {
    expect(luminance('#ffffff')).toBeCloseTo(1);
    expect(luminance('#000000')).toBe(0);
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrast('#ffffff', '#ffffff')).toBe(1);
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2);
  });

  it('is symmetric and grades AA/AAA', () => {
    expect(contrast('#123456', '#abcdef')).toBeCloseTo(contrast('#abcdef', '#123456'));
    const r = wcag('#767676', '#ffffff'); // the classic just-passing grey
    expect(r.aaNormal).toBe(true);
    expect(r.aaaNormal).toBe(false);
    expect(wcag('#949494', '#ffffff')).toMatchObject({ aaNormal: false, aaLarge: true });
  });

  it('picks a readable text color', () => {
    expect(readableOn('#ffff00')).toBe('#000000');
    expect(readableOn('#1a1a40')).toBe('#ffffff');
  });
});

describe('harmonies', () => {
  const base = { h: 200, s: 70, l: 50 };

  it('uses the right hue offsets', () => {
    const tri = harmonize(base, 'triadic', 3).map((c) => Math.round(c.h));
    expect(tri).toEqual([200, 320, 80]);
    const comp = harmonize(base, 'complementary', 2).map((c) => Math.round(c.h));
    expect(comp).toEqual([200, 20]);
    expect(HUE_OFFSETS.tetradic).toHaveLength(4);
  });

  it('monochromatic keeps the hue and spreads lightness', () => {
    const mono = harmonize(base, 'monochromatic', 5);
    expect(new Set(mono.map((c) => c.h)).size).toBe(1);
    const ls = mono.map((c) => c.l);
    expect([...ls].sort((a, b) => a - b)).toEqual(ls);
    expect(ls[4] - ls[0]).toBeGreaterThan(50);
  });

  it('keeps every value in range', () => {
    for (const mode of ['analogous', 'split', 'tetradic', 'triadic'] as const) {
      for (const c of harmonize({ h: 350, s: 95, l: 85 }, mode, 8)) {
        expect(c.h).toBeGreaterThanOrEqual(0);
        expect(c.h).toBeLessThan(360);
        expect(c.l).toBeGreaterThanOrEqual(12);
        expect(c.l).toBeLessThanOrEqual(90);
      }
    }
  });

  it('generate() preserves locked swatches', () => {
    const cur = [
      { hex: '#111111', locked: true },
      { hex: '#222222', locked: false },
      { hex: '#333333', locked: true },
    ];
    const next = generate(cur, 'triadic', seeded(9));
    expect(next[0]).toBe(cur[0]);
    expect(next[2]).toBe(cur[2]);
    expect(next[1].hex).not.toBe('#222222');
    expect(parseHex(next[1].hex)).toBe(next[1].hex);
  });
});

describe('exporters', () => {
  const colors = ['#e63946', '#f1faee', '#1d3557'];

  it('names tokens', () => {
    expect(tokenNames(7)).toEqual(['primary', 'secondary', 'accent', 'highlight', 'muted', 'color-6', 'color-7']);
  });

  it('exports CSS variables and SCSS', () => {
    expect(exportPalette(colors, 'css')).toBe(
      ':root {\n  --color-primary: #e63946;\n  --color-secondary: #f1faee;\n  --color-accent: #1d3557;\n}\n',
    );
    expect(exportPalette(colors, 'scss')).toContain('$color-accent: #1d3557;');
  });

  it('exports a Tailwind config and valid JSON', () => {
    const tw = exportPalette([...colors, '#000000', '#ffffff', '#123456'], 'tailwind');
    expect(tw).toContain("primary: '#e63946',");
    expect(tw).toContain("'color-6': '#123456',");
    const json = JSON.parse(exportPalette(colors, 'json'));
    expect(json.primary).toEqual({ hex: '#e63946', rgb: [230, 57, 70] });
  });
});

describe('share URL', () => {
  it('round-trips swatches, locks and mode', () => {
    const sw = [
      { hex: '#e63946', locked: false },
      { hex: '#f1faee', locked: true },
    ];
    const hash = encode(sw, 'triadic');
    expect(hash).toBe('#e63946-f1faee~/triadic');
    const d = decode(hash)!;
    expect(d.mode).toBe('triadic');
    expect(toSwatches(d)).toEqual(sw);
  });

  it('rejects malformed hashes and defaults unknown modes', () => {
    expect(decode('')).toBeNull();
    expect(decode('#zzzzzz-000000')).toBeNull();
    expect(decode('#ffffff')).toBeNull();
    expect(decode('#fff-000/bogus')?.mode).toBe('analogous');
  });
});

describe('gradients', () => {
  it('spreads stops evenly', () => {
    expect(evenStops(['#000', '#111', '#222']).map((s) => s.at)).toEqual([0, 50, 100]);
    expect(evenStops(['#000'])).toEqual([{ color: '#000', at: 0 }]);
  });

  it('builds linear, radial and conic CSS with sorted stops and normalised angle', () => {
    const stops = [
      { color: '#fff', at: 100 },
      { color: '#000', at: 0 },
    ];
    expect(gradientCss({ type: 'linear', angle: -90, stops })).toBe('linear-gradient(270deg, #000 0%, #fff 100%)');
    expect(gradientCss({ type: 'radial', angle: 0, stops })).toBe('radial-gradient(circle at center, #000 0%, #fff 100%)');
    expect(gradientCss({ type: 'conic', angle: 45, stops })).toBe('conic-gradient(from 45deg at center, #000 0%, #fff 100%)');
  });
});
