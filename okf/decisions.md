---
type: Policy
description: Design decisions evident in Clear Paper code and rules.
tags: [decisions, accessibility]
generated: {by: claude-code, at: 2026-12-07}
---

# Decisions

- One light theme only. No dark mode or toggle.
- Text pairs at 7:1 or better, UI pairs at 3:1 or better, enforced by `npm run contrast`.
- No motion. Stylelint bans animation, transition, sticky or fixed positioning, `backdrop-filter`, `light-dark()` and non-token font values.
- 48px targets. The audit adds its own check because axe only checks 24px.
- Scripts are TypeScript run by Node type stripping, with no build step.
- VS Code Marketplace publishing uses GitHub trusted publishing, so no Marketplace token is stored.
