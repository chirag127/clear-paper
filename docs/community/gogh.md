# Draft: theme: Add Clear Paper

Target: gogh. Submitted 2026-12-08: https://github.com/Gogh-Co/Gogh/pull/582 (open).

## Rules checked

I fetched these from Gogh-Co/Gogh master on 2026-12-07: docs/CONTRIBUTING.md, .github/PULL_REQUEST_TEMPLATE.md, .github/workflows/validate-on-pr.yml, tools/validate/validate_theme_format.py, tools/validate/validate_colors.py and tools/lib/theme_common.py. I also read the reference file themes/Solarized Light.yml.

Rules and how the draft meets them:
- The file must be themes/<name>.yml, and the filename must match name: exactly. The draft is themes/Clear Paper.yml with name: 'Clear Paper'. Pass.
- No underscores in the name. Pass.
- variant: must be 'dark', 'light' or empty, in lowercase. The draft uses 'light'. Pass.
- The name must be unique after slugging. Both the installer slug and the data/ slug are clear-paper. I listed all 1270 entries under themes/ and none use that slug. The nearest names are Clear Light, Clear Dark, Paper, Da One Paper, Papercolor Light and Papercolor Dark, and none collide. Pass.
- All hex values must be uppercase. All 19 values are uppercase. Pass.
- Keys must follow FIELD_ORDER: name, author, author_name, author_url, variant, color_01..16, background, foreground, cursor. The order matches. Pass.
- Foreground/background contrast of 2.5:1 is recommended, not required. #1A1713 on #FAF7F0 is far above that.
- The PR title must start with "theme:", and only files under themes/ may change. The draft adds one file and uses a "theme:" title.
- Gogh has no licence field in the theme format. The draft states the MIT licence in the PR body only.

Checks run in the Clear Paper repo:
- `node scripts/build.ts --check` printed "23 generated files in sync".
- `node scripts/check-contrast.ts` printed "184/184 pairs pass. Lowest text pair: brightBlue on term-selection 7.07:1."

Sources:
- The draft is byte-for-byte terminal/gogh.yml. It comes from gogh() in scripts/build.ts:272-275, with ANSI_ORDER from scripts/lib/tokens.ts:7.
- The browser/ outputs have no place in Gogh, which is a terminal-only project, so they are not part of this contribution.

Defects found: none. Nothing was edited, forked, cloned or opened.

## Pull request body

## Theme PR

### What does this PR do?

This PR adds **Clear Paper**, a light, high-contrast theme on a warm off-white background.

- Background: `#FAF7F0`. Foreground and cursor: `#1A1713`.
- Every ANSI colour (color_01 to color_16) has a contrast of 7:1 or better against the background.
- The theme's own selection colour also meets that floor.
- The colours are generated from the token file of the Clear Paper design system: https://github.com/chirag127/clear-paper
- Author: Chirag Singhal (https://github.com/chirag127).
- Licence: MIT.

### Checklist

- [x] PR title starts with `theme:`
- [x] Only files under `themes/` were changed
- [x] All hex colors are uppercase

## Files

### themes/Clear Paper.yml

```
---
name: 'Clear Paper'
author: 'Chirag Singhal'
author_name: 'Chirag Singhal'
author_url: 'https://github.com/chirag127'
variant: 'light'
color_01: '#1A1713'
color_02: '#891919'
color_03: '#095225'
color_04: '#594300'
color_05: '#0A3C8C'
color_06: '#6B1A63'
color_07: '#004D61'
color_08: '#3D372F'
color_09: '#4A4239'
color_10: '#8B171C'
color_11: '#095227'
color_12: '#5A4300'
color_13: '#13419A'
color_14: '#781E72'
color_15: '#004D62'
color_16: '#26221C'
background: '#FAF7F0'
foreground: '#1A1713'
cursor: '#1A1713'
```

## Commands

- `gh repo fork Gogh-Co/Gogh --clone=true  (run outside C:/ws, for example in $env:TEMP, because everything under repos/ must be a submodule)`
- `cd Gogh && task init`
- `cp "C:/ws/repos/own/public/clear-paper/terminal/gogh.yml" "themes/Clear Paper.yml"`
- `task validate TITLE="theme: Add Clear Paper"`
- `task generate  (optional local preview)`
- `task clean  (removes the generated output so only themes/Clear Paper.yml remains)`
- `git checkout -b theme/clear-paper && git add "themes/Clear Paper.yml" && git commit -m "theme: Add Clear Paper"`
- `git push -u origin theme/clear-paper && gh pr create --repo Gogh-Co/Gogh --title "theme: Add Clear Paper" --body-file <pr_body>`

## To do by hand

- You must fork Gogh-Co/Gogh, add the file, push and open the PR by hand. This task did not allow any of that.
- You must run `task init` and `task validate TITLE="theme: Add Clear Paper"` in the fork. That needs go-task, Python and `pip install -r requirements.txt`. Running `task generate` and then `task clean` is optional. I have not run any of these, because I read the validator source but did not execute it.
- Screenshots: Gogh's bot posts a preview on the PR, so you have nothing to attach. Check that preview after opening the PR.
- Before you open the PR, confirm that the clear-paper repo URL in the PR body is public.
