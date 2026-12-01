<div align="center">

<img src="public/favicon.svg" width="80" alt="colorcraft logo" />

# colorcraft

**Generate harmonious color palettes, check WCAG contrast, build gradients and export to CSS, Tailwind, SCSS or JSON.**

[![CI](https://github.com/IvanowGG/colorcraft/actions/workflows/ci.yml/badge.svg)](https://github.com/IvanowGG/colorcraft/actions/workflows/ci.yml)
[![Pages](https://github.com/IvanowGG/colorcraft/actions/workflows/pages.yml/badge.svg)](https://ivanowgg.github.io/colorcraft/)
[![Release](https://img.shields.io/github/v/release/IvanowGG/colorcraft?sort=semver)](https://github.com/IvanowGG/colorcraft/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Vue 3](https://img.shields.io/badge/Vue-3-42b883?logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)

[**Open the app →**](https://ivanowgg.github.io/colorcraft/)

<img src="docs/screenshots/home-light.png" alt="colorcraft palette view in light mode" width="900" />

</div>

## Features

- **Six harmony modes**: analogous, monochromatic, complementary, split complementary, triadic and tetradic. Changing the mode rebuilds the palette around your first locked color.
- **Generate with <kbd>Space</kbd>**, lock any color (click the padlock or press <kbd>1</kbd>–<kbd>8</kbd>), edit the hex in place or with the native color picker, and add or remove colors (2–8 per palette).
- **WCAG 2.2 contrast checker**: pick text and background colors from the palette or type a hex. You get the ratio, AA/AAA results for normal and large text, and a live text preview. It starts with the most readable pair in the palette.
- **Contrast matrix**: every text and background pair in the palette at a glance. Pairs that pass AA are highlighted.
- **Color-blindness preview**: see the palette as people with protanopia, deuteranopia, tritanopia or achromatopsia see it. It uses the Machado et al. (2009) matrices in linear RGB. Only the strip is simulated, so hex values and exports stay unchanged.
- **Gradient builder**: linear, radial or conic, with an angle slider and a choice of palette stops. Copy the CSS with one click.
- **Export** to CSS custom properties, SCSS variables, a Tailwind `theme.extend.colors` config or JSON (hex plus RGB). Copy it or download it as a file.
- **Shareable URLs**: the palette, its locks and the harmony mode always live in the URL hash (`#264653~-2a9d8f-…/triadic`). Copy the address bar or press **Share**.
- **Saved palettes**: kept in `localStorage`. Duplicates are merged and the list is capped at 30.
- **Light and dark themes** (press <kbd>D</kbd>). Responsive down to phone width, with keyboard and screen-reader friendly controls.
- All color math is written from scratch in TypeScript: HSL conversion, relative luminance, contrast and harmonies. The only runtime dependency is Vue.

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
```

## Installation

| Way | How |
| --- | --- |
| **Use it online** | `https://ivanowgg.github.io/colorcraft/` |
| **Release zip** | Download `colorcraft-vX.Y.Z.zip` from [Releases](https://github.com/IvanowGG/colorcraft/releases), unzip it, and serve it with any static server (`npx serve .`). It is built with relative paths. |
| **From source** | `npm install && npm run build`. The static site is written to `dist/`. |
| **Your own GitHub Pages** | Fork the repo and set *Settings → Pages → Source* to **GitHub Actions**. `pages.yml` builds with your repository name as the base path. |

## Usage

| Action | Mouse | Keyboard |
| --- | --- | --- |
| New palette (keeps locked colors) | **Generate** | <kbd>Space</kbd> |
| Lock / unlock a color | padlock icon | <kbd>1</kbd> … <kbd>8</kbd> |
| Edit a color | click the hex code or the pencil | type, then <kbd>Enter</kbd> |
| Save the palette | **Save** | <kbd>S</kbd> |
| Toggle dark mode | moon / sun | <kbd>D</kbd> |

Example CSS export for the default palette:

```css
:root {
  --color-primary: #264653;
  --color-secondary: #2a9d8f;
  --color-accent: #e9c46a;
  --color-highlight: #f4a261;
  --color-muted: #e76f51;
}
```

Tailwind export:

```js
/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: '#264653',
        secondary: '#2a9d8f',
        // …
      },
    },
  },
};
```

## Configuration

| URL part | Example | Effect |
| --- | --- | --- |
| Hash | `#0b132b-1c2541~-3a506b/triadic` | Palette colors (`~` = locked) and harmony mode |
| `?theme=` | `?theme=dark` | Force light or dark mode without changing your saved preference |
| `?vision=` | `?vision=deuteranopia` | Start with a color-vision simulation (`protanopia`, `deuteranopia`, `tritanopia`, `achromatopsia`) |

| Build variable | Default | Purpose |
| --- | --- | --- |
| `BASE_PATH` | `/colorcraft/` | Base URL for `vite build` and `vite preview` (`./` for a portable build) |

## Screenshots

| Light | Dark |
| --- | --- |
| ![Light](docs/screenshots/home-light.png) | ![Dark](docs/screenshots/home-dark.png) |
| ![Contrast matrix, gradient and export](docs/screenshots/tools-light.png) | ![Full page, dark](docs/screenshots/full-dark.png) |
| ![Deuteranopia preview](docs/screenshots/vision-light.png) | |

<p align="center">
  <img src="docs/screenshots/mobile-light.png" width="260" alt="Mobile, light" />
  &nbsp;&nbsp;
  <img src="docs/screenshots/mobile-dark.png" width="260" alt="Mobile, dark" />
</p>

## Architecture

```
src/
├── App.vue                    # state, harmony mode, shortcuts, URL-hash sync, theme
├── style.css                  # design tokens for light and dark
├── components/
│   ├── PaletteStrip.vue       # swatch columns: lock, copy, pick, edit, add/remove
│   ├── ContrastPanel.vue      # WCAG checker + contrast matrix
│   ├── GradientPanel.vue      # gradient builder
│   ├── ExportPanel.vue        # CSS / SCSS / Tailwind / JSON
│   └── SavedPanel.vue         # saved palettes
├── composables/clipboard.ts   # copy with feedback, file download
└── lib/                       # pure, framework-free, unit-tested
    ├── color.ts               # hex/rgb/hsl, luminance, contrast, WCAG grading
    ├── harmony.ts             # hue offsets, harmonize(), lock-aware generate()
    ├── exporters.ts           # export formats
    ├── share.ts               # URL-hash encode/decode
    ├── gradient.ts            # gradient CSS
    ├── vision.ts              # color-vision-deficiency simulation
    └── saved.ts               # saved palettes in localStorage
```

## Development & tests

```bash
npm run lint        # ESLint (TypeScript + Vue)
npm run typecheck   # vue-tsc
npm test            # Vitest: 30 tests
npm run build       # dist/
npm run preview     # http://localhost:4302/colorcraft/
```

The tests check the color math against reference values (21:1 for black on white, `#767676` just passing AA), run a 200-color hex→HSL→hex round trip, and cover harmony offsets and ranges, lock preservation, every export format, URL encoding and decoding, gradient CSS and saved-palette storage. `App.test.ts` mounts the whole app with `@vue/test-utils` to check URL restore, locks with <kbd>Space</kbd>, and saving.

## Roadmap

- [ ] Extract a palette from an uploaded image
- [ ] OKLCH-based harmonies and export
- [ ] Shade scales (50–950) for each color in the Tailwind export

## License

[MIT](LICENSE) © Ivailo Ivanov
