# Changelog

## 0.2.1 (2026-12-08)

- Success, warning and error are slightly darker (#095225, #6F3800, #8A1919) so they reach 7:1 on the yellow selection too, not only on the page. The contrast gate now checks status and link colours on the selection.

## 0.2.0 (2026-12-08)

- New: Clear Paper Icons, a light file icon theme. Each file type is a solid colour badge with a bold white label (TS, PY, MD and more), so it reads by text, not colour alone. Coloured folders for src, tests, docs, scripts, config, assets, build and repos. Open folders are outlines, closed folders are solid.
- New: Clear Paper Icons Mono, the same icons in one dark colour.
- Colour theme now sets about 230 more keys: git submodule, renamed and staged files, symbol icons in Outline and suggestions, source control graph, tests, coverage, debug, breakpoints, problems, light bulbs, minimap, merge conflicts, notebooks, terminal command marks, inlay hints, bracket pairs, sticky scroll and status bar items.
- Contrast gate now checks every icon colour (3:1) and every icon label (7:1).

## 0.1.2 (2026-12-08)

- VS Code: inline code in Markdown views (extension pages, README previews, hovers) was dark text on a dark blue box. It now uses the surface colour, 15:1.

## 0.1.1 (2026-12-08)

- Stricter token validation: rem-only sizes, required font and spacing keys, numeric app settings, unknown groups rejected.
- Stylelint tests now cover every floor rule.
- VS Code: unfocused editor selection is now clearly visible; list search matches stay readable on the selected row.
- Terminals: Alacritty search and hint colours, Kitty tab bar and window borders now meet the contrast floors.
- Browser: extension toggle works through activeTab; the page style also resets background images, pseudo-elements and placeholders; userscript skips frames.
- PowerShell: colour block works in 7.x and skips cleanly on older PSReadLine.
- Style guide and CSS published on GitHub Pages. Pinned CDN link documented.
- GitHub Actions moved to Node 24 action versions.

## 0.1.0 (2026-12-07)

- First version. One tokens file builds the web CSS, Tailwind config, VS Code theme, PowerShell colours and terminal schemes.
- Contrast gate: every text pair 7:1 or better, every UI pair 3:1 or better.
- Accessibility tests: axe, 400% zoom reflow, 200% text size, focus ring and 48px target checks.
- Audit script `scripts/audit.ts` (`npm run audit`): axe AAA, 48px targets, text spacing and 320px reflow for any page.
- Shared Stylelint config now requires font, line-height and font shorthand tokens, and bans animation, transition, keyframes, sticky or fixed positioning, smooth scrolling, `backdrop-filter` and `light-dark()`.
- New leading tokens: `--leading-code`, `--leading-control`, `--leading-field`.
- Removed the optional 120ms link and button transition. State changes are instant.
- Build now writes `tokens/tokens.md`, a plain list of every CSS variable for agents.
- Build now writes `web/tailwind-theme.css` for Tailwind v4: `@theme inline reference` maps tokens, resets colour, size, shadow, blur, animation and easing defaults, and turns off the `dark:` variant.
- New `.status` inline component (icon + bold label + colour). Neutral uses text colour, never the link colour.
- `[hidden]` now always hides, including flex components such as `.alert`.
- Shared Stylelint config now also requires `font-size` tokens (root steps 100%, 125%, 150% allowed).
