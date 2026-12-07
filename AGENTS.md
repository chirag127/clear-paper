# Clear Paper repository rules

- Edit colours and sizes only in `tokens/tokens.json`. Edit components only in `web/src/components.css`.
- Never edit generated files. Run `npm run build`, then `npm test`.
- Every text pair must stay at 7:1 or better. Every UI pair at 3:1 or better.
- One light theme. Never add dark mode or a theme toggle.
- Scripts are TypeScript run by Node type stripping (`node scripts/build.ts`).
- Keep personal details, tokens and private notes out of this public repo.
- No motion at all. The shared Stylelint config bans animation, transition,
  sticky or fixed positioning, `backdrop-filter`, `light-dark()`, and font or
  line-height values that are not tokens.

## Commands

| Job | Command | Healthy output ends with |
| --- | --- | --- |
| Build | `npm run build` | `built 23 files from tokens/tokens.json` |
| Lint | `npm run lint:css` | no output, exit 0 |
| Test | `npm test` | `passed`, exit 0 |
| Audit a page | `npm run audit -- <url-or-file>` | `Audit passed.` |

`scripts/audit.ts` runs axe with the WCAG 2.2 AAA tags, a 48px target check,
a text-spacing check and a 320px reflow check. The `clear-paper-audit` skill
calls it.
