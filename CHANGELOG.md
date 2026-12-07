# Changelog

## 0.1.0 (unreleased)

- First version. One tokens file builds the web CSS, Tailwind config, VS Code theme, PowerShell colours and terminal schemes.
- Contrast gate: every text pair 7:1 or better, every UI pair 3:1 or better.
- Accessibility tests: axe, 400% zoom reflow, 200% text size, focus ring and 48px target checks.
- Audit script `scripts/audit.ts` (`npm run audit`): axe AAA, 48px targets, text spacing and 320px reflow for any page.
- Shared Stylelint config now requires font, line-height and font shorthand tokens, and bans animation, transition, keyframes, sticky or fixed positioning, smooth scrolling, `backdrop-filter` and `light-dark()`.
- New leading tokens: `--leading-code`, `--leading-control`, `--leading-field`.
- Removed the optional 120ms link and button transition. State changes are instant.
- Build now writes `tokens/tokens.md`, a plain list of every CSS variable for agents.
