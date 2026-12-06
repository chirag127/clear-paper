# Contributing

1. Change colours or sizes only in `tokens/tokens.json`.
2. Change components only in `web/src/components.css`.
3. Run `npm run build`.
4. Run `npm test`. It must pass.
5. Do not edit generated files by hand. `npm run check` fails if they are stale.

Rules:

- One light theme. No dark mode.
- Text colours need 7:1 or better on every background they appear on.
- No italics, no light weights, no px font sizes, no colour-only meaning.
- Enable the pre-commit hook once with `npm run hooks`.
