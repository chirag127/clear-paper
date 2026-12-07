import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastPairs } from '../../scripts/check-contrast.ts';
import { formatRatio, ratio } from '../../scripts/lib/color.ts';
import { ANSI_ORDER, loadTokens, root } from '../../scripts/lib/tokens.ts';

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
