// Loads tokens/tokens.json and validates it at runtime.
import { readFileSync } from 'node:fs';
import { assertHex, type Hex } from './color.ts';

export const root = new URL('../../', import.meta.url);

export const ANSI_ORDER = [
  'black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white',
  'brightBlack', 'brightRed', 'brightGreen', 'brightYellow', 'brightBlue', 'brightMagenta', 'brightCyan', 'brightWhite',
] as const;
export type AnsiName = (typeof ANSI_ORDER)[number];

const COLOR_KEYS = [
  'canvas', 'surface', 'field', 'text', 'text-muted', 'border', 'primary', 'primary-hover', 'primary-text', 'visited',
  'success', 'warning', 'error', 'error-hover', 'focus-inner', 'focus-outer', 'selection', 'selection-text', 'term-selection',
] as const;
export type ColorName = (typeof COLOR_KEYS)[number];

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
  font: { body: string; mono: string; 'mono-family': string; 'mono-fallback': string };
  text: Record<string, string>;
  leading: Record<string, string>;
  tracking: { body: string };
  spacing: { word: string };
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

export function validateTokens(raw: unknown): Tokens {
  if (!isObject(raw)) throw new Error('tokens.json must be an object');
  hexGroup(raw, 'color', COLOR_KEYS);
  hexGroup(raw, 'syntax', SYNTAX_KEYS);
  hexGroup(raw, 'editor', EDITOR_KEYS);
  hexGroup(raw, 'ansi', ANSI_ORDER);
  for (const k of ['name', 'version', ...SCALAR_KEYS]) {
    if (typeof raw[k] !== 'string') throw new Error(`tokens.json ${k} must be a string`);
  }
  for (const k of ['font', 'text', 'leading', 'tracking', 'spacing', 'space', 'app']) {
    if (!isObject(raw[k])) throw new Error(`tokens.json is missing the "${k}" group`);
  }
  return raw as unknown as Tokens;
}

export function loadTokens(): Tokens {
  return validateTokens(JSON.parse(readFileSync(new URL('tokens/tokens.json', root), 'utf8')));
}
