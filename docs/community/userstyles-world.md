# Draft: DRAFT: Clear Paper UserCSS listing for userstyles.world (not submitted)

Target: userstyles-world. Published 2026-12-08: https://userstyles.world/style/31952/clear-paper (imported from the raw GitHub URL, category global, mirrors source code updates, notes from the draft below).

## Rules checked

I checked these sources on 2026-12-07.

[VERIFIED] UserStyles.world content guidelines (https://userstyles.world/docs/content-guidelines, last updated 2021-08-07):
- Post UserCSS styles only.
- Screenshots should show the style while it is installed, and must be safe for work.
- No discriminatory styles.
- Do not repost other people's work unless its licence allows it.
- The guidelines set no licence rule for your own work.

[VERIFIED] UserStyles.world FAQ (https://userstyles.world/docs/faq):
- A UserStyle metadata header is required.
- New styles must use @-moz-document sections.
- The site overrides @updateURL.
- Category should be the site's domain (drop .com and .org).
- To mirror source updates, tick "Mirror source code updates" and bump @version for each update.

[VERIFIED] Add-style form and model (github.com/userstyles-world/userstyles.world, dev branch, web/views/style/add.tmpl and models/style.go):
- Name is required, 50 characters max.
- Description is required, 160 characters max, plain text.
- Notes are optional, Markdown, 50000 characters max.
- Homepage is an optional URL.
- Preview image is a URL or an upload, in jpg, jpeg, png, webp or avif.
- If License is left empty, the style is listed as "No License".
- Category is required, 255 characters max.
- Code is limited to 10,000,000 characters in the model. The changelog mentions a 100k limit for large styles, so it may still apply. Our file is about 2.6k characters.

[VERIFIED] Stylus "Writing UserCSS" wiki (https://github.com/openstyles/stylus/wiki/Writing-UserCSS):
- @name, @namespace and @version are required. @license is strongly advised.
- @author order is "name <email> (url)".
- @supportURL is shown as the Feedback link.

Checks I ran in the repo:
- `node scripts/build.ts --check` reported "23 generated files in sync".
- `node scripts/check-contrast.ts` reported "184/184 pairs pass", with the lowest text pair at 7.07:1.

Defects in the generated userstyle: none. It sets no px font sizes, no italics and no motion. It declares only color-scheme: light. The focus ring is a 3px #1A1713 outline plus a 6px #FFD21F halo.

Gap: the generated header has no @author and no @supportURL.

[LIKELY] The usual category on UserStyles.world for styles that apply to every site is "global". The FAQ only describes domain names.

## Pull request body

This is a draft only. I did not fork, clone, open a PR or contact anyone. I created, edited and formatted no files.

What the draft contains:
- The UserCSS file. It copies the code from browser/userstyle/clear-paper.user.css byte for byte. The only change is two added header lines: @author (Chirag Singhal, https://github.com/chirag127) and @supportURL (the GitHub issues page).
- The values for the add-style form: name, description, homepage, licence MIT, category "global", and Notes in Markdown.

Only UserCSS can be posted on UserStyles.world. So the terminal themes and the other browser themes are not uploaded. The Notes link to them instead.

Checks:
- `node scripts/build.ts --check` reported "23 generated files in sync".
- `node scripts/check-contrast.ts` reported "184/184 pairs pass".

Status: NEEDS INPUT. See the blockers.

## Files

### DRAFT (not written to disk) userstyles-world/clear-paper.user.css

```
/* ==UserStyle==
@name           Clear Paper
@namespace      github.com/chirag127/clear-paper
@version        0.1.0
@description    Light, high-contrast reading style. Turn it off per site in Stylus.
@author         Chirag Singhal (https://github.com/chirag127)
@license        MIT
@homepageURL    https://github.com/chirag127/clear-paper
@supportURL     https://github.com/chirag127/clear-paper/issues
@preprocessor   default
==/UserStyle== */
/* Generated from tokens/tokens.json by npm run build. Do not edit. */
@-moz-document regexp("https?://.*") {
  html { color-scheme: light !important; background: #FAF7F0 !important; }
  body { background: #FAF7F0 !important; color: #1A1713 !important; line-height: 1.7 !important; }
  body *:not(img, video, svg, svg *, canvas, picture, iframe, embed, object) {
    background-color: transparent !important;
    color: #1A1713 !important;
    border-color: #5C5346 !important;
    text-shadow: none !important;
    font-style: normal !important;
    letter-spacing: 0.02em !important;
  }
  body :is(p, li, dd, dt, td, th, label, blockquote, h1, h2, h3, h4, h5, h6, a, span, div, button, input, textarea, select) { font-family: "Atkinson Hyperlegible", "Noto Sans Devanagari", "Noto Sans Oriya", Verdana, system-ui, sans-serif !important; }
  body :is(code, kbd, samp, pre, pre *) { font-family: "Atkinson Hyperlegible Mono", ui-monospace, "Cascadia Mono", Consolas, monospace !important; background-color: #F1EBDD !important; }
  body :is(p, li, dd, blockquote) { line-height: 1.7 !important; }
  body :is(em, i, cite) { font-weight: 700 !important; }
  body :is(input, textarea, select) { background-color: #FFFDF8 !important; border: 2px solid #5C5346 !important; }
  body :is(button, [role="button"], input[type="submit"], input[type="button"]) { border: 2px solid #5C5346 !important; }
  body a, body a * { color: #0A3C8C !important; text-decoration: underline !important; text-decoration-thickness: 2px !important; text-underline-offset: 3px !important; }
  body a:visited, body a:visited * { color: #5A2A82 !important; }
  :focus-visible { outline: 3px solid #1A1713 !important; outline-offset: 3px !important; box-shadow: 0 0 0 6px #FFD21F !important; }
  ::selection { background: #0A3C8C !important; color: #FFFFFF !important; }
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
```

### DRAFT (not written to disk) userstyles-world/add-style-form.md

```
# UserStyles.world add-style form values

Name (50 characters max):
Clear Paper

Description (160 characters max, plain text):
Light, high-contrast reading style for any website. Warm paper background, dark text, underlined links and a clear focus ring.

Homepage:
https://github.com/chirag127/clear-paper

License:
MIT

Category:
global

Preview image:
Upload a PNG of a real website with the style turned on. See blockers.

Source code:
Paste userstyles-world/clear-paper.user.css. Or import it from
https://raw.githubusercontent.com/chirag127/clear-paper/main/browser/userstyle/clear-paper.user.css
and tick "Mirror source code updates".

Notes (Markdown):

## What it does

- Warm paper background (#FAF7F0) with near-black text (#1A1713).
- Every text colour pair is 7:1 contrast or better.
- Links are always underlined. Visited links are purple.
- Clear focus ring: a dark outline with a yellow halo.
- Turns off text shadows, italics, animations and transitions.
- Uses Atkinson Hyperlegible when it is installed. Otherwise it falls back to Verdana or the system font.
- One light theme only.

## How to use

It applies to every http and https site. To turn it off for one site, use Stylus's per-site exclusion.

## Same palette for other apps

The project has matching themes, all built from one token file:

- Terminals: Windows Terminal, Alacritty, Kitty, WezTerm, Ghostty, iTerm2 and Gogh.
- Browsers: a Chromium theme, a Firefox theme, a userscript and an extension.

See https://github.com/chirag127/clear-paper.

## Feedback

https://github.com/chirag127/clear-paper/issues

## Licence

MIT. Copyright Chirag Singhal.
```

## Commands


## To do by hand

- Add the header lines in the generator. scripts/build.ts lines 463-471 (function userstyle()) write the header without @author or @supportURL. Add '@author Chirag Singhal (https://github.com/chirag127)' and '@supportURL https://github.com/chirag127/clear-paper/issues' there. Then run npm run build and npm test. Until then, the generated file and the draft do not match, and imports or mirroring will drop the author.
- Take a screenshot by hand. You need a PNG of a real website with the style installed in Stylus. The guidelines say screenshots should show the style while it is installed. The existing docs/screenshots/style-guide.png shows the style guide, not a site with the userstyle on, so it does not qualify. Use a safe-for-work page. Allowed formats are jpg, png, webp and avif.
- Publish first. To import from the raw GitHub URL or mirror it, the userstyle (with the new header lines) must already be pushed to main on github.com/chirag127/clear-paper.
- Log in and submit by hand. You need a UserStyles.world account. Log in, fill in the add-style form from add-style-form.md, and tick 'Mirror source code updates' if you want it. Bump @version for every later update. The site overrides @updateURL.
- Confirm the category. I filled in 'global' [LIKELY]. The FAQ only describes domain names, so please check this choice.
