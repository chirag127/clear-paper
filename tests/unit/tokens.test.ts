import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastPairs } from '../../scripts/check-contrast.ts';
import { formatRatio, ratio } from '../../scripts/lib/color.ts';
import { ANSI_ORDER, loadTokens, root, validateTokens } from '../../scripts/lib/tokens.ts';

const t = loadTokens();

test('contrast formula matches known WCAG values', () => {
  assert.equal(ratio('#000000', '#FFFFFF').toFixed(2), '21.00');
  assert.equal(ratio('#777777', '#FFFFFF').toFixed(2), '4.48');
});

test('ratios are truncated, never rounded up to a pass', () => {
  assert.equal(formatRatio(6.999), '6.99:1');
});

test('every contrast pair passes its floor', () => {
  const failed = contrastPairs(t).filter(p => !p.pass);
  assert.deepEqual(failed.map(p => `${p.fgName} on ${p.bgName}`), []);
});

test('all 16 ANSI colours reach 7:1 on canvas', () => {
  for (const k of ANSI_ORDER) assert.ok(ratio(t.ansi[k], t.color.canvas) >= 7, k);
});

test('checker fails a colour below 7:1', () => {
  const weak = structuredClone(t);
  weak.color['text-muted'] = '#777777';
  assert.ok(contrastPairs(weak).some(p => !p.pass && p.fgName === 'text-muted'));
});

test('tokens.md lists every CSS variable for agents', () => {
  const css = readFileSync(new URL('tokens/tokens.css', root), 'utf8');
  const md = readFileSync(new URL('tokens/tokens.md', root), 'utf8');
  const vars = [...css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map(m => m[1]);
  assert.ok(vars.length > 40);
  assert.deepEqual(vars.filter(v => !md.includes(`\`${v}\``)), []);
});

test('Tailwind v4 theme maps tokens and strips motion, shadow, blur and dark mode', () => {
  const tw = readFileSync(new URL('web/tailwind-theme.css', root), 'utf8');
  assert.match(tw, /@theme inline reference \{/);
  for (const ns of ['color', 'font', 'text', 'leading', 'tracking', 'spacing', 'radius', 'shadow', 'blur', 'animate', 'ease', 'font-weight']) {
    assert.match(tw, new RegExp(`--${ns}-\\*: initial;`), ns);
  }
  for (const k of Object.keys(t.color)) assert.ok(tw.includes(`--color-${k}: var(--color-${k});`), k);
  for (const k of Object.keys(t.space)) assert.ok(tw.includes(`--spacing-${k}: var(--space-${k});`), k);
  assert.doesNotMatch(tw, /#[0-9a-f]{3,8}\b/i);
  assert.match(tw, /@custom-variant dark \(&:not\(&\)\);/);
});

test('generated CSS is light only and has no dark mode', () => {
  const css = readFileSync(new URL('web/clear-paper.css', root), 'utf8');
  assert.match(css, /color-scheme: light;/);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(css, /font-size:\s*\d+px/);
});

test('VS Code theme uses token colours', () => {
  const theme = JSON.parse(readFileSync(new URL('vscode-extension/themes/clear-paper-color-theme.json', root), 'utf8'));
  assert.equal(theme.colors['editor.background'], t.color.canvas);
  assert.equal(theme.colors['terminal.ansiBrightYellow'], t.ansi.brightYellow);
});

test('token validation rejects px sizes, missing keys and unknown groups', () => {
  const bad = (f: (x: any) => void) => { const x = structuredClone(t) as any; f(x); return () => validateTokens(x); };
  assert.throws(bad(x => { x.text.body = '16px'; }), /text.body/);
  assert.throws(bad(x => { delete x.leading.body; }), /leading.body/);
  assert.throws(bad(x => { x.app['editor-font-size'] = 'big'; }), /editor-font-size/);
  assert.throws(bad(x => { x.darkMode = true; }), /darkMode/);
  assert.doesNotThrow(() => validateTokens(structuredClone(t)));
});

test('VS Code inline code has a light background behind dark text', () => {
  const theme = JSON.parse(readFileSync(new URL('vscode-extension/themes/clear-paper-color-theme.json', root), 'utf8'));
  assert.equal(theme.colors['textPreformat.background'], t.color.surface);
  assert.ok(ratio(theme.colors['textPreformat.foreground'], theme.colors['textPreformat.background']) >= 7);
});
