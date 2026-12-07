# Clear Paper

Clear Paper is a light, high-contrast design system.
One file, `tokens/tokens.json`, builds every target.

![Style guide](docs/screenshots/style-guide.png)

## What it targets

- Text colours measured at 7:1 or better (WCAG AAA text contrast) on every background they use.
- Borders and UI parts at 3:1 or better.
- One light theme. No dark mode.
- Large text in rem, 48px targets, visible focus ring, no motion by default.

This is a contrast target, not a claim that it suits every reader.
The full measured table is in [docs/contrast.md](docs/contrast.md).

## Targets

| Target | File |
| --- | --- |
| Web CSS | `web/clear-paper.css` |
| Tailwind v3 config | `web/tailwind.config.mjs` |
| Tailwind v4 theme | `web/tailwind-theme.css` |
| CSS variables | `tokens/tokens.css` |
| VS Code extension | `vscode-extension/` |
| Chromium browser theme (Chrome, Edge, Brave, Vivaldi, Opera) | `browser/chromium-theme/` |
| Firefox theme | `browser/firefox-theme/` |
| Browser extension (Chromium) | `browser/browser-extension/` |
| Userscript (Tampermonkey, Violentmonkey) | `browser/userscript/` |
| Userstyle (Stylus) | `browser/userstyle/` |
| Windows Terminal | `terminal/windows-terminal.json` |
| iTerm2 | `terminal/Clear Paper.itermcolors` |
| Alacritty, Kitty, WezTerm, Ghostty, Gogh | `terminal/` |
| PowerShell | `powershell/clear-paper.ps1` |

## Install

- Web: link `clear-paper.css` and the fonts. See `web/style-guide.html`.
- VS Code: install the `.vsix`, then pick "Clear Paper" in Color Theme.
- Chromium browsers: open the extensions page, turn on Developer mode, choose Load unpacked, pick `browser/chromium-theme/`.
- Firefox: open `about:debugging`, This Firefox, Load Temporary Add-on, pick `browser/firefox-theme/manifest.json`.
- Windows Terminal: add the scheme JSON to `schemes` in settings.json.
- PowerShell: dot-source `clear-paper.ps1` from your profile.

## Publish a release

The VS Code extension ID is `chirag127.clear-paper`.

### One-time setup

Microsoft retired global personal access tokens on 2026-12-01.
This repo publishes to the VS Code Marketplace with GitHub Actions trusted publishing, so no Marketplace token is stored anywhere.

1. Sign in at https://marketplace.visualstudio.com/manage with a personal Microsoft account.
2. Create a publisher with ID `chirag127` and display name `Chirag Singhal`. The ID can never change.
3. On the publisher page, open Trusted Publishing and add a policy:
   owner `chirag127`, repository `clear-paper`, workflow `release.yml`, environment `release`.
4. In GitHub, create an environment named `release` (Settings, Environments).
5. For Open VSX, sign in at https://open-vsx.org with GitHub.
   Link an eclipse.org account with the same GitHub name and accept the publisher agreement.
   Create an access token in Settings, Access Tokens, and add it as the GitHub secret `OVSX_PAT`.
   Run `npx ovsx create-namespace chirag127 -p <token>` if the namespace is not yours yet.

Never put a token in a file or a commit.

### Each release

1. Change `version` in `tokens/tokens.json` and `package.json`.
2. Add the changes to `CHANGELOG.md`.
3. Run `npm run build`, then `npm test`. Every check must pass.
4. Re-check contrast for any colour you changed: `npm run contrast`.
5. Commit, then tag: `git tag v0.1.0` and `git push --tags`.
6. CI tests, packages, publishes to both registries when the secrets exist, and makes a GitHub release.

### Manual publish

```sh
cd vscode-extension
npx vsce package --out ../dist/clear-paper.vsix
npx vsce publish --packagePath ../dist/clear-paper.vsix   # needs vsce login or --azure-credential
npx ovsx publish ../dist/clear-paper.vsix -p <token>
code --install-extension chirag127.clear-paper
```

### Verified publisher (blue tick)

On the Marketplace publisher page, open Details and add a domain you own over HTTPS.
Add the DNS TXT record it shows, then select Verify.
The domain and at least one extension may need to be about six months old.

## Launch checklist for every site

- All text at 7:1 contrast or better.
- Works at 200% text size and 400% zoom with no sideways scroll.
- The whole task works by keyboard, and the focus ring is always visible.
- Tested with a screen reader (NVDA, VoiceOver or TalkBack).
- axe and Lighthouse accessibility report zero issues.
- No placeholder-only labels, colour-only meaning, autoplay or flashing.
- Checked on a real phone in daylight.
- Hindi and Odia text uses the right fonts, if present.

## Suggested Windows display settings

- Display scale 150% (Settings, System, Display).
- Text size 125% to 150% (Settings, Accessibility, Text size).
- Mouse pointer size 3 to 5, black or yellow (Accessibility, Mouse pointer and touch).
- Text cursor indicator on, thickness 3 or more (Accessibility, Text cursor).
- Animation and transparency effects off (Accessibility, Visual effects).
- Night light off while working. Light mode on. Avoid Windows contrast themes, which override Clear Paper.

## Develop

```sh
npm ci
npm run build   # regenerate every file from tokens.json
npm test        # contrast, types, lint, unit and axe tests
npm run audit -- path/to/page.html   # axe AAA, 48px targets, text spacing, 320px reflow
npm run hooks   # enable the pre-commit gate
```

Requires Node 24 (CI version) for TypeScript type stripping.
Edit colours only in `tokens/tokens.json` and components only in `web/src/components.css`.

## Project layout

| Path | Role |
| --- | --- |
| `tokens/tokens.json` | Single source of truth |
| `scripts/build.ts` | Generates 23 files; `--check` verifies sync |
| `scripts/check-contrast.ts` | 7:1 text and 3:1 UI gate |
| `scripts/audit.ts` | Page audit (axe AAA, 48px, spacing, reflow) |
| `scripts/serve.ts` | Static server for Playwright tests |
| `web/src/components.css` | Hand-written components |
| `stylelint/clear-paper.json` | Shared Stylelint config (no motion) |
| `tests/unit/`, `tests/a11y/` | Node tests and Playwright axe tests |
| `okf/` | Durable knowledge notes |

See [CHANGELOG.md](CHANGELOG.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT.

## Author

Made by Chirag Singhal ([GitHub](https://github.com/chirag127)). Company: [oriz.in](https://oriz.in).
