---
okf_version: "0.3"
title: Clear Paper knowledge
description: Durable notes for the Clear Paper design system.
license: MIT
---

# Clear Paper knowledge

- [Architecture](architecture.md)
- [Commands](commands.md)
- [Decisions](decisions.md)

- Source of truth: `tokens/tokens.json`. Build: `scripts/build.ts`. Gate: `scripts/check-contrast.ts`.
- Status colours and ANSI colours were darkened from the first draft so they pass 7:1 on canvas, surface and the terminal selection colour.
- Audit: `scripts/audit.ts`. axe needs the `wcag2aaa` tag to run `color-contrast-enhanced` (7:1), and its `target-size` rule only checks 24px, so the script adds its own 48px check. Fixtures in `tests/fixtures/audit/` each fail exactly one check.
- `tokens/tokens.md` is generated for agents. Claude Code skills `clear-paper`, `clear-paper-audit` and `clear-paper-extension` (in the user's skills folder) read it and the audit script.
- Motion was removed entirely (2026-12-07), including the optional 120ms transition, to match the no-animation rule.
- Tailwind v4 theme (`web/tailwind-theme.css`) was checked against Tailwind 4.3.3 by compiling it: token utilities exist, default palette, shadow, blur, animate, ease and spacing steps are gone, and `dark:` compiles to a selector that never matches. Utilities not driven by the theme (`transition`, `sticky`, `fixed`, `italic`, `uppercase`) still exist; Stylelint cannot see them in HTML classes.
- Skill eval (2026-12-07): the three cookbook prompts built with the `clear-paper` skill all passed the audit and Stylelint in one round (UX scores 7.5 to 8). Gaps found were state handling, dead links, status colour and inline styles; the skill now covers them.
