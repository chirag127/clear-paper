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
  'font shorthand with a literal line height': 'p { font: 700 var(--text-body)/1.2 var(--font-body); }',
  'font shorthand with a literal family': 'p { font: 700 var(--text-body)/var(--leading-body) Inter; }',
  animation: 'a { animation: spin 1s linear; }',
  'animation longhand': 'a { animation-name: spin; }',
  transition: 'a { transition: color 120ms linear; }',
  keyframes: '@keyframes spin { to { opacity: 0; } }',
  'sticky header': 'header { position: sticky; top: 0; }',
  'fixed bar': 'footer { position: fixed; bottom: 0; }',
  'backdrop-filter': 'div { backdrop-filter: blur(4px); }',
  'prefixed backdrop-filter': 'div { -webkit-backdrop-filter: blur(4px); }',
  'smooth scrolling': 'html { scroll-behavior: smooth; }',
  'light-dark()': 'p { color: light-dark(var(--color-text), var(--color-canvas)); }',
  'rem font size literal': 'p { font-size: 1.1rem; }',
  'em font size literal': 'p { font-size: 0.9em; }',
  'hex colour': 'p { color: #333333; }',
  'rgb colour': 'p { color: rgb(0 0 0); }',
  'hsl colour': 'p { color: hsl(0 0% 20%); }',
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
  'token font and line height': 'body { font-family: var(--font-body); line-height: var(--leading-body); }',
  'token font shorthand': '.btn { font: 700 var(--text-body)/var(--leading-control) var(--font-body); }',
  'inherited font': 'button { font: inherit; line-height: inherit; font-family: inherit; }',
  'motion reset': '* { animation: none; transition: none; scroll-behavior: auto; }',
  'absolute skip link': '.skip-link { position: absolute; top: -10rem; }',
  'token font size': 'h2 { font-size: var(--text-h2); }',
  'root text size step': 'html[data-text-size="125"] { font-size: 125%; }',
};

for (const [name, code] of Object.entries(GOOD)) {
  test(`shared config allows ${name}`, async () => {
    assert.deepEqual(await warnings(code), [], code);
  });
}
