// Contrast gate for the Clear Paper 0.3 contract.
// Text 4.5:1 or better (WCAG 2.2 AA). Links 3:1 against body text, because links have no
// underline at rest. Control borders, icons, focus rings and chart marks 3:1 or better.
// Decorative dividers (border, sidebar-border) carry no meaning and have no floor.
// Usage: node scripts/check-contrast.ts [--markdown]
import { fileURLToPath } from 'node:url';
import { formatRatio, type Hex, ratio } from './lib/color.ts';
import { ANSI_ORDER, CHART_KEYS, type ColorName, loadTokens, type Tokens } from './lib/tokens.ts';
import { appRoles, type RoleName, starlightHues } from './lib/roles.ts';
import { ICON_COLORS, iconHex } from './lib/icons.ts';

export const TEXT = 4.5;
export const LINK = 3;
export const UI = 3;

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

const PAGE: ColorName[] = ['background', 'card', 'popover', 'secondary'];

// Every text colour on every surface the contract puts it on.
const TEXT_PAIRS: [ColorName, ColorName[]][] = [
  ['foreground', ['background', 'card', 'popover', 'secondary', 'muted', 'accent', 'sidebar', 'sidebar-accent', 'selection']],
  ['card-foreground', ['card']],
  ['popover-foreground', ['popover']],
  ['secondary-foreground', ['secondary']],
  ['muted-foreground', ['muted', 'background', 'card', 'popover', 'secondary', 'accent', 'sidebar', 'selection']],
  ['accent-foreground', ['accent']],
  ['primary-foreground', ['primary']],
  ['destructive-foreground', ['destructive']],
  ['primary', ['background', 'card', 'popover']],
  ['destructive', PAGE],
  ['success', PAGE],
  ['warning', PAGE],
  ['info', PAGE],
  // link on accent is only 4.40, so links on accent use link-hover.
  ['link', ['background', 'card', 'popover', 'secondary', 'muted', 'sidebar']],
  ['link-hover', ['background', 'card', 'popover', 'secondary', 'muted', 'accent', 'sidebar', 'sidebar-accent']],
  ['sidebar-foreground', ['sidebar', 'sidebar-accent']],
  ['sidebar-primary-foreground', ['sidebar-primary']],
  ['sidebar-accent-foreground', ['sidebar-accent']],
];

// Non-text parts: control borders, focus rings, filled controls, status icons, chart marks.
const UI_PAIRS: [ColorName, ColorName[]][] = [
  ['input', ['background', 'card', 'popover', 'secondary', 'muted']],
  ['ring', ['background', 'card', 'popover', 'secondary', 'accent', 'sidebar', 'sidebar-accent']],
  ['sidebar-ring', ['sidebar', 'sidebar-accent', 'background']],
  ['primary', PAGE],
  ['sidebar-primary', ['sidebar', 'background']],
  ['destructive', PAGE],
  ['success', PAGE],
  ['warning', PAGE],
  ['info', PAGE],
  ['muted-foreground', PAGE],
  ...CHART_KEYS.map((k): [ColorName, ColorName[]] => [k, ['background', 'card', 'popover', 'secondary']]),
];

export function contrastPairs(t: Tokens): PairResult[] {
  const c = t.color;
  const out: PairResult[] = [];
  const add = (group: string, fgName: string, fg: Hex, bgName: string, bg: Hex, min: number): void => {
    const r = ratio(fg, bg);
    out.push({ group, fgName, fg, bgName, bg, min, ratio: r, pass: r >= min });
  };
  const charts: readonly string[] = CHART_KEYS;

  for (const [fg, bgs] of TEXT_PAIRS) for (const bg of bgs) add('Web text', fg, c[fg], bg, c[bg], TEXT);
  add('Link vs body text', 'link', c.link, 'foreground', c.foreground, LINK);
  for (const [fg, bgs] of UI_PAIRS) for (const bg of bgs) add(charts.includes(fg) ? 'Charts' : 'UI parts', fg, c[fg], bg, c[bg], UI);

  // Starlight asides and badges: tinted background, coloured border, coloured text.
  for (const h of starlightHues(t)) {
    add('Starlight', `${h.name}-high`, h.high, `${h.name}-low`, h.low, TEXT);
    add('Starlight', `${h.name}-high`, h.high, 'background', c.background, TEXT);
    add('Starlight', h.name, h.base, `${h.name}-low`, h.low, UI);
  }

  // Editor, terminal and browser exports (roles in scripts/lib/roles.ts).
  const r = appRoles(t);
  const appBgs: RoleName[] = ['canvas', 'surface', 'field', 'selection'];
  for (const fg of ['text', 'text-muted', 'primary', 'success', 'warning', 'error', 'info'] as RoleName[]) {
    for (const bg of appBgs) add('App text', fg, r[fg], bg, r[bg], TEXT);
  }
  const fills: [RoleName, RoleName][] = [
    ['primary-text', 'primary'], ['primary-text', 'primary-hover'], ['primary-text', 'error'], ['primary-text', 'warning'],
    ['canvas', 'primary'], ['selection-text', 'selection'],
  ];
  for (const [fg, bg] of fills) add('App text on fill', fg, r[fg], bg, r[bg], TEXT);
  for (const fg of ['border', 'focus'] as RoleName[]) for (const bg of ['canvas', 'surface', 'field'] as RoleName[]) add('App UI parts', fg, r[fg], bg, r[bg], UI);

  const codeBgs: Record<string, Hex> = {
    canvas: r.canvas, 'line highlight (surface)': r.surface, 'inline code (field)': r.field, selection: r.selection, ...t.editor,
  };
  for (const [fg, hex] of Object.entries(t.syntax)) for (const [bg, bgHex] of Object.entries(codeBgs)) add('Code syntax', fg, hex, bg, bgHex, TEXT);

  const termBgs: Record<string, Hex> = { canvas: r.canvas, surface: r.surface, selection: r.selection };
  for (const k of ANSI_ORDER) for (const [bg, bgHex] of Object.entries(termBgs)) add('Terminal ANSI', k, t.ansi[k], bg, bgHex, TEXT);

  // File icon theme: each badge needs 3:1 on the sidebar and editor tabs, and its white label 4.5:1.
  const ih = iconHex(t);
  for (const k of ICON_COLORS) {
    for (const bg of ['canvas', 'surface'] as RoleName[]) add('Icons', `icon ${k}`, ih[k], bg, r[bg], UI);
    add('Icons', 'icon label (white)', r['primary-text'], `icon ${k}`, ih[k], TEXT);
  }
  return out;
}

export function markdownTable(results: PairResult[]): string {
  const rows = ['| Group | Foreground | Background | Ratio | Needs | Result |', '| --- | --- | --- | --- | --- | --- |'];
  for (const r of results) rows.push(`| ${r.group} | ${r.fgName} \`${r.fg}\` | ${r.bgName} \`${r.bg}\` | ${formatRatio(r.ratio)} | ${r.min}:1 | ${r.pass ? 'Pass' : 'FAIL'} |`);
  return rows.join('\n');
}

export function lowestTextPair(results: PairResult[]): PairResult {
  return results.filter(r => r.min === TEXT).reduce((a, b) => (b.ratio < a.ratio ? b : a));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const results = contrastPairs(loadTokens());
  if (process.argv.includes('--markdown')) {
    console.log(markdownTable(results));
  } else {
    for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  [${r.group}] ${r.fgName} ${r.fg} on ${r.bgName} ${r.bg}: ${formatRatio(r.ratio)} (needs ${r.min}:1)`);
  }
  const failed = results.filter(r => !r.pass);
  const lowest = lowestTextPair(results);
  console.error(`${results.length - failed.length}/${results.length} pairs pass. Lowest text pair: ${lowest.fgName} on ${lowest.bgName} ${formatRatio(lowest.ratio)}.`);
  process.exit(failed.length ? 1 : 0);
}
