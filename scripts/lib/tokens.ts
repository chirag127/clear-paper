// Loads tokens/tokens.json and validates it at runtime.
import { readFileSync } from 'node:fs';
import { assertHex, type Hex } from './color.ts';

export const root = new URL('../../', import.meta.url);

export const ANSI_ORDER = [
  'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  'brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite',
] as const;
export type AnsiName = (typeof ANSI_ORDER)[number];

// The shadcn/ui variable names, plus Clear Paper extras (link, status, selection, chart-6).
export const COLOR_KEYS = [
  'background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground',
  'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground',
  'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring',
  'link', 'link-hover', 'success', 'warning', 'info', 'selection',
  'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6',
  'sidebar', 'sidebar-foreground', 'sidebar-primary', 'sidebar-primary-foreground',
  'sidebar-accent', 'sidebar-accent-foreground', 'sidebar-border', 'sidebar-ring',
] as const;
export type ColorName = (typeof COLOR_KEYS)[number];
export const CHART_KEYS = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'] as const;

const SYNTAX_KEYS = [
  'keyword', 'string', 'comment', 'number', 'function', 'type', 'variable', 'operator', 'tag', 'attribute', 'regexp', 'invalid', 'heading', 'link',
] as const;
export type SyntaxName = (typeof SYNTAX_KEYS)[number];

const EDITOR_KEYS = ['diff-inserted', 'diff-removed', 'find-match'] as const;
export type EditorName = (typeof EDITOR_KEYS)[number];

const SCALAR_KEYS = ['measure', 'page-width', 'radius', 'radius-small', 'border-width', 'status-bar-width', 'icon-size', 'target', 'control-height', 'check-size'] as const;
export type ScalarName = (typeof SCALAR_KEYS)[number];

export interface Tokens extends Record<ScalarName, string> {
  name: string;
  version: string;
  color: Record<ColorName, Hex>;
  syntax: Record<SyntaxName, Hex>;
  editor: Record<EditorName, Hex>;
  ansi: Record<AnsiName, Hex>;
  font: { sans: string; mono: string; 'mono-family': string; 'mono-fallback': string; 'google-css': string };
  text: Record<string, string>;
  'text-size': { steps: string[]; default: string; 'storage-key': string };
  leading: Record<string, string>;
  tracking: { body: string };
  spacing: { word: string };
  motion: { 'duration-fast': string; 'duration-base': string; 'ease-standard': string };
  space: Record<string, string>;
  app: { 'editor-font-size': number; 'editor-line-height': number; 'terminal-font-size': number; 'cursor-width': number };
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function hexGroup(raw: Record<string, unknown>, group: string, keys: readonly string[]): void {
  const g = raw[group];
  if (!isObject(g)) throw new Error(`tokens.json is missing the "${group}" group`);
  for (const k of keys) assertHex(g[k], `${group}.${k}`);
  for (const k of Object.keys(g)) if (!keys.includes(k)) throw new Error(`tokens.json ${group}.${k} is not a known token`);
}

const GROUPS = ['font', 'text', 'text-size', 'leading', 'tracking', 'spacing', 'motion', 'space', 'app'];

export function validateTokens(raw: unknown): Tokens {
  if (!isObject(raw)) throw new Error('tokens.json must be an object');
  hexGroup(raw, 'color', COLOR_KEYS);
  hexGroup(raw, 'syntax', SYNTAX_KEYS);
  hexGroup(raw, 'editor', EDITOR_KEYS);
  hexGroup(raw, 'ansi', ANSI_ORDER);
  for (const k of ['name', 'version', ...SCALAR_KEYS]) {
    if (typeof raw[k] !== 'string') throw new Error(`tokens.json ${k} must be a string`);
  }
  for (const k of GROUPS) {
    if (!isObject(raw[k])) throw new Error(`tokens.json is missing the "${k}" group`);
  }
  const KNOWN = new Set(['$description', 'name', 'version', 'color', 'syntax', 'editor', 'ansi', ...GROUPS, ...SCALAR_KEYS]);
  for (const k of Object.keys(raw)) if (!KNOWN.has(k)) throw new Error(`tokens.json ${k} is not a known token`);
  const need = (group: string, keys: string[]) => {
    const g = raw[group] as Record<string, unknown>;
    for (const k of keys) if (typeof g[k] !== 'string' || !(g[k] as string).trim()) throw new Error(`tokens.json ${group}.${k} must be a non-empty string`);
  };
  need('font', ['sans', 'mono', 'mono-family', 'mono-fallback', 'google-css']);
  need('leading', ['body', 'heading']);
  need('tracking', ['body']);
  need('spacing', ['word']);
  need('motion', ['duration-fast', 'duration-base', 'ease-standard']);
  const motion = raw.motion as Record<string, string>;
  for (const k of ['duration-fast', 'duration-base']) {
    if (!/^\d+ms$/.test(motion[k] ?? '')) throw new Error(`tokens.json motion.${k} must be a whole number of ms, got ${JSON.stringify(motion[k])}`);
  }
  const ts = raw['text-size'] as Record<string, unknown>;
  const steps = ts.steps;
  if (!Array.isArray(steps) || steps.length === 0 || !steps.every(v => typeof v === 'string' && /^\d+(\.\d+)?%$/.test(v))) {
    throw new Error('tokens.json text-size.steps must be a list of percentages');
  }
  if (typeof ts.default !== 'string' || !steps.includes(ts.default)) throw new Error('tokens.json text-size.default must be one of text-size.steps');
  need('text-size', ['storage-key']);
  for (const [k, v] of Object.entries(raw.text as Record<string, unknown>)) {
    if (typeof v !== 'string' || !/^\d+(\.\d+)?rem$/.test(v)) throw new Error(`tokens.json text.${k} must be a rem size, got ${JSON.stringify(v)}`);
  }
  for (const [k, v] of Object.entries(raw.space as Record<string, unknown>)) {
    if (typeof v !== 'string' || !/^\d+(\.\d+)?rem$/.test(v)) throw new Error(`tokens.json space.${k} must be a rem size, got ${JSON.stringify(v)}`);
  }
  for (const k of ['editor-font-size', 'editor-line-height', 'terminal-font-size', 'cursor-width']) {
    const v = (raw.app as Record<string, unknown>)[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) throw new Error(`tokens.json app.${k} must be a positive number`);
  }
  return raw as unknown as Tokens;
}

export function loadTokens(): Tokens {
  return validateTokens(JSON.parse(readFileSync(new URL('tokens/tokens.json', root), 'utf8')));
}
