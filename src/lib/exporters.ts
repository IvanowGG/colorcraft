import { hexToRgb } from './color';

export type ExportFormat = 'css' | 'scss' | 'tailwind' | 'json';

export const FORMATS: { id: ExportFormat; label: string; ext: string }[] = [
  { id: 'css', label: 'CSS variables', ext: 'css' },
  { id: 'scss', label: 'SCSS', ext: 'scss' },
  { id: 'tailwind', label: 'Tailwind', ext: 'js' },
  { id: 'json', label: 'JSON', ext: 'json' },
];

/** Stable token names: primary, secondary, accent, then color-4… */
export function tokenNames(n: number): string[] {
  const base = ['primary', 'secondary', 'accent', 'highlight', 'muted'];
  return Array.from({ length: n }, (_, i) => base[i] ?? `color-${i + 1}`);
}

export function exportPalette(colors: string[], format: ExportFormat): string {
  const names = tokenNames(colors.length);
  switch (format) {
    case 'css':
      return `:root {\n${colors.map((c, i) => `  --color-${names[i]}: ${c};`).join('\n')}\n}\n`;
    case 'scss':
      return colors.map((c, i) => `$color-${names[i]}: ${c};`).join('\n') + '\n';
    case 'tailwind':
      return (
        `/** @type {import('tailwindcss').Config} */\nexport default {\n  theme: {\n    extend: {\n      colors: {\n` +
        colors.map((c, i) => `        ${names[i].includes('-') ? `'${names[i]}'` : names[i]}: '${c}',`).join('\n') +
        `\n      },\n    },\n  },\n};\n`
      );
    case 'json':
      return (
        JSON.stringify(
          Object.fromEntries(colors.map((c, i) => [names[i], { hex: c, rgb: Object.values(hexToRgb(c)) }])),
          null,
          2,
        ) + '\n'
      );
  }
}
