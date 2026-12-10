---
type: Policy
description: Design decisions for Clear Paper, with dates.
tags: [decisions, accessibility]
generated: {by: claude-code, at: 2026-12-09}
---

# Decisions

## 0.3 contract (user decisions 2026-12-09)

These replace the 0.1 and 0.2 rules where they differ.

- 2026-12-09: Clear Paper stays the name. It is a theme on shadcn/ui (React), also applied to Astro Starlight and Basecoat.
- 2026-12-09: Light mode only. `color-scheme: light`, no dark variant, no theme toggle.
- 2026-12-09: Palette uses the exact shadcn variable names, with the contract hex values in `tokens/tokens.json`. Extras: `link`, `link-hover`, `success`, `warning`, `info`, `selection`, `chart-6`. Radius 0.5rem.
- 2026-12-09: Contrast floors: text 4.5:1 (WCAG AA) on its background. Control borders, icons and focus 3:1. `border` is for decorative dividers only; `input` (3.5:1) is the control border.
- 2026-12-09: On accent backgrounds links use `link-hover`, because `link` on accent is only 4.40:1.
- 2026-12-09: Links have no underline at rest and underline on hover and `:focus-visible`. The link colour must be 3:1 against body text (it is 3.12:1).
- 2026-12-09: Focus ring always visible on `:focus-visible`: 2px solid `ring`, 2px offset.
- 2026-12-09: Fonts are Atkinson Hyperlegible Next (text) and Atkinson Hyperlegible Mono (code), self-hosted through `@fontsource-variable`, with Google Fonts as a fallback.
- 2026-12-09: Root size 16px (the kit default). Text-size control with steps 100, 112.5, 125, 137.5 and 150 percent, stored in localStorage key `cp-text-size` and applied by a small external init script before paint.
- 2026-12-09: Compact density (shadcn default sizes). No fixed heights on text containers.
- 2026-12-09: Motion is allowed with tokens: fast 120ms, base 180ms, standard ease cubic-bezier(0.2, 0, 0, 1). All motion stops under `prefers-reduced-motion`. Stylelint allows motion only with these tokens.
- 2026-12-09: Sticky positioning is allowed for the header (only at 64rem and wider) and for table headers. Fixed positioning, `backdrop-filter` and `light-dark()` stay banned.
- 2026-12-09: Dialogs, dropdowns, popovers, sheets, toasts, tooltips, tabs, accordions, carousels, text over images, icon-only buttons and skeletons are allowed, with the low-vision safety net: visible focus, no autoplay, pause controls, solid overlays at 4.5:1, and a tooltip plus `aria-label` on every icon-only button.
- 2026-12-09: Charts use Apache ECharts 6 with the "clear-paper" theme generated to `web/echarts-theme.js` and `.json`: chart-1 to chart-6, text #1A1713, axis #8C8373, split lines #CFC6B4, tooltip on card, 14px labels, 180ms animation.
- 2026-12-09: Editor and terminal themes update to match the new palette. Syntax and ANSI colours stay at 4.5:1 or better on every editor and terminal background.

## Still in force

- No hex or other colour literals in authored CSS. Only generated files hold values.
- Scripts are TypeScript run by Node type stripping, with no build step.
- VS Code Marketplace publishing uses GitHub trusted publishing, so no Marketplace token is stored.

## Replaced

- 2026-12-07: text 7:1 and UI 3:1, no motion, no sticky, 48px targets. Replaced by the 0.3 contract on 2026-12-09.
