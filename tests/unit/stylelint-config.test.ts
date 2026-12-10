import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import stylelint from 'stylelint';
import { root } from '../../scripts/lib/tokens.ts';

// The shared config that every own site extends.
const config = { extends: [fileURLToPath(new URL('stylelint/clear-paper.json', root))] };

async function warnings(code: string): Promise<string[]> {
  const { results } = await stylelint.lint({ code, config });
  return results.flatMap(r => r.warnings.map(w => `${w.rule}: ${w.text}`));
}

const BAD: Record<string, string> = {
  'font-family literal': 'a { font-family: Inter, sans-serif; }',
  'line-height literal': 'p { line-height: 1.5; }',
  'font shorthand with a literal line height': 'p { font: 700 var(--text-body)/1.2 var(--font-text); }',
  'font shorthand with a literal family': 'p { font: 700 var(--text-body)/var(--leading-body) Inter; }',
  'transition with a literal duration': 'a { transition: color 120ms linear; }',
  'transition mixing a token and a literal duration': 'a { transition: color var(--duration-fast), background-color 300ms; }',
  'animation with a literal duration': 'a { animation: spin 1s linear infinite; }',
  'animation with a fractional duration': 'a { animation: spin .5s infinite; }',
  'transition-duration literal': 'a { transition-duration: 200ms; }',
  'animation-duration literal': 'a { animation-duration: 2s; }',
  'transition-timing-function literal': 'a { transition-timing-function: ease-in-out; }',
  'fixed bar': 'footer { position: fixed; bottom: 0; }',
  'backdrop-filter': 'div { backdrop-filter: blur(4px); }',
  'prefixed backdrop-filter': 'div { -webkit-backdrop-filter: blur(4px); }',
  'smooth scrolling': 'html { scroll-behavior: smooth; }',
  'light-dark()': 'p { color: light-dark(var(--foreground), var(--background)); }',
  'rem font size literal': 'p { font-size: 1.1rem; }',
  'em font size literal': 'p { font-size: 0.9em; }',
  'text size step not in the scale': 'html { font-size: 175%; }',
  'hex colour': 'p { color: #333333; }',
  'rgb colour': 'p { color: rgb(0 0 0); }',
  'hsl colour': 'p { color: hsl(0 0% 20%); }',
  'oklch colour': 'p { color: oklch(0.5 0.1 200); }',
  'named colour': 'p { color: gray; }',
  'px font size': 'p { font-size: 14px; }',
  italics: 'p { font-style: italic; }',
  'light weight': 'p { font-weight: 300; }',
  uppercase: 'p { text-transform: uppercase; }',
  'justified text': 'p { text-align: justify; }',
  'outline removed': 'a:focus { outline: none; }',
};

for (const [name, code] of Object.entries(BAD)) {
  test(`shared config rejects ${name}`, async () => {
    assert.notDeepEqual(await warnings(code), [], code);
  });
}

const GOOD: Record<string, string> = {
  'token font and line height': 'body { font-family: var(--font-text); line-height: var(--leading-body); }',
  'token code font': 'code { font-family: var(--font-code); }',
  'token font shorthand': '.btn { font: 600 var(--text-body)/var(--leading-control) var(--font-text); }',
  'inherited font': 'button { font: inherit; line-height: inherit; font-family: inherit; }',
  'token colour variables': 'a { color: var(--link); background: var(--card); border-color: var(--input); }',
  'token transition': 'a { transition: color var(--duration-fast) var(--ease-standard); }',
  'two token transitions': '.btn { transition: background-color var(--duration-fast) var(--ease-standard), color var(--duration-base) var(--ease-standard); }',
  'token animation with keyframes': '@keyframes fade { from { opacity: 0; } to { opacity: 1; } } .toast { animation: fade var(--duration-base) var(--ease-standard); }',
  'token transition longhands': 'a { transition-property: color; transition-duration: var(--duration-base); transition-timing-function: var(--ease-standard); }',
  'reduced motion reset': '@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; animation-delay: 0s !important; transition-duration: 0.01ms !important; transition-delay: 0s !important; scroll-behavior: auto !important; } }',
  'motion off': '* { animation: none; transition: none; scroll-behavior: auto; }',
  'sticky header': '@media (min-width: 64rem) { header { position: sticky; top: 0; } }',
  'absolute skip link': '.skip-link { position: absolute; top: -10rem; }',
  'token font size': 'h2 { font-size: var(--text-h2); }',
  'root text size step': 'html[data-text-size="112.5"] { font-size: 112.5%; }',
  'focus ring': ':focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }',
};

for (const [name, code] of Object.entries(GOOD)) {
  test(`shared config allows ${name}`, async () => {
    assert.deepEqual(await warnings(code), [], code);
  });
}
