---
type: Architecture
description: How one tokens file builds every Clear Paper target.
tags: [architecture, tokens, build]
generated: {by: claude-code, at: 2026-12-07}
---

# Architecture

- `tokens/tokens.json` holds every colour and size.
- `scripts/build.ts` reads it with `scripts/lib/tokens.ts` and writes 23 generated files. Files whose format allows comments carry a "Do not edit" header; JSON and plist outputs (browser manifests, VS Code theme, settings and package.json, Windows Terminal, iTerm colors) and gogh.yml do not.
- Outputs: `web/clear-paper.css` (tokens plus `web/src/components.css`), `tokens/tokens.css`, `tokens/tokens.md`, Tailwind v3 and v4 themes, the VS Code theme, browser themes, terminal schemes and the PowerShell script.
- `scripts/check-contrast.ts` uses `scripts/lib/color.ts` to measure every pair. Text needs 7:1, UI needs 3:1.
- `scripts/audit.ts` audits any page. Tests in `tests/a11y/` serve `web/` with `scripts/serve.ts`.
- CI (`.github/workflows/ci.yml`) runs `npm run check` and `npm run test:a11y` on Node 24. `release.yml` publishes the VS Code extension on tags.
