// Colour roles shared by the build and the contrast gate.
import { type Hex, mix } from './color.ts';
import type { Tokens } from './tokens.ts';

// Editor, terminal and browser exports. Apps have more backgrounds than a web page
// (line highlight, the yellow selection, diff tints), so text and fills that must stay
// readable on all of them use the darker blue (link-hover, the same hex as ring).
// Borders use `input`, the 3:1 control border, because app chrome has no decorative-only lines.
export function appRoles(t: Tokens) {
  const c = t.color;
  return {
    canvas: c.background,
    surface: c.secondary,
    field: c.card,
    text: c.foreground,
    'text-muted': c['muted-foreground'],
    border: c.input,
    divider: c.border,
    primary: c['link-hover'],
    'primary-hover': c.primary,
    'primary-text': c['primary-foreground'],
    visited: c['link-hover'],
    success: c.success,
    warning: c.warning,
    error: c.destructive,
    'error-hover': c.destructive,
    info: c.info,
    focus: c.ring,
    selection: c.selection,
    'selection-text': c.foreground,
  } satisfies Record<string, Hex>;
}
export type RoleName = keyof ReturnType<typeof appRoles>;

// Starlight status hues (asides, badges): a 10% tint of the base colour as the background,
// the base colour as the border, and `high` as the text.
export interface StarlightHue {
  name: string;
  base: Hex;
  high: Hex;
  low: Hex;
}
export function starlightHues(t: Tokens): StarlightHue[] {
  const c = t.color;
  const h = (name: string, base: Hex, high: Hex): StarlightHue => ({
    name,
    base,
    high,
    low: mix(base, 0.1, c.background),
  });
  return [
    h('orange', c.warning, c.warning),
    h('green', c.success, c.success),
    h('blue', c.link, c['link-hover']),
    h('purple', c['chart-4'], c['chart-4']),
    h('red', c.destructive, c.destructive),
  ];
}
