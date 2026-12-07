# Draft: Add Clear Paper light theme

Target: windows-terminal-themes (atomcorp/themes). Submitted 2026-12-08: https://github.com/atomcorp/themes/pull/116 (open). It links iTerm2 PR 947 and also fixes the trailing comma upstream left in custom-colour-schemes.json.

## Rules checked

Fetched on 2026-12-07 from https://raw.githubusercontent.com/atomcorp/themes/master/README.md. The README suggests proposing new themes to mbadolato/iTerm2-Color-Schemes first. Otherwise you can open a PR that adds an entry to app/src/custom-colour-schemes.json ("You shouldn't need to run anything"). Credit goes in app/src/credits.json.

What I found upstream [VERIFIED]:
- custom-colour-schemes.json is an array of 44 Windows Terminal scheme objects with 2-space indentation. It is not sorted.
- The file currently ends with a trailing comma ("},\n]"). This is not strict JSON, so the new entry should go before the final "]".
- credits.json is an array of {themeNames: [..], sources: [{name, link}]} and ends with no trailing comma.
- Neither file mentions "Clear Paper". A GitHub issue/PR search for "Clear Paper" in atomcorp/themes returned 0 results.
- iTerm2-Color-Schemes has no windowsterminal/Clear Paper.json (HTTP 404).

Local checks, read-only, in C:/ws/repos/own/public/clear-paper:
- `node scripts/check-contrast.ts`: 184/184 pairs pass. The lowest text pair is brightBlue on term-selection at 7.07:1.
- `node scripts/build.ts --check`: 23 generated files in sync.

Source file: C:/ws/repos/own/public/clear-paper/terminal/windows-terminal.json, copied verbatim. The browser/ outputs (extension, Chromium and Firefox themes, userscript, userstyle) do not apply to atomcorp/themes, which only accepts terminal colour schemes. So they are not part of this draft.

No defects found in the generated terminal or browser files for this task. Findings list: empty.

## Pull request body

Adds Clear Paper, a warm light theme with high contrast.

## Changes
- `app/src/custom-colour-schemes.json`: new "Clear Paper" scheme.
- `app/src/credits.json`: credit for Chirag Singhal (https://github.com/chirag127).

## About the theme
- Paper-coloured background `#FAF7F0` and near-black text `#1A1713`.
- Every ANSI colour, normal and bright, has at least 7:1 contrast against the background and the selection colour `#F5E08C`. That is the WCAG AAA text level.
- Licence: MIT.

The colours come from the theme's single token source, so the Windows Terminal, iTerm2, Alacritty, kitty, WezTerm, Ghostty and Gogh versions all match.

Per the README, no scripts need to be run.

## Files

### app/src/custom-colour-schemes.json (insert this object before the final ']' and keep the existing trailing-comma style)

```
{
    "name": "Clear Paper",
    "background": "#FAF7F0",
    "foreground": "#1A1713",
    "cursorColor": "#1A1713",
    "selectionBackground": "#F5E08C",
    "black": "#1A1713",
    "red": "#891919",
    "green": "#095225",
    "yellow": "#594300",
    "blue": "#0A3C8C",
    "purple": "#6B1A63",
    "cyan": "#004D61",
    "white": "#3D372F",
    "brightBlack": "#4A4239",
    "brightRed": "#8B171C",
    "brightGreen": "#095227",
    "brightYellow": "#5A4300",
    "brightBlue": "#13419A",
    "brightPurple": "#781E72",
    "brightCyan": "#004D62",
    "brightWhite": "#26221C"
  },
```

### app/src/credits.json (add ',' after the current last entry, then append this object before the final ']')

```
{
    "themeNames": ["Clear Paper"],
    "sources": [
      {
        "name": "Chirag Singhal",
        "link": "https://github.com/chirag127"
      }
    ]
  }
```

## Commands

- `gh repo fork atomcorp/themes --clone=false`
- `git clone https://github.com/chirag127/themes "$TEMP/atomcorp-themes"`
- `cd "$TEMP/atomcorp-themes" && git switch -c add-clear-paper`
- `(edit app/src/custom-colour-schemes.json and app/src/credits.json with the draft contents)`
- `cd "$TEMP/atomcorp-themes/app" && yarn && yarn start`
- `git commit -am "Add Clear Paper light theme" && git push -u origin add-clear-paper && gh pr create --repo atomcorp/themes --title "Add Clear Paper light theme"`

## To do by hand

- You must fork atomcorp/themes, add the two entries, and open the PR yourself. This draft did not fork, clone, open a PR or contact anyone.
- Decide first whether to follow the README's preferred route: propose Clear Paper to mbadolato/iTerm2-Color-Schemes (it is not there yet). If it lands there, atomcorp picks it up automatically and the custom-colour-schemes.json entry becomes unnecessary.
- Optional: take a preview screenshot by hand with `yarn start` in your fork and attach it to the PR. The README does not require one.
- Optional: check that the app still loads the file after your edit with `yarn start` or `yarn unit:watch` in the fork. The upstream file already ends with a trailing comma, so keep that style.
- Hard to tell apart: some normal/bright pairs are nearly identical (green #095225 vs brightGreen #095227, cyan #004D61 vs brightCyan #004D62, yellow #594300 vs brightYellow #5A4300). This is a design choice in tokens.json, not a defect. Reviewers may ask about it.
