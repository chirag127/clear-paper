# Draft: Add Clear Paper light theme

Target: iterm2-color-schemes. Submitted 2026-12-08: https://github.com/mbadolato/iTerm2-Color-Schemes/pull/947 (open). It changes only schemes/, licenses.yml and CREDITS.md. Upstream AGENTS.md says CI regenerates the README gallery and screenshots, so neither is included.

## Rules checked

I fetched the upstream rules on 2026-12-07 from these raw files on the master branch: README.md (Contribute and Docker sections, plus the screenshot gallery), yaml/README.md, licenses.yml and CREDITS.md.

What the rules require:

1. An iTerm theme goes in `schemes/<Display Name>.itermcolors`. Use the human-readable name, without slugs or underscores.
2. Formats other than iTerm go in `yaml/<Display Name>.yml`. They use the Gogh-based format, with these optional keys: bold, cursor, cursor_text, selection, selection_text, link and others.
3. Generate the other formats with `python3 tools/gen.py -s "Your Theme Name"`. The WCAG check (`tools/wcag_check.py`) is optional.
4. Make the screenshot with `pushd tools && python3 -m screenshot_gen && popd`.
5. Add an entry to `licenses.yml`, keyed by display name, with `license` (SPDX) and `source`. Validate it with `python3 tools/check_licenses.py`. A missing entry fails CI.
6. The Docker section says to add the theme and its screenshot to `README.md` by hand. Gallery entries look like `### Name`, a blank line, then `![Screenshot](/screenshots/<lowercase-hyphenated>.png)`.
7. A `CREDITS.md` line is optional.

Choices made in this draft:

- I used the `.itermcolors` file as the only source. The local `terminal/gogh.yml` has no selection or cursor_text keys. Upstream the selection colour would then default to the foreground colour, which is wrong, so I did not add a `yaml/` file.
- "Clear Paper" is not in licenses.yml yet. It sorts between "Clear Light" and "Clearsight".
- In the README it goes in the light-themes gallery, between "Clear Light" and "Clearsight Light".

Local checks:

- `node scripts/check-contrast.ts`: 184/184 pairs pass. The lowest is 7.07:1 (brightBlue on the selection colour).
- `node scripts/build.ts --check`: 23 generated files are in sync.
- Every ANSI colour is above gen.py's 1.75:1 minimum, so gen.py should not change any colour [LIKELY].

I found no defects in the generated terminal files. The browser/ files are not relevant to this upstream repo, which only takes terminal colour schemes.

## Pull request body

This PR adds Clear Paper, a light theme with high contrast and a warm paper background.

## Colours

- Background: #FAF7F0
- Foreground: #1A1713
- Selection: #F5E08C
- Link: #0A3C8C

Every ANSI colour (0 to 15) has at least 7:1 contrast against the background, the paper surface (#F1EBDD) and the selection colour. The lowest pair is 7.07:1.

## Changes

- Adds `schemes/Clear Paper.itermcolors`.
- Adds the `licenses.yml` entry: MIT, from https://github.com/chirag127/clear-paper
- Adds the screenshot and a README gallery entry in the light themes section.
- Adds a CREDITS.md line.

The theme is authored by Chirag Singhal (https://github.com/chirag127) and is MIT licensed.

## Files

### schemes/Clear Paper.itermcolors

```
Byte-for-byte copy of C:/ws/repos/own/public/clear-paper/terminal/Clear Paper.itermcolors, the generated file. Copy the file; do not retype it. It contains: Ansi 0-15, Background #FAF7F0, Foreground/Bold/Cursor #1A1713, Cursor Text #FAF7F0, Link #0A3C8C, Selection #F5E08C, Selected Text #1A1713. All colours are in the sRGB colour space.
```

### licenses.yml (insert after the 'Clear Light:' entry, before 'Clearsight:')

```
Clear Paper:
  license: MIT
  source: https://github.com/chirag127/clear-paper
```

### README.md (light-themes gallery, insert after the '### Clear Light' entry, before '### Clearsight Light')

```
### Clear Paper

![Screenshot](/screenshots/clear-paper.png)
```

### CREDITS.md (optional, insert in alphabetical position near other C entries)

```
The Clear Paper theme was created by [Chirag Singhal](https://github.com/chirag127)
```

### screenshots/clear-paper.png

```
Binary file. Generate it upstream with: pushd tools && python3 -m screenshot_gen && popd (see blockers).
```

## Commands

- `gh repo fork mbadolato/iTerm2-Color-Schemes --clone (run outside C:/ws, by hand, only when ready)`
- `cp "C:/ws/repos/own/public/clear-paper/terminal/Clear Paper.itermcolors" "<fork>/schemes/Clear Paper.itermcolors"`
- `cd <fork> && pyenv install && pip install -r requirements.txt`
- `python3 tools/gen.py -s "Clear Paper"`
- `python3 tools/wcag_check.py (optional)`
- `pushd tools && python3 -m screenshot_gen && popd`
- `python3 tools/check_licenses.py`

## To do by hand

- You must fork and clone mbadolato/iTerm2-Color-Schemes yourself, outside C:/ws. This task was not allowed to fork, clone or open a PR.
- You must run the generator in the fork: python3 tools/gen.py -s "Clear Paper". This needs Python, plus pyenv and requirements.txt or Docker generate-all.sh. The upstream README does not say whether to commit the generated files in other formats. Check recent merged theme PRs to see what they include.
- You must generate screenshots/clear-paper.png in the fork with: pushd tools && python3 -m screenshot_gen && popd. Then check that the file name matches the README entry.
- You must run python3 tools/check_licenses.py and confirm it passes.
- Check by hand where the entries go. licenses.yml: after 'Clear Light', before 'Clearsight'. README light gallery: after 'Clear Light', before 'Clearsight Light'. I could not read the last 6,888 characters of README.md or the last 26,821 characters of licenses.yml, so those parts are unchecked.
- Confirm that https://github.com/chirag127/clear-paper is public and contains the MIT LICENSE before submitting. The LICENSE copyright line reads 'Clear Paper contributors', not the author's name.
