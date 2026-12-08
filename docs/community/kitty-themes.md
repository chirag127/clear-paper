# Kitty themes: Add Clear Paper to the collection.

Target: kitty-themes (kovidgoyal/kitty-themes). Submitted 2026-12-08: https://github.com/kovidgoyal/kitty-themes/pull/216 (open).

## What it adds

- One file, `themes/Clear_Paper.conf`. It is `terminal/kitty.conf` with the generator comment replaced by the `## name/author/license/blurb` header from `template.conf`.
- `themes.json` is left for the maintainer to regenerate, as in recent merged theme PRs.

## Checks run before submitting

- `kitten __parse_theme_metadata__` (kitty 0.51.1, signature checked) parsed it: light theme, 34 settings, licence MIT.
- `gen-metadata.py` ran cleanly with the file added (468 themes, no duplicate name).
- All 34 settings match `terminal/kitty.conf`. The lowest ANSI contrast on the background is 8.72:1 (`color12`).

## Open item

- No kitty screenshot is attached. The PR body says so.

## Not submitted: Alacritty

alacritty/alacritty-theme does not accept submissions from theme authors, and it needs a screenshot taken in Alacritty with `print_colors.sh`. A local prep exists but was not pushed.
