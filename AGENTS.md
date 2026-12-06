# Clear Paper repository rules

- Edit colours and sizes only in `tokens/tokens.json`. Edit components only in `web/src/components.css`.
- Never edit generated files. Run `npm run build`, then `npm test`.
- Every text pair must stay at 7:1 or better. Every UI pair at 3:1 or better.
- One light theme. Never add dark mode or a theme toggle.
- Scripts are TypeScript run by Node type stripping (`node scripts/build.ts`).
- Keep personal details, tokens and private notes out of this public repo.
