# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.1.0] - 2026-12-01

### Added
- Color-blindness preview (protanopia, deuteranopia, tritanopia, achromatopsia) for the palette strip, plus a `?vision=` URL parameter.

## [1.0.0] - 2026-12-01

### Added
- Palette generator with six harmony modes, color locking, inline hex editing, a color picker, and adding or removing colors.
- WCAG 2.2 contrast checker with AA/AAA grading, a live preview and a full-palette contrast matrix.
- Gradient builder (linear, radial, conic) with copyable CSS.
- Export to CSS variables, SCSS, Tailwind config and JSON, with copy and download.
- Shareable URL hash holding the palette, its locks and the harmony mode.
- Saved palettes in localStorage.
- Light and dark themes, keyboard shortcuts and a responsive layout.
- CI (lint, vue-tsc, Vitest, build), GitHub Pages deployment and tagged releases with a portable zip.

[Unreleased]: https://github.com/IvanowGG/colorcraft/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/IvanowGG/colorcraft/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/IvanowGG/colorcraft/releases/tag/v1.0.0
