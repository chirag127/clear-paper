---
type: Reference
description: npm commands and their healthy output, verified 2026-12-07.
tags: [commands, npm]
generated: {by: claude-code, at: 2026-12-07}
---

# Commands

| Command | Healthy output |
| --- | --- |
| `npm run build` | `built 23 files from tokens/tokens.json` (from AGENTS.md, not rerun) |
| `npm run check:generated` | `23 generated files in sync` (verified) |
| `npm run contrast` | `184/184 pairs pass. Lowest text pair: brightBlue on term-selection 7.07:1.` (verified) |
| `npm run typecheck` | no errors, exit 0 (verified) |
| `npm run lint:css` | no output, exit 0 (verified) |
| `npm run test:unit` | `tests 32`, `pass 32`, `fail 0` (verified) |
| `npm run test:a11y` | Playwright passes; needs Chromium installed (not rerun) |
| `npm run check` | typecheck, contrast, check:generated, lint:css, test:unit |
| `npm test` | `check` plus `test:a11y` |
| `npm run audit -- <url-or-file>` | `Audit passed.` |
| `npm run package:vscode` | builds, then writes a `.vsix` to `dist/` |
| `npm run hooks` | sets `core.hooksPath` to `.githooks` |
