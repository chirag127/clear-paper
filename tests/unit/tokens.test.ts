import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { contrastPairs, LINK, TEXT, UI } from '../../scripts/check-contrast.ts';
import { formatRatio, ratio } from '../../scripts/lib/color.ts';
import { ANSI_ORDER, CHART_KEYS, COLOR_KEYS, loadTokens, root, validateTokens } from '../../scripts/lib/tokens.ts';

const t = loadTokens();
const read = (rel: string): string => readFileSync(new URL(rel, root), 'utf8');

// The locked 0.3 contract palette (user decision 2026-12-09).
const CONTRACT: Record<string, string> = {
  background: '#FAF7F0', foreground: '#1A1713', card: '#FFFDF8', 'card-foreground': '#1A1713',
  popover: '#FFFDF8', 'popover-foreground': '#1A1713', primary: '#2F5FD0', 'primary-foreground': '#FFFFFF',
  secondary: '#F1EBDD', 'secondary-foreground': '#1A1713', muted: '#F1EBDD', 'muted-foreground': '#4E473D',
  accent: '#E9E1D0', 'accent-foreground': '#1A1713', destructive: '#A11D1D', 'destructive-foreground': '#FFFFFF',
  border: '#CFC6B4', input: '#8C8373', ring: '#1F45A8', link: '#2F5FD0', 'link-hover': '#1F45A8',
  success: '#1E6B3A', warning: '#8A4A00', info: '#0B5D7A', selection: '#F5E08C',
  'chart-1': '#2F5FD0', 'chart-2': '#C2410C', 'chart-3': '#15803D', 'chart-4': '#7E22CE', 'chart-5': '#B45309', 'chart-6': '#0E7490',
  sidebar: '#F1EBDD', 'sidebar-foreground': '#1A1713', 'sidebar-primary': '#2F5FD0', 'sidebar-primary-foreground': '#FFFFFF',
  'sidebar-accent': '#E9E1D0', 'sidebar-accent-foreground': '#1A1713', 'sidebar-border': '#CFC6B4', 'sidebar-ring': '#1F45A8',
};

test('palette matches the 0.3 contract exactly', () => {
  assert.deepEqual(t.color, CONTRACT);
  assert.equal(t.radius, '0.5rem');
});

test('contract floors: text 4.5, link vs body 3, UI 3', () => {
  assert.equal(TEXT, 4.5);
  assert.equal(LINK, 3);
  assert.equal(UI, 3);
});

test('contrast formula matches known WCAG values', () => {
  assert.equal(ratio('#000000', '#FFFFFF').toFixed(2), '21.00');
  assert.equal(ratio('#777777', '#FFFFFF').toFixed(2), '4.48');
});

test('ratios are truncated, never rounded up to a pass', () => {
  assert.equal(formatRatio(4.499), '4.49:1');
});

test('every contrast pair passes its floor', () => {
  const failed = contrastPairs(t).filter(p => !p.pass);
  assert.deepEqual(failed.map(p => `${p.fgName} on ${p.bgName}`), []);
});

test('link colour is 3:1 or better against body text', () => {
  const pair = contrastPairs(t).find(p => p.group === 'Link vs body text');
  assert.ok(pair, 'the gate checks link against foreground');
  assert.equal(pair.min, 3);
  assert.ok(pair.ratio >= 3, formatRatio(pair.ratio));
});

test('link on accent is below 4.5, so the gate checks link-hover on accent instead', () => {
  assert.ok(ratio(t.color.link, t.color.accent) < 4.5);
  const pairs = contrastPairs(t).filter(p => p.group === 'Web text' && p.bgName === 'accent');
  assert.ok(!pairs.some(p => p.fgName === 'link'));
  assert.ok(pairs.some(p => p.fgName === 'link-hover' && p.pass));
});

test('control borders, focus ring and chart colours reach 3:1 on the background', () => {
  for (const k of ['input', 'ring', ...CHART_KEYS] as const) assert.ok(ratio(t.color[k], t.color.background) >= 3, k);
});

test('all 16 ANSI colours reach 4.5:1 on background, surface and selection', () => {
  for (const k of ANSI_ORDER) {
    for (const bg of [t.color.background, t.color.secondary, t.color.selection]) assert.ok(ratio(t.ansi[k], bg) >= 4.5, `${k} on ${bg}`);
  }
});

test('every syntax colour reaches 4.5:1 on every editor background', () => {
  const bgs = [t.color.background, t.color.secondary, t.color.card, t.color.selection, ...Object.values(t.editor)];
  for (const [k, v] of Object.entries(t.syntax)) for (const bg of bgs) assert.ok(ratio(v, bg) >= 4.5, `${k} on ${bg}`);
});

test('checker fails a text colour below 4.5:1', () => {
  const weak = structuredClone(t);
  weak.color['muted-foreground'] = '#8C8373';
  assert.ok(contrastPairs(weak).some(p => !p.pass && p.fgName === 'muted-foreground'));
});

test('checker fails a link too close to body text', () => {
  const weak = structuredClone(t);
  weak.color.link = '#3A3A3A';
  assert.ok(contrastPairs(weak).some(p => !p.pass && p.group === 'Link vs body text'));
});

test('checker fails a control border below 3:1', () => {
  const weak = structuredClone(t);
  weak.color.input = '#CFC6B4';
  assert.ok(contrastPairs(weak).some(p => !p.pass && p.fgName === 'input'));
});

test('motion, font and text-size tokens match the contract', () => {
  assert.deepEqual(t.motion, { 'duration-fast': '120ms', 'duration-base': '180ms', 'ease-standard': 'cubic-bezier(0.2, 0, 0, 1)' });
  assert.deepEqual(t['text-size'], { steps: ['100%', '112.5%', '125%', '137.5%', '150%'], default: '100%', 'storage-key': 'cp-text-size' });
  assert.match(t.font.sans, /^"Atkinson Hyperlegible Next Variable", "Atkinson Hyperlegible Next"/);
  assert.match(t.font.mono, /^"Atkinson Hyperlegible Mono Variable", "Atkinson Hyperlegible Mono"/);
});

test('tokens.md lists every CSS variable for agents', () => {
  const css = read('tokens/tokens.css');
  const md = read('tokens/tokens.md');
  const vars = [...css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map(m => m[1]);
  assert.ok(vars.length > 40);
  assert.deepEqual(vars.filter(v => !md.includes(`\`${v}\``)), []);
});

const WEB_THEMES = ['web/clear-paper.css', 'web/shadcn-theme.css', 'web/starlight-theme.css', 'web/basecoat-theme.css'];

test('every web theme is light only and stops motion under reduced motion', () => {
  for (const f of WEB_THEMES) {
    const css = read(f);
    assert.match(css, /color-scheme: light;/, f);
    assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/, f);
    assert.doesNotMatch(css, /font-size:\s*\d+px/, f);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration: 0\.01ms !important;/, f);
    assert.match(css, /::selection \{\n\s*background-color: var\(--selection\);/, f);
    assert.match(css, /:focus-visible \{\n\s*outline: 2px solid var\(--ring\);\n\s*outline-offset: 2px;/, f);
  }
});

test('shadcn theme uses the exact shadcn names and no dark block', () => {
  const css = read('web/shadcn-theme.css');
  for (const k of COLOR_KEYS) {
    assert.ok(css.includes(`  --${k}: ${t.color[k]};`), `:root --${k}`);
    assert.ok(css.includes(`  --color-${k}: var(--${k});`), `@theme --color-${k}`);
  }
  assert.match(css, /@theme inline \{/);
  assert.match(css, /--radius: 0\.5rem;/);
  assert.match(css, /--radius-sm: calc\(var\(--radius\) \* 0\.6\);/);
  assert.match(css, /--font-sans: var\(--font-text\);/);
  assert.match(css, /--font-mono: var\(--font-code\);/);
  assert.match(css, /--duration-fast: 120ms;/);
  assert.match(css, /--ease-standard: cubic-bezier\(0\.2, 0, 0, 1\);/);
  assert.doesNotMatch(css, /\.dark\b/);
});

test('links have no underline at rest and underline on hover and focus', () => {
  for (const f of ['web/shadcn-theme.css', 'web/clear-paper.css', 'web/basecoat-theme.css', 'web/starlight-theme.css']) {
    const css = read(f);
    assert.match(css, /text-decoration: none;/, f);
    assert.match(css, /:hover,\n\s*[^\n]*:focus-visible \{\n\s*color: var\(--[a-z-]+\);\n\s*text-decoration: underline;/, f);
  }
});

test('text-size steps are generated for every step', () => {
  for (const f of ['web/clear-paper.css', 'web/shadcn-theme.css']) {
    const css = read(f);
    for (const s of t['text-size'].steps) assert.ok(css.includes(`html[data-text-size="${s.replace('%', '')}"] {`) && css.includes(`font-size: ${s};`), `${f} ${s}`);
  }
});

test('Starlight theme maps the palette', () => {
  const css = read('web/starlight-theme.css');
  assert.ok(css.includes(`--sl-color-bg: ${t.color.background};`));
  assert.ok(css.includes(`--sl-color-text: ${t.color.foreground};`));
  assert.ok(css.includes(`--sl-color-text-accent: ${t.color.link};`));
  assert.ok(css.includes(`--sl-color-gray-3: ${t.color['muted-foreground']};`));
  assert.match(css, /--sl-font: "Atkinson Hyperlegible Next Variable"/);
  assert.match(css, /--sl-font-mono: "Atkinson Hyperlegible Mono Variable"/);
});

test('Basecoat theme keeps .dark on the light values', () => {
  const css = read('web/basecoat-theme.css');
  assert.match(css, /^:root,\n\.dark \{/m);
  for (const k of COLOR_KEYS) assert.ok(css.includes(`  --${k}: ${t.color[k]};`), k);
});

test('ECharts theme follows the contract', async () => {
  const json = JSON.parse(read('web/echarts-theme.json'));
  assert.deepEqual(json.color, CHART_KEYS.map(k => t.color[k]));
  assert.equal(json.textStyle.color, '#1A1713');
  assert.equal(json.textStyle.fontSize, 14);
  assert.equal(json.categoryAxis.axisLine.lineStyle.color, '#8C8373');
  assert.equal(json.valueAxis.splitLine.lineStyle.color[0], '#CFC6B4');
  assert.equal(json.tooltip.backgroundColor, t.color.card);
  assert.equal(json.categoryAxis.axisLabel.fontSize, 14);
  assert.equal(json.animation, true);
  assert.equal(json.animationDuration, 180);
  const mod = await import(new URL('web/echarts-theme.js', root).href);
  assert.equal(mod.name, 'clear-paper');
  assert.deepEqual(mod.theme, json);
  const calls: unknown[][] = [];
  mod.registerClearPaperTheme({ registerTheme: (...args: unknown[]) => calls.push(args) });
  assert.deepEqual(calls, [['clear-paper', json]]);
});

test('Tailwind v4 theme maps tokens and turns off dark mode', () => {
  const tw = read('web/tailwind-theme.css');
  assert.match(tw, /@theme inline reference \{/);
  for (const k of Object.keys(t.color)) assert.ok(tw.includes(`--color-${k}: var(--${k});`), k);
  for (const k of Object.keys(t.space)) assert.ok(tw.includes(`--spacing-${k}: var(--space-${k});`), k);
  assert.doesNotMatch(tw, /#[0-9a-f]{3,8}\b/i);
  assert.match(tw, /@custom-variant dark \(&:not\(&\)\);/);
});

test('VS Code theme uses token colours', () => {
  const theme = JSON.parse(read('vscode-extension/themes/clear-paper-color-theme.json'));
  assert.equal(theme.colors['editor.background'], t.color.background);
  assert.equal(theme.colors['editor.foreground'], t.color.foreground);
  assert.equal(theme.colors['terminal.ansiBrightYellow'], t.ansi.brightYellow);
});

test('VS Code inline code has a light background behind dark text', () => {
  const theme = JSON.parse(read('vscode-extension/themes/clear-paper-color-theme.json'));
  assert.equal(theme.colors['textPreformat.background'], t.color.secondary);
  assert.ok(ratio(theme.colors['textPreformat.foreground'], theme.colors['textPreformat.background']) >= 4.5);
});

test('token validation rejects px sizes, bad motion, missing keys and unknown groups', () => {
  const bad = (f: (x: any) => void) => { const x = structuredClone(t) as any; f(x); return () => validateTokens(x); };
  assert.throws(bad(x => { x.text.body = '16px'; }), /text.body/);
  assert.throws(bad(x => { delete x.leading.body; }), /leading.body/);
  assert.throws(bad(x => { x.app['editor-font-size'] = 'big'; }), /editor-font-size/);
  assert.throws(bad(x => { x.motion['duration-fast'] = '0.12s'; }), /duration-fast/);
  assert.throws(bad(x => { x['text-size'].default = '90%'; }), /text-size.default/);
  assert.throws(bad(x => { x.color.canvas = '#FFFFFF'; }), /color.canvas/);
  assert.throws(bad(x => { x.darkMode = true; }), /darkMode/);
  assert.doesNotThrow(() => validateTokens(structuredClone(t)));
});
