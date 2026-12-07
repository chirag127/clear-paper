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
| Tailwind | `web/tailwind.config.mjs` |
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

## Develop

```sh
npm ci
npm run build   # regenerate every file from tokens.json
npm test        # contrast, types, lint, unit and axe tests
npm run hooks   # enable the pre-commit gate
```

See [CHANGELOG.md](CHANGELOG.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT.

## Author

Made by Chirag Singhal ([GitHub](https://github.com/chirag127)). Company: [oriz.in](https://oriz.in).
