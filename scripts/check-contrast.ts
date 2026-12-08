// Contrast gate. Fails on any text pair below 7:1 or any UI pair below 3:1.
// Usage: node scripts/check-contrast.ts [--markdown]
import { fileURLToPath } from 'node:url';
import { formatRatio, type Hex, ratio } from './lib/color.ts';
import { ANSI_ORDER, type ColorName, loadTokens, type Tokens } from './lib/tokens.ts';
import { ICON_COLORS, iconHex } from './lib/icons.ts';

const TEXT = 7;
const UI = 3;

export interface PairResult {
  group: string;
  fgName: string;
  fg: Hex;
  bgName: string;
  bg: Hex;
  min: number;
  ratio: number;
  pass: boolean;
}

export function contrastPairs(t: Tokens): PairResult[] {
  const c = t.color;
  const out: PairResult[] = [];
  const add = (group: string, fgName: string, fg: Hex, bgName: string, bg: Hex, min: number): void => {
    const r = ratio(fg, bg);
    out.push({ group, fgName, fg, bgName, bg, min, ratio: r, pass: r >= min });
  };

  const pageBgs: ColorName[] = ['canvas', 'surface', 'field'];
  const textColors: ColorName[] = ['text', 'text-muted', 'primary', 'primary-hover', 'visited', 'success', 'warning', 'error', 'error-hover'];
  for (const fg of textColors) for (const bg of pageBgs) add('Web text', fg, c[fg], bg, c[bg], TEXT);
  const onFill: [ColorName, ColorName][] = [
    ['primary-text', 'primary'], ['primary-text', 'primary-hover'], ['primary-text', 'error'], ['primary-text', 'error-hover'],
    ['selection-text', 'selection'], ['text', 'focus-outer'],
  ];
  for (const [fg, bg] of onFill) add('Text on fill', fg, c[fg], bg, c[bg], TEXT);
  const uiColors: ColorName[] = ['border', 'focus-inner', 'primary', 'success', 'warning', 'error'];
  for (const fg of uiColors) for (const bg of pageBgs) add('UI parts', fg, c[fg], bg, c[bg], UI);
  add('UI parts', 'focus-inner', c['focus-inner'], 'focus-outer', c['focus-outer'], UI);

  const codeBgs: Record<string, Hex> = {
    canvas: c.canvas, 'line highlight (surface)': c.surface, 'selection (term-selection)': c['term-selection'], ...t.editor,
  };
  for (const [fg, hex] of Object.entries(t.syntax)) for (const [bg, bgHex] of Object.entries(codeBgs)) add('Code syntax', fg, hex, bg, bgHex, TEXT);

  const termBgs: Record<string, Hex> = { canvas: c.canvas, surface: c.surface, 'term-selection': c['term-selection'] };
  for (const k of ANSI_ORDER) for (const [bg, bgHex] of Object.entries(termBgs)) add('Terminal ANSI', k, t.ansi[k], bg, bgHex, TEXT);
  // Status and link text can sit inside a yellow editor or terminal selection.
  for (const fg of ['success', 'warning', 'error', 'primary', 'visited', 'text-muted'] as ColorName[]) add('Selection', fg, c[fg], 'term-selection', c['term-selection'], TEXT);
  // App chrome pairs used by terminal and editor exports (search hits, tab bars, list highlights).
  for (const [fg, bg] of [['text', 'term-selection'], ['canvas', 'primary'], ['text-muted', 'surface'], ['primary-text', 'primary']] as [ColorName, ColorName][]) {
    add('App chrome', fg, c[fg], bg, c[bg], TEXT);
  }
  // VS Code scrollbar thumb is border at 80% alpha; check it blended over its real backdrops.
  const blend = (fg: Hex, alpha: number, bg: Hex): Hex => {
    const f = [1, 3, 5].map(i => parseInt(fg.slice(i, i + 2), 16));
    const b = [1, 3, 5].map(i => parseInt(bg.slice(i, i + 2), 16));
    return `#${f.map((v, i) => Math.round(v * alpha + (b[i] ?? 0) * (1 - alpha)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
  };
  for (const bg of ['canvas', 'surface'] as ColorName[]) add('UI parts', 'scrollbar (border 80%)', blend(c.border, 0xcc / 255, c[bg]), bg, c[bg], UI);
  // File icon theme: each badge needs 3:1 on the sidebar and editor tabs, and its white label 7:1.
  const ih = iconHex(t);
  for (const k of ICON_COLORS) {
    for (const bg of ['canvas', 'surface'] as ColorName[]) add('Icons', `icon ${k}`, ih[k], bg, c[bg], UI);
    add('Icons', 'icon label (white)', c['primary-text'], `icon ${k}`, ih[k], TEXT);
  }
  return out;
}

export function markdownTable(results: PairResult[]): string {
  const rows = ['| Group | Foreground | Background | Ratio | Needs | Result |', '| --- | --- | --- | --- | --- | --- |'];
  for (const r of results) rows.push(`| ${r.group} | ${r.fgName} \`${r.fg}\` | ${r.bgName} \`${r.bg}\` | ${formatRatio(r.ratio)} | ${r.min}:1 | ${r.pass ? 'Pass' : 'FAIL'} |`);
  return rows.join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const results = contrastPairs(loadTokens());
  if (process.argv.includes('--markdown')) {
    console.log(markdownTable(results));
  } else {
    for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  [${r.group}] ${r.fgName} ${r.fg} on ${r.bgName} ${r.bg}: ${formatRatio(r.ratio)} (needs ${r.min}:1)`);
  }
  const failed = results.filter(r => !r.pass);
  const textPairs = results.filter(r => r.min === TEXT);
  const lowest = textPairs.reduce((a, b) => (b.ratio < a.ratio ? b : a));
  console.error(`${results.length - failed.length}/${results.length} pairs pass. Lowest text pair: ${lowest.fgName} on ${lowest.bgName} ${formatRatio(lowest.ratio)}.`);
  process.exit(failed.length ? 1 : 0);
}
