export type GradientType = 'linear' | 'radial' | 'conic';

export interface Gradient {
  type: GradientType;
  angle: number; // degrees, used by linear and conic
  stops: { color: string; at: number }[]; // at: 0-100 %
}

/** Spread colors evenly from 0% to 100%. */
export function evenStops(colors: string[]): Gradient['stops'] {
  if (colors.length === 1) return [{ color: colors[0], at: 0 }];
  return colors.map((color, i) => ({ color, at: Math.round((i / (colors.length - 1)) * 100) }));
}

export function gradientCss(g: Gradient): string {
  const stops = [...g.stops].sort((a, b) => a.at - b.at).map((s) => `${s.color} ${s.at}%`).join(', ');
  const angle = ((Math.round(g.angle) % 360) + 360) % 360;
  if (g.type === 'radial') return `radial-gradient(circle at center, ${stops})`;
  if (g.type === 'conic') return `conic-gradient(from ${angle}deg at center, ${stops})`;
  return `linear-gradient(${angle}deg, ${stops})`;
}
