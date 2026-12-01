import { hexToRgb, rgbToHex } from './color';

export type Vision = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export const VISIONS: { id: Vision; label: string }[] = [
  { id: 'normal', label: 'Normal vision' },
  { id: 'protanopia', label: 'Protanopia (no red cones)' },
  { id: 'deuteranopia', label: 'Deuteranopia (no green cones)' },
  { id: 'tritanopia', label: 'Tritanopia (no blue cones)' },
  { id: 'achromatopsia', label: 'Achromatopsia (no color)' },
];

type M3 = [number, number, number][];

/** Machado, Oliveira & Fernandes (2009) simulation matrices at full severity, applied in linear RGB. */
const MATRICES: Record<'protanopia' | 'deuteranopia' | 'tritanopia', M3> = {
  protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const toLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
};
const toSrgb = (v: number) => {
  const c = Math.min(1, Math.max(0, v));
  return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
};

/** How `hex` looks to someone with the given color vision deficiency. */
export function simulate(hex: string, vision: Vision): string {
  if (vision === 'normal') return hex;
  const { r, g, b } = hexToRgb(hex);
  const lin = [toLinear(r), toLinear(g), toLinear(b)];
  if (vision === 'achromatopsia') {
    const y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
    const v = toSrgb(y);
    return rgbToHex({ r: v, g: v, b: v });
  }
  const m = MATRICES[vision];
  const [R, G, B] = m.map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]);
  return rgbToHex({ r: toSrgb(R), g: toSrgb(G), b: toSrgb(B) });
}
