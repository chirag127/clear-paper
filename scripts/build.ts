// Generates every Clear Paper artifact from tokens/tokens.json.
// Usage: node scripts/build.ts          write all files
//        node scripts/build.ts --check  fail if any generated file is stale
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { formatRatio, mix, rgb } from './lib/color.ts';
import { ANSI_ORDER, type AnsiName, CHART_KEYS, COLOR_KEYS, loadTokens, root } from './lib/tokens.ts';
import { appRoles, type RoleName, starlightHues } from './lib/roles.ts';
import { iconTheme } from './lib/icons.ts';
import { contrastPairs, lowestTextPair, markdownTable } from './check-contrast.ts';

const t = loadTokens();
// p: the shadcn palette (web themes). c: app roles for editor, terminal and browser exports.
const p = t.color;
const c = appRoles(t);
const s = t.syntax;
const a = t.ansi;
const HEADER = 'Generated from tokens/tokens.json by npm run build. Do not edit.';

// ---------- Web ----------
const steps = t['text-size'].steps;
const colorVars = (): string[] => COLOR_KEYS.map(k => `  --${k}: ${p[k]};`);
const fontVars = (): string[] => [`  --font-text: ${t.font.sans};`, `  --font-code: ${t.font.mono};`];
const motionVars = (): string[] => Object.entries(t.motion).map(([k, v]) => `  --${k}: ${v};`);
const indent = (css: string): string => css.split('\n').map(l => (l ? `  ${l}` : l)).join('\n');
const ms = (v: string): number => Number.parseInt(v, 10);

// Plain CSS variables for web/clear-paper.css and tokens/tokens.css.
function cssVars(): string {
  const v = colorVars();
  for (const [k, x] of Object.entries(s)) v.push(`  --syntax-${k}: ${x};`);
  v.push(...fontVars(), '  --font-sans: var(--font-text);', '  --font-mono: var(--font-code);');
  for (const [k, x] of Object.entries(t.text)) v.push(`  --text-${k}: ${x};`);
  for (const [k, x] of Object.entries(t.leading)) v.push(`  --leading-${k}: ${x};`);
  v.push(`  --tracking-body: ${t.tracking.body};`, `  --spacing-word: ${t.spacing.word};`);
  v.push(`  --measure: ${t.measure};`, `  --page-width: ${t['page-width']};`);
  for (const [k, x] of Object.entries(t.space)) v.push(`  --space-${k}: ${x};`);
  for (const k of ['radius', 'radius-small', 'border-width', 'status-bar-width', 'icon-size', 'target', 'control-height', 'check-size'] as const) v.push(`  --${k}: ${t[k]};`);
  v.push(...motionVars());
  return `/* ${HEADER} */\n:root {\n  color-scheme: light;\n${v.join('\n')}\n}\n`;
}

// Base rules that every theme shares: text size, links, selection, focus, reduced motion.
const TEXT_SIZE = [
  '/* Text-size control: cp-init.js sets data-text-size on <html> before the first paint. */',
  ...steps.map(v => `html[data-text-size="${v.replace('%', '')}"] {\n  font-size: ${v};\n}`),
].join('\n');
const LINKS = [
  '/* Links: no underline at rest; underline on hover and keyboard focus. */',
  'a {\n  color: var(--link);\n  text-decoration: none;\n}',
  'a:hover,\na:focus-visible {\n  color: var(--link-hover);\n  text-decoration: underline;\n  text-underline-offset: 0.2em;\n}',
].join('\n');
const SELECTION = '::selection {\n  background-color: var(--selection);\n  color: var(--foreground);\n}';
const FOCUS = '/* Focus ring: always visible for keyboard users. */\n:focus-visible {\n  outline: 2px solid var(--ring);\n  outline-offset: 2px;\n}';
const REDUCED_MOTION = [
  '/* Motion uses --duration-fast or --duration-base. All of it stops under reduced motion. */',
  '@media (prefers-reduced-motion: reduce) {',
  '  *,\n  *::before,\n  *::after {',
  '    animation-duration: 0.01ms !important;',
  '    animation-delay: 0s !important;',
  '    animation-iteration-count: 1 !important;',
  '    transition-duration: 0.01ms !important;',
  '    transition-delay: 0s !important;',
  '    scroll-behavior: auto !important;',
  '  }',
  '}',
].join('\n');
const BODY = [
  'html {\n  font-family: var(--font-text);\n}',
  'body {\n  background-color: var(--background);\n  color: var(--foreground);\n  font-family: var(--font-text);\n}',
  'code,\nkbd,\npre,\nsamp {\n  font-family: var(--font-code);\n}',
].join('\n\n');
const FONTS_NOTE = `Fonts: @fontsource-variable/atkinson-hyperlegible-next and @fontsource-variable/atkinson-hyperlegible-mono,\n   or Google Fonts: ${t.font['google-css']}`;

function clearPaperCss(): string {
  const components = readFileSync(new URL('web/src/components.css', root), 'utf8');
  const base = [TEXT_SIZE, LINKS, SELECTION, FOCUS, REDUCED_MOTION].join('\n\n');
  return `/*! Clear Paper ${t.version} | MIT | ${HEADER}\n   Link this one file from plain sites. Never hard-code colours or font sizes; use the variables. */\n${cssVars()}\n${base}\n\n${components}`;
}

// shadcn/ui on Tailwind CSS 4: :root holds the exact shadcn variable names, @theme inline maps them.
const RADII: [string, number][] = [['sm', 0.6], ['md', 0.8], ['lg', 1], ['xl', 1.4], ['2xl', 1.8], ['3xl', 2.2], ['4xl', 2.6]];
function shadcnThemeCss(): string {
  const theme = [
    '  --font-sans: var(--font-text);',
    '  --font-heading: var(--font-text);',
    '  --font-mono: var(--font-code);',
    ...COLOR_KEYS.map(k => `  --color-${k}: var(--${k});`),
    ...RADII.map(([n, f]) => (f === 1 ? `  --radius-${n}: var(--radius);` : `  --radius-${n}: calc(var(--radius) * ${f});`)),
  ];
  return [
    `/* ${HEADER}`,
    `   Clear Paper ${t.version} theme for shadcn/ui on Tailwind CSS 4. Light only: it defines no dark-mode values.`,
    '   Use: @import "tailwindcss"; then @import "<path>/web/shadcn-theme.css"; in the global stylesheet.',
    `   ${FONTS_NOTE}`,
    '   Links on accent backgrounds use text-link-hover: link on accent is under 4.5:1.',
    '   Motion: duration-(--duration-fast) or duration-(--duration-base) with ease-(--ease-standard). */',
    ':root {',
    '  color-scheme: light;',
    `  --radius: ${t.radius};`,
    ...colorVars(),
    ...fontVars(),
    ...motionVars(),
    '}',
    '',
    '@theme inline {',
    ...theme,
    '}',
    '',
    '@layer base {',
    indent(['* {\n  border-color: var(--border);\n}', BODY, TEXT_SIZE, LINKS, SELECTION].join('\n\n')),
    '}',
    '',
    '/* Unlayered on purpose: it must win over utilities such as outline-none. */',
    FOCUS,
    '',
    REDUCED_MOTION,
    '',
  ].join('\n');
}

// Basecoat plain-HTML pages use the same shadcn variable names. Load after basecoat.css.
function basecoatThemeCss(): string {
  const mf = p['muted-foreground'].replace('#', '%23');
  const icon = (d: string, extra = ''): string =>
    `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='${mf}'${extra} stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>")`;
  return [
    `/* ${HEADER}`,
    `   Clear Paper ${t.version} theme for Basecoat plain-HTML pages. Load it after basecoat.css.`,
    '   Light only: .dark gets the same light values, so a stray dark class changes nothing.',
    `   ${FONTS_NOTE} */`,
    ':root,',
    '.dark {',
    '  color-scheme: light;',
    `  --radius: ${t.radius};`,
    ...colorVars(),
    ...fontVars(),
    '  --font-sans: var(--font-text);',
    '  --font-mono: var(--font-code);',
    ...motionVars(),
    '  --scrollbar-thumb: var(--input);',
    `  --chevron-down-icon: ${icon('m6 9 6 6 6-6')};`,
    `  --chevron-down-icon-50: ${icon('m6 9 6 6 6-6', " stroke-opacity='0.5'")};`,
    `  --check-icon: ${icon('M20 6 9 17l-5-5')};`,
    '}',
    '',
    '@layer base {',
    indent([BODY, TEXT_SIZE, LINKS, SELECTION].join('\n\n')),
    '}',
    '',
    '/* Unlayered on purpose: it must win over component styles. */',
    FOCUS,
    '',
    REDUCED_MOTION,
    '',
  ].join('\n');
}

// Astro Starlight: map --sl-color-* to the palette. Starlight's own props sit in a cascade layer,
// so these unlayered values win in every data-theme.
function starlightThemeCss(): string {
  const v = (k: string, x: string): string => `  --sl-color-${k}: ${x};`;
  const hues = starlightHues(t).flatMap(h => [v(`${h.name}-low`, h.low), v(h.name, h.base), v(`${h.name}-high`, h.high)]);
  const [fr, fg, fb] = rgb(p.foreground);
  const content = '.sl-markdown-content a:not(:where(.not-content *))';
  return [
    `/* ${HEADER}`,
    `   Clear Paper ${t.version} theme for Astro Starlight. Add it to customCss after the two font packages.`,
    '   Light only: the same values apply whatever data-theme says. Pair it with a ThemeProvider override',
    '   that always sets data-theme="light". */',
    ':root,',
    '::backdrop {',
    '  color-scheme: light;',
    ...colorVars(),
    ...motionVars(),
    v('white', p.foreground),
    v('gray-1', p.foreground),
    v('gray-2', p.foreground),
    v('gray-3', p['muted-foreground']),
    v('gray-4', p.input),
    v('gray-5', p.border),
    v('gray-6', p.secondary),
    v('gray-7', p.card),
    v('black', p.background),
    ...hues,
    v('accent-low', mix(p.primary, 0.1, p.background)),
    v('accent', p.primary),
    v('accent-high', p['link-hover']),
    v('text', p.foreground),
    v('text-accent', p.link),
    v('text-invert', p.background),
    v('bg', p.background),
    v('bg-nav', p.background),
    v('bg-sidebar', p.background),
    v('bg-inline-code', p.secondary),
    v('bg-accent', p.primary),
    v('hairline-light', p.border),
    v('hairline', p.border),
    v('hairline-shade', p.border),
    `  --sl-color-backdrop-overlay: rgb(${fr} ${fg} ${fb} / 0.5);`,
    `  --sl-font: ${t.font.sans};`,
    `  --sl-font-mono: ${t.font.mono};`,
    '}',
    '',
    '/* Links in content: no underline at rest; underline on hover and keyboard focus. */',
    `${content} {\n  color: var(--sl-color-text-accent);\n  text-decoration: none;\n}`,
    `${content}:hover,\n${content}:focus-visible {\n  color: var(--sl-color-accent-high);\n  text-decoration: underline;\n  text-underline-offset: 0.2em;\n}`,
    '',
    TEXT_SIZE,
    '',
    SELECTION,
    '',
    FOCUS,
    '',
    REDUCED_MOTION,
    '',
  ].join('\n');
}

// Apache ECharts 6 theme "clear-paper". ECharts draws on canvas or SVG, so values are literal.
const ECHARTS_NAME = 'clear-paper';
function echartsTheme() {
  const fg = p.foreground;
  const [pr, pg, pb] = rgb(p.primary);
  const axis = {
    axisLine: { show: true, lineStyle: { color: p.input, width: 1 } },
    axisTick: { show: true, lineStyle: { color: p.input } },
    axisLabel: { show: true, color: fg, fontSize: 14 },
    splitLine: { show: true, lineStyle: { color: [p.border] } },
    splitArea: { show: false },
    nameTextStyle: { color: fg, fontSize: 14 },
  };
  const categoryAxis = { ...axis, splitLine: { ...axis.splitLine, show: false } };
  const valueAxis = { ...axis, axisLine: { ...axis.axisLine, show: false }, axisTick: { ...axis.axisTick, show: false } };
  const duration = ms(t.motion['duration-base']);
  return {
    color: CHART_KEYS.map(k => p[k]),
    backgroundColor: 'transparent',
    textStyle: { color: fg, fontFamily: t.font.sans, fontSize: 14 },
    title: { textStyle: { color: fg, fontSize: 16, fontWeight: 700 }, subtextStyle: { color: p['muted-foreground'], fontSize: 14 } },
    legend: { textStyle: { color: fg, fontSize: 14 }, inactiveColor: p.input, pageTextStyle: { color: fg }, pageIconColor: p['link-hover'], pageIconInactiveColor: p.input },
    tooltip: {
      backgroundColor: p.card,
      borderColor: p.input,
      borderWidth: 1,
      padding: [8, 12],
      textStyle: { color: p['card-foreground'], fontSize: 14 },
      axisPointer: {
        lineStyle: { color: p.input, width: 1 },
        crossStyle: { color: p.input, width: 1 },
        label: { backgroundColor: fg, color: p.card, fontSize: 14 },
      },
    },
    categoryAxis,
    valueAxis,
    logAxis: valueAxis,
    timeAxis: categoryAxis,
    line: { lineStyle: { width: 2 }, symbol: 'circle', symbolSize: 7, smooth: false, itemStyle: { borderWidth: 2, borderColor: p.card } },
    bar: { itemStyle: { borderRadius: [4, 4, 0, 0] } },
    pie: { itemStyle: { borderColor: p.card, borderWidth: 2 }, label: { color: fg, fontSize: 14 }, labelLine: { lineStyle: { color: p.input } } },
    scatter: { symbolSize: 9, itemStyle: { borderColor: p.card, borderWidth: 1 } },
    radar: { axisName: { color: fg, fontSize: 14 }, axisLine: { lineStyle: { color: p.input } }, splitLine: { lineStyle: { color: p.border } }, splitArea: { show: false } },
    gauge: { axisLine: { lineStyle: { color: [[1, p.muted]] } }, axisLabel: { color: fg, fontSize: 14 }, detail: { color: fg }, title: { color: fg } },
    heatmap: { itemStyle: { borderColor: p.card, borderWidth: 1 } },
    candlestick: { itemStyle: { color: p.success, color0: p.destructive, borderColor: p.success, borderColor0: p.destructive } },
    visualMap: { textStyle: { color: fg, fontSize: 14 }, inRange: { color: [p.muted, p.primary] } },
    dataZoom: {
      textStyle: { color: fg },
      borderColor: p.input,
      fillerColor: `rgba(${pr}, ${pg}, ${pb}, 0.15)`,
      handleStyle: { color: p.card, borderColor: p['link-hover'] },
      moveHandleStyle: { color: p.input },
      dataBackground: { lineStyle: { color: p.input }, areaStyle: { color: p.muted } },
    },
    toolbox: { iconStyle: { borderColor: fg }, emphasis: { iconStyle: { borderColor: p.ring } } },
    markPoint: { label: { color: p.card } },
    animation: true,
    animationDuration: duration,
    animationDurationUpdate: duration,
    animationEasing: 'cubicOut',
    animationEasingUpdate: 'cubicOut',
  };
}
function echartsJs(): string {
  return `// ${HEADER}
// Clear Paper theme for Apache ECharts 6, registered as "${ECHARTS_NAME}".
//   import * as echarts from 'echarts';
//   import { registerClearPaperTheme } from './echarts-theme.js';
//   registerClearPaperTheme(echarts);
//   echarts.init(element, '${ECHARTS_NAME}');
// Under prefers-reduced-motion: reduce, set animation: false in the chart option.
export const name = '${ECHARTS_NAME}';
export const theme = ${JSON.stringify(echartsTheme(), null, 2)};
export function registerClearPaperTheme(echarts) {
  echarts.registerTheme(name, theme);
}
export default theme;
`;
}

// Tailwind v3 config for plain sites that link clear-paper.css.
function tailwindConfig(): string {
  const map = (keys: readonly string[], prefix: string) => Object.fromEntries(keys.map(k => [k, `var(--${prefix}${k})`]));
  const cfg = {
    darkMode: ['class', '.clear-paper-never-dark'],
    theme: {
      colors: { ...map(COLOR_KEYS, ''), transparent: 'transparent', current: 'currentColor' },
      fontFamily: { sans: 'var(--font-sans)', mono: 'var(--font-mono)' },
      fontWeight: { normal: '400', medium: '500', semibold: '600', bold: '700' },
      lineHeight: map(Object.keys(t.leading), 'leading-'),
      fontSize: map(Object.keys(t.text), 'text-'),
      spacing: { 0: '0', ...map(Object.keys(t.space), 'space-') },
      borderRadius: { none: '0', DEFAULT: 'var(--radius)', small: 'var(--radius-small)' },
      borderWidth: { 0: '0', DEFAULT: 'var(--border-width)', bar: 'var(--status-bar-width)' },
      extend: {
        minHeight: { target: 'var(--target)', control: 'var(--control-height)' },
        minWidth: { target: 'var(--target)' },
        maxWidth: { measure: 'var(--measure)', page: 'var(--page-width)' },
        transitionDuration: { fast: 'var(--duration-fast)', base: 'var(--duration-base)' },
        transitionTimingFunction: { standard: 'var(--ease-standard)' },
      },
    },
  };
  return `// ${HEADER}\n// Requires web/clear-paper.css on the page; every value points at its CSS variables.\nexport default ${JSON.stringify(cfg, null, 2)};\n`;
}

// Tailwind v4 for plain sites: import after "tailwindcss", alongside clear-paper.css.
// `inline reference` makes utilities read the Clear Paper variables directly and emits no
// theme variables of its own. Namespaces Clear Paper does not want are reset to nothing.
function tailwindTheme(): string {
  const resets = ['color', 'font', 'text', 'leading', 'tracking', 'spacing', 'radius', 'shadow', 'inset-shadow', 'drop-shadow', 'text-shadow', 'blur', 'perspective', 'animate', 'ease', 'font-weight']
    .map(ns => `  --${ns}-*: initial;`);
  const v = [
    ...COLOR_KEYS.map(k => `  --color-${k}: var(--${k});`),
    '  --font-sans: var(--font-sans);',
    '  --font-mono: var(--font-mono);',
    '  --font-weight-normal: 400;',
    '  --font-weight-medium: 500;',
    '  --font-weight-semibold: 600;',
    '  --font-weight-bold: 700;',
    ...Object.keys(t.text).map(k => `  --text-${k}: var(--text-${k});`),
    ...Object.keys(t.leading).map(k => `  --leading-${k}: var(--leading-${k});`),
    '  --tracking-body: var(--tracking-body);',
    '  --spacing: initial;',
    ...Object.keys(t.space).map(k => `  --spacing-${k}: var(--space-${k});`),
    '  --spacing-target: var(--target);',
    '  --spacing-control: var(--control-height);',
    '  --radius: var(--radius);',
    '  --radius-small: var(--radius-small);',
    '  --container-measure: var(--measure);',
    '  --container-page: var(--page-width);',
    '  --ease-standard: var(--ease-standard);',
  ];
  return [
    `/* ${HEADER}`,
    '   Tailwind v4: @import "tailwindcss"; @import "<path>/tailwind-theme.css"; and link clear-paper.css.',
    '   For shadcn/ui use web/shadcn-theme.css instead.',
    '   Motion: duration-(--duration-fast) or duration-(--duration-base) with ease-standard. Never use fixed, italic or uppercase. */',
    '@theme inline reference {',
    ...resets,
    ...v,
    '}',
    '',
    '/* One light theme: the dark: variant never matches. */',
    '@custom-variant dark (&:not(&));',
    '',
  ].join('\n');
}

// Plain list of every CSS variable, for agents and the clear-paper skill.
function tokensMd(): string {
  const rows = [...cssVars().matchAll(/^\s*(--[a-z0-9-]+):\s*(.+);$/gm)].map(m => `| \`${m[1]}\` | \`${m[2]}\` |`);
  return [
    '# Clear Paper tokens',
    '',
    `${HEADER} Use the variable, never the value.`,
    '',
    '| Variable | Value |',
    '| --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

// docs/contrast.md: every pair the gate checks, regenerated with each build.
function contrastMd(): string {
  const results = contrastPairs(t);
  const passed = results.filter(x => x.pass).length;
  const low = lowestTextPair(results);
  return [
    '# Contrast report',
    '',
    HEADER,
    '',
    'Floors for Clear Paper 0.3:',
    '',
    '- Text: 4.5:1 or better on its background (WCAG 2.2 AA).',
    '- Links: 3:1 or better against body text, because links have no underline at rest.',
    '- Control borders, icons, focus rings and chart marks: 3:1 or better.',
    '- Decorative dividers (`border`, `sidebar-border`) carry no meaning and have no floor.',
    '',
    `${passed} of ${results.length} pairs pass. Lowest text pair: ${low.fgName} on ${low.bgName}, ${formatRatio(low.ratio)}.`,
    '',
    markdownTable(results),
    '',
  ].join('\n');
}

// ---------- VS Code ----------
function vscodeTheme() {
  const colors: Record<string, string> = {
    foreground: c.text, descriptionForeground: c['text-muted'], errorForeground: c.error, focusBorder: c.focus,
    'selection.background': c.selection, 'widget.border': c.border, 'contrastBorder': c.border, 'contrastActiveBorder': c.focus,
    'icon.foreground': c.text, 'textLink.foreground': c.primary, 'textLink.activeForeground': c['primary-hover'],
    'textPreformat.foreground': c.text, 'textPreformat.background': c.surface, 'textPreformat.border': c.border, 'textBlockQuote.background': c.surface, 'textBlockQuote.border': c.border, 'textCodeBlock.background': c.surface,
    'editor.background': c.canvas, 'editor.foreground': c.text, 'editorCursor.foreground': c.text,
    'editor.selectionBackground': c.selection, 'editor.selectionForeground': c.text, 'editor.inactiveSelectionBackground': c.selection,
    'editor.selectionHighlightBorder': c.border, 'editor.wordHighlightBorder': c.border, 'editor.wordHighlightStrongBorder': c.primary,
    'editor.findMatchBackground': c.selection, 'editor.findMatchBorder': c.focus, 'editor.findMatchHighlightBackground': t.editor['find-match'], 'editor.findMatchHighlightBorder': c.border,
    'editor.lineHighlightBackground': c.surface, 'editor.lineHighlightBorder': c.surface, 'editorLineNumber.foreground': c['text-muted'], 'editorLineNumber.activeForeground': c.text,
    'editorIndentGuide.background1': c.border, 'editorIndentGuide.activeBackground1': c.text, 'editorWhitespace.foreground': c.border, 'editorRuler.foreground': c.border,
    'editorBracketMatch.background': t.editor['find-match'], 'editorBracketMatch.border': c.text,
    'editorError.foreground': c.error, 'editorWarning.foreground': c.warning, 'editorInfo.foreground': c.primary, 'editorHint.foreground': c.success,
    'editorGutter.addedBackground': c.success, 'editorGutter.modifiedBackground': c.primary, 'editorGutter.deletedBackground': c.error,
    'diffEditor.insertedTextBackground': t.editor['diff-inserted'], 'diffEditor.removedTextBackground': t.editor['diff-removed'],
    'diffEditor.insertedLineBackground': t.editor['diff-inserted'], 'diffEditor.removedLineBackground': t.editor['diff-removed'], 'diffEditor.border': c.border,
    'editorWidget.background': c.surface, 'editorWidget.foreground': c.text, 'editorWidget.border': c.border, 'editorHoverWidget.background': c.surface, 'editorHoverWidget.border': c.border,
    'editorSuggestWidget.background': c.surface, 'editorSuggestWidget.border': c.border, 'editorSuggestWidget.foreground': c.text,
    'editorSuggestWidget.selectedBackground': c.primary, 'editorSuggestWidget.selectedForeground': c['primary-text'], 'editorSuggestWidget.highlightForeground': c.primary, 'editorSuggestWidget.focusHighlightForeground': c['primary-text'],
    'editorGroupHeader.tabsBackground': c.surface, 'editorGroupHeader.tabsBorder': c.border, 'editorGroup.border': c.border,
    'tab.activeBackground': c.canvas, 'tab.activeForeground': c.text, 'tab.activeBorderTop': c.primary, 'tab.inactiveBackground': c.surface, 'tab.inactiveForeground': c['text-muted'], 'tab.border': c.border,
    'tab.unfocusedActiveForeground': c.text, 'tab.unfocusedInactiveForeground': c['text-muted'],
    'activityBar.background': c.surface, 'activityBar.foreground': c.text, 'activityBar.inactiveForeground': c['text-muted'], 'activityBar.border': c.border, 'activityBar.activeBorder': c.primary,
    'activityBarBadge.background': c.primary, 'activityBarBadge.foreground': c['primary-text'], 'badge.background': c.primary, 'badge.foreground': c['primary-text'],
    'sideBar.background': c.surface, 'sideBar.foreground': c.text, 'sideBar.border': c.border, 'sideBarTitle.foreground': c.text, 'sideBarSectionHeader.background': c.surface, 'sideBarSectionHeader.foreground': c.text, 'sideBarSectionHeader.border': c.border,
    'list.activeSelectionBackground': c.primary, 'list.activeSelectionForeground': c['primary-text'], 'list.activeSelectionIconForeground': c['primary-text'],
    'list.inactiveSelectionBackground': c.selection, 'list.inactiveFocusOutline': c.border, 'list.inactiveSelectionForeground': c.text, 'list.hoverBackground': c.canvas, 'list.hoverForeground': c.text,
    'list.focusOutline': c.focus, 'list.focusAndSelectionOutline': c.selection, 'list.highlightForeground': c.primary, 'list.errorForeground': c.error, 'list.warningForeground': c.warning,
    'tree.indentGuidesStroke': c.border,
    'statusBar.background': c.surface, 'statusBar.foreground': c.text, 'statusBar.border': c.border, 'statusBar.noFolderBackground': c.surface, 'statusBar.debuggingBackground': c.warning, 'statusBar.debuggingForeground': c['primary-text'],
    'statusBarItem.remoteBackground': c.primary, 'statusBarItem.remoteForeground': c['primary-text'],
    'titleBar.activeBackground': c.surface, 'titleBar.activeForeground': c.text, 'titleBar.inactiveBackground': c.surface, 'titleBar.inactiveForeground': c['text-muted'], 'titleBar.border': c.border,
    'menu.background': c.surface, 'menu.foreground': c.text, 'menu.selectionBackground': c.primary, 'menu.selectionForeground': c['primary-text'], 'menu.border': c.border, 'menu.separatorBackground': c.border,
    'panel.background': c.canvas, 'panel.border': c.border, 'panelTitle.activeForeground': c.text, 'panelTitle.inactiveForeground': c['text-muted'], 'panelTitle.activeBorder': c.primary,
    'input.background': c.field, 'input.foreground': c.text, 'input.border': c.border, 'input.placeholderForeground': c['text-muted'],
    'inputOption.activeBorder': c.primary, 'inputOption.activeBackground': c.surface, 'inputValidation.errorBorder': c.error, 'inputValidation.errorBackground': c.surface, 'inputValidation.warningBorder': c.warning, 'inputValidation.warningBackground': c.surface, 'inputValidation.infoBorder': c.primary, 'inputValidation.infoBackground': c.surface,
    'dropdown.background': c.field, 'dropdown.foreground': c.text, 'dropdown.border': c.border,
    'button.background': c.primary, 'button.foreground': c['primary-text'], 'button.hoverBackground': c['primary-hover'], 'button.border': c.primary,
    'button.secondaryBackground': c.canvas, 'button.secondaryForeground': c.primary, 'button.secondaryHoverBackground': c.surface,
    'checkbox.background': c.field, 'checkbox.border': c.border, 'checkbox.foreground': c.text,
    'scrollbar.shadow': c.border, 'scrollbarSlider.background': `${c['text-muted']}B3`, 'scrollbarSlider.hoverBackground': `${c['text-muted']}CC`, 'scrollbarSlider.activeBackground': c.text,
    'notifications.background': c.surface, 'notifications.foreground': c.text, 'notifications.border': c.border, 'notificationToast.border': c.border,
    'notificationsErrorIcon.foreground': c.error, 'notificationsWarningIcon.foreground': c.warning, 'notificationsInfoIcon.foreground': c.primary,
    'quickInput.background': c.surface, 'quickInput.foreground': c.text, 'quickInputList.focusBackground': c.primary, 'quickInputList.focusForeground': c['primary-text'],
    'peekView.border': c.primary, 'peekViewEditor.background': c.canvas, 'peekViewResult.background': c.surface, 'peekViewTitle.background': c.surface,
    'gitDecoration.addedResourceForeground': c.success, 'gitDecoration.modifiedResourceForeground': c.primary, 'gitDecoration.deletedResourceForeground': c.error,
    'gitDecoration.untrackedResourceForeground': c.success, 'gitDecoration.ignoredResourceForeground': c['text-muted'], 'gitDecoration.conflictingResourceForeground': c.warning,
    'breadcrumb.foreground': c['text-muted'], 'breadcrumb.focusForeground': c.text, 'breadcrumb.activeSelectionForeground': c.text,
    'terminal.background': c.canvas, 'terminal.foreground': c.text, 'terminalCursor.foreground': c.text, 'terminal.selectionBackground': c.selection, 'terminal.selectionForeground': c.text, 'terminal.border': c.border,
  };
  const ansiName = (k: string): string => `terminal.ansi${k[0].toUpperCase()}${k.slice(1)}`;
  for (const k of ANSI_ORDER) colors[ansiName(k)] = a[k];

  // Small icons and decorations that a colour theme can tint. Each one also has a shape or letter.
  const e = t.editor;
  const W = c['primary-text'];
  Object.assign(colors, {
    'gitDecoration.submoduleResourceForeground': s.type, 'gitDecoration.renamedResourceForeground': s.keyword,
    'gitDecoration.stageModifiedResourceForeground': c.primary, 'gitDecoration.stageDeletedResourceForeground': c.error,
    'symbolIcon.classForeground': s.type, 'symbolIcon.structForeground': s.type, 'symbolIcon.interfaceForeground': s.type, 'symbolIcon.enumeratorForeground': s.type, 'symbolIcon.typeParameterForeground': s.type,
    'symbolIcon.functionForeground': s.function, 'symbolIcon.methodForeground': s.function, 'symbolIcon.constructorForeground': s.function,
    'symbolIcon.keywordForeground': s.keyword, 'symbolIcon.moduleForeground': s.keyword, 'symbolIcon.namespaceForeground': s.keyword, 'symbolIcon.packageForeground': s.keyword,
    'symbolIcon.stringForeground': s.string, 'symbolIcon.textForeground': s.string,
    'symbolIcon.numberForeground': s.number, 'symbolIcon.booleanForeground': s.number, 'symbolIcon.nullForeground': s.number, 'symbolIcon.constantForeground': s.number, 'symbolIcon.enumeratorMemberForeground': s.number,
    'symbolIcon.variableForeground': s.attribute, 'symbolIcon.fieldForeground': s.attribute, 'symbolIcon.propertyForeground': s.attribute, 'symbolIcon.keyForeground': s.attribute,
    'symbolIcon.operatorForeground': s.operator, 'symbolIcon.snippetForeground': s.comment, 'symbolIcon.eventForeground': c.warning,
    'symbolIcon.referenceForeground': c['text-muted'], 'symbolIcon.unitForeground': c['text-muted'], 'symbolIcon.colorForeground': c['text-muted'], 'symbolIcon.arrayForeground': c['text-muted'], 'symbolIcon.objectForeground': c['text-muted'],
    'symbolIcon.fileForeground': c.text, 'symbolIcon.folderForeground': c.text,
    'editorSuggestWidget.selectedIconForeground': W, 'list.inactiveSelectionIconForeground': c.text,
    'charts.foreground': c.text, 'charts.lines': c.border, 'charts.red': c.error, 'charts.blue': c.primary, 'charts.green': c.success,
    'charts.orange': c.warning, 'charts.yellow': s.comment, 'charts.purple': s.keyword,
    'scmGraph.foreground1': c.primary, 'scmGraph.foreground2': c.success, 'scmGraph.foreground3': s.keyword, 'scmGraph.foreground4': c.warning, 'scmGraph.foreground5': s.type,
    'scmGraph.historyItemRefColor': c.primary, 'scmGraph.historyItemRemoteRefColor': s.keyword, 'scmGraph.historyItemBaseRefColor': s.type,
    'scmGraph.historyItemHoverLabelForeground': W, 'scmGraph.historyItemHoverDefaultLabelForeground': c.text, 'scmGraph.historyItemHoverDefaultLabelBackground': c.surface,
    'scmGraph.historyItemHoverAdditionsForeground': c.success, 'scmGraph.historyItemHoverDeletionsForeground': c.error,
    'testing.iconPassed': c.success, 'testing.iconFailed': c.error, 'testing.iconErrored': c.error, 'testing.iconQueued': c.warning,
    'testing.iconUnset': c['text-muted'], 'testing.iconSkipped': c['text-muted'], 'testing.runAction': c.success,
    'testing.iconPassed.retired': c.border, 'testing.iconFailed.retired': c.border, 'testing.iconErrored.retired': c.border, 'testing.iconQueued.retired': c.border, 'testing.iconUnset.retired': c.border, 'testing.iconSkipped.retired': c.border,
    'testing.peekBorder': c.error, 'testing.messagePeekBorder': c.primary, 'testing.peekHeaderBackground': c.surface, 'testing.messagePeekHeaderBackground': c.surface,
    'testing.coveredBackground': e['diff-inserted'], 'testing.uncoveredBackground': e['diff-removed'], 'testing.coveredBorder': c.success, 'testing.uncoveredBorder': c.error,
    'testing.coveredGutterBackground': c.success, 'testing.uncoveredGutterBackground': c.error, 'testing.uncoveredBranchBackground': c.error,
    'testing.coverCountBadgeBackground': c.primary, 'testing.coverCountBadgeForeground': W,
    'testing.message.error.badgeBackground': c.error, 'testing.message.error.badgeBorder': c.error, 'testing.message.error.badgeForeground': W,
    'debugIcon.breakpointForeground': c.error, 'debugIcon.breakpointDisabledForeground': c['text-muted'], 'debugIcon.breakpointUnverifiedForeground': c.border,
    'debugIcon.breakpointCurrentStackframeForeground': c.warning, 'debugIcon.breakpointStackframeForeground': c.success,
    'debugIcon.startForeground': c.success, 'debugIcon.continueForeground': c.success, 'debugIcon.restartForeground': c.success, 'debugIcon.pauseForeground': c.warning,
    'debugIcon.stopForeground': c.error, 'debugIcon.disconnectForeground': c.error,
    'debugIcon.stepOverForeground': c.primary, 'debugIcon.stepIntoForeground': c.primary, 'debugIcon.stepOutForeground': c.primary, 'debugIcon.stepBackForeground': c.primary, 'debugIcon.reverseContinueForeground': c.primary,
    'debugToolBar.background': c.surface, 'debugToolBar.border': c.border,
    'debugTokenExpression.name': s.keyword, 'debugTokenExpression.value': c.text, 'debugTokenExpression.string': s.string, 'debugTokenExpression.boolean': s.number,
    'debugTokenExpression.number': s.number, 'debugTokenExpression.error': c.error, 'debugTokenExpression.type': s.type,
    'debugConsole.infoForeground': c.primary, 'debugConsole.warningForeground': c.warning, 'debugConsole.errorForeground': c.error, 'debugConsole.sourceForeground': c['text-muted'],
    'editor.stackFrameHighlightBackground': e['find-match'], 'editor.focusedStackFrameHighlightBackground': c.selection,
    'problemsErrorIcon.foreground': c.error, 'problemsWarningIcon.foreground': c.warning, 'problemsInfoIcon.foreground': c.primary,
    'editorLightBulb.foreground': c.warning, 'editorLightBulbAutoFix.foreground': c.primary, 'editorLightBulbAi.foreground': s.keyword,
    'editorOverviewRuler.errorForeground': c.error, 'editorOverviewRuler.warningForeground': c.warning, 'editorOverviewRuler.infoForeground': c.primary,
    'editorOverviewRuler.addedForeground': c.success, 'editorOverviewRuler.modifiedForeground': c.primary, 'editorOverviewRuler.deletedForeground': c.error,
    'editorOverviewRuler.findMatchForeground': c.warning, 'editorOverviewRuler.border': c.border,
    'editorOverviewRuler.currentContentForeground': c.success, 'editorOverviewRuler.incomingContentForeground': c.primary, 'editorOverviewRuler.commonContentForeground': c.border,
    'minimap.background': c.canvas, 'minimap.errorHighlight': c.error, 'minimap.warningHighlight': c.warning, 'minimap.infoHighlight': c.primary,
    'minimap.findMatchHighlight': c.warning, 'minimap.selectionHighlight': c.primary, 'minimap.selectionOccurrenceHighlight': c.border,
    'minimapGutter.addedBackground': c.success, 'minimapGutter.modifiedBackground': c.primary, 'minimapGutter.deletedBackground': c.error,
    'minimapSlider.background': `${c['text-muted']}B3`, 'minimapSlider.hoverBackground': `${c['text-muted']}CC`, 'minimapSlider.activeBackground': c.text,
    'merge.currentHeaderBackground': e['diff-inserted'], 'merge.currentContentBackground': e['diff-inserted'], 'merge.incomingHeaderBackground': e['find-match'],
    'merge.incomingContentBackground': e['find-match'], 'merge.commonHeaderBackground': c.surface, 'merge.commonContentBackground': c.surface, 'merge.border': c.border,
    'notebook.editorBackground': c.canvas, 'notebook.cellEditorBackground': c.field, 'notebook.cellBorderColor': c.border, 'notebook.focusedCellBorder': c.focus,
    'notebook.focusedEditorBorder': c.focus, 'notebook.inactiveFocusedCellBorder': c.border, 'notebook.selectedCellBorder': c.primary, 'notebook.inactiveSelectedCellBorder': c.primary,
    'notebook.cellHoverBackground': c.surface, 'notebook.focusedCellBackground': c.surface, 'notebook.selectedCellBackground': c.surface,
    'notebook.outputContainerBackgroundColor': c.surface, 'notebook.outputContainerBorderColor': c.border, 'notebook.cellInsertionIndicator': c.primary,
    'notebook.cellToolbarSeparator': c.border, 'notebook.cellStatusBarItemHoverBackground': c.canvas, 'notebook.symbolHighlightBackground': e['find-match'],
    'notebookStatusSuccessIcon.foreground': c.success, 'notebookStatusErrorIcon.foreground': c.error, 'notebookStatusRunningIcon.foreground': c.primary,
    'terminalCommandDecoration.defaultBackground': c.border, 'terminalCommandDecoration.successBackground': c.success, 'terminalCommandDecoration.errorBackground': c.error,
    'terminalOverviewRuler.cursorForeground': c.text, 'terminalOverviewRuler.findMatchForeground': c.warning,
    'editorInlayHint.background': c.surface, 'editorInlayHint.typeBackground': c.surface, 'editorInlayHint.parameterBackground': c.surface,
    'editorInlayHint.foreground': c['text-muted'], 'editorInlayHint.typeForeground': c['text-muted'], 'editorInlayHint.parameterForeground': c['text-muted'],
    'editorGhostText.foreground': c['text-muted'], 'editorGhostText.border': c.border, 'editorCodeLens.foreground': c['text-muted'],
    'editorUnnecessaryCode.opacity': '#000000FF', 'editorUnnecessaryCode.border': c.border,
    'editorBracketHighlight.foreground1': c.text, 'editorBracketHighlight.foreground2': s.keyword, 'editorBracketHighlight.foreground3': s.type,
    'editorBracketHighlight.foreground4': c.primary, 'editorBracketHighlight.foreground5': s.number, 'editorBracketHighlight.foreground6': s.comment,
    'editorBracketHighlight.unexpectedBracket.foreground': s.invalid,
    'editorIndentGuide.background2': c.border, 'editorIndentGuide.background3': c.border, 'editorIndentGuide.background4': c.border, 'editorIndentGuide.background5': c.border, 'editorIndentGuide.background6': c.border,
    'editorIndentGuide.activeBackground2': c.text, 'editorIndentGuide.activeBackground3': c.text, 'editorIndentGuide.activeBackground4': c.text, 'editorIndentGuide.activeBackground5': c.text, 'editorIndentGuide.activeBackground6': c.text,
    'editorStickyScroll.background': c.surface, 'editorStickyScrollGutter.background': c.surface, 'editorStickyScrollHover.background': c.canvas,
    'editorStickyScroll.border': c.border, 'editorStickyScroll.shadow': c.border,
    'statusBarItem.errorBackground': c.error, 'statusBarItem.errorForeground': W, 'statusBarItem.errorHoverBackground': c['error-hover'], 'statusBarItem.errorHoverForeground': W,
    'statusBarItem.warningBackground': c.warning, 'statusBarItem.warningForeground': W, 'statusBarItem.warningHoverForeground': W,
    'statusBarItem.prominentBackground': c.primary, 'statusBarItem.prominentForeground': W, 'statusBarItem.prominentHoverBackground': c['primary-hover'],
    'statusBarItem.remoteHoverBackground': c['primary-hover'], 'statusBarItem.remoteHoverForeground': W, 'statusBarItem.offlineBackground': c.warning, 'statusBarItem.offlineForeground': W,
    'statusBarItem.hoverBackground': c.canvas, 'statusBarItem.hoverForeground': c.text, 'statusBarItem.compactHoverBackground': c.canvas,
    'statusBarItem.activeBackground': c.selection, 'statusBarItem.focusBorder': c.focus,
    'list.deemphasizedForeground': c['text-muted'], 'list.invalidItemForeground': c.error, 'list.filterMatchBackground': e['find-match'],
    'editorGutter.foldingControlForeground': c.text, 'editorLink.activeForeground': c.primary, 'toolbar.hoverBackground': c.canvas, 'settings.modifiedItemIndicator': c.primary,
    'keybindingLabel.background': c.field, 'keybindingLabel.foreground': c.text, 'keybindingLabel.border': c.border, 'keybindingLabel.bottomBorder': c.border,
    'extensionButton.prominentBackground': c.primary, 'extensionButton.prominentForeground': W, 'extensionBadge.remoteBackground': c.primary, 'extensionBadge.remoteForeground': W,
    'commandCenter.background': c.field, 'commandCenter.foreground': c.text, 'commandCenter.border': c.border,
  });

  const rule = (scope: string[], foreground: string, fontStyle = '') => ({ scope, settings: fontStyle ? { foreground, fontStyle } : { foreground } });
  const tokenColors = [
    { settings: { foreground: c.text, background: c.canvas } },
    rule(['comment', 'punctuation.definition.comment'], s.comment),
    rule(['keyword', 'storage', 'storage.type', 'keyword.control'], s.keyword, 'bold'),
    rule(['keyword.operator', 'punctuation'], s.operator),
    rule(['string', 'string.quoted', 'string.template', 'markup.inline.raw'], s.string),
    rule(['string.regexp', 'constant.character.escape'], s.regexp),
    rule(['constant.numeric', 'constant.language', 'constant.other', 'support.constant'], s.number),
    rule(['entity.name.function', 'support.function', 'meta.function-call'], s.function),
    rule(['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.other.inherited-class'], s.type),
    rule(['variable', 'variable.parameter', 'variable.other'], s.variable),
    rule(['entity.name.tag', 'meta.tag'], s.tag),
    rule(['entity.other.attribute-name', 'support.type.property-name'], s.attribute),
    rule(['invalid', 'invalid.illegal'], s.invalid, 'bold underline'),
    rule(['markup.heading', 'entity.name.section'], s.heading, 'bold'),
    rule(['markup.bold'], c.text, 'bold'),
    rule(['markup.italic'], c.text, 'bold'),
    rule(['markup.underline.link', 'string.other.link'], s.link, 'underline'),
    rule(['markup.inserted'], c.success),
    rule(['markup.deleted'], c.error),
    rule(['markup.changed'], c.warning),
  ];
  const semanticTokenColors = {
    comment: s.comment, keyword: { foreground: s.keyword, bold: true }, string: s.string, number: s.number, regexp: s.regexp, operator: s.operator,
    function: s.function, method: s.function, type: s.type, class: s.type, interface: s.type, enum: s.type, struct: s.type, typeParameter: s.type, namespace: s.type,
    variable: s.variable, parameter: s.variable, property: s.variable, enumMember: s.number, decorator: s.keyword, macro: s.keyword, label: s.keyword,
    '*.deprecated': { strikethrough: true }, '*.readonly': { bold: false },
  };
  return { $schema: 'vscode://schemas/color-theme', name: t.name, type: 'hc-light', semanticHighlighting: true, colors, tokenColors, semanticTokenColors };
}

function vscodeSettings() {
  const { app } = t;
  return {
    'workbench.colorTheme': t.name,
    'window.autoDetectColorScheme': false,
    'window.autoDetectHighContrast': false,
    'workbench.preferredLightColorTheme': t.name,
    'workbench.preferredHighContrastLightColorTheme': t.name,
    'editor.fontFamily': `'${t.font['mono-family']}', '${t.font['mono-fallback']}', Consolas, monospace`,
    'editor.fontSize': app['editor-font-size'],
    'editor.lineHeight': app['editor-line-height'],
    'editor.fontLigatures': false,
    'editor.cursorWidth': app['cursor-width'],
    'editor.cursorBlinking': 'solid',
    'editor.smoothScrolling': false,
    'editor.cursorSmoothCaretAnimation': 'off',
    'editor.minimap.enabled': false,
    'editor.bracketPairColorization.enabled': false,
    'editor.renderWhitespace': 'none',
    'workbench.reduceMotion': 'on',
    'terminal.integrated.fontFamily': `'${t.font['mono-family']}', '${t.font['mono-fallback']}', Consolas, monospace`,
    'terminal.integrated.fontSize': app['terminal-font-size'],
    'terminal.integrated.minimumContrastRatio': 4.5,
    'terminal.integrated.cursorBlinking': false,
  };
}

function vscodePackage() {
  const path = new URL('vscode-extension/package.json', root);
  const pkg = JSON.parse(readFileSync(path, 'utf8'));
  pkg.version = t.version;
  pkg.description = 'A warm, light colour theme. Every text colour is measured at 4.5:1 or better (WCAG AA) against its background.';
  pkg.keywords = ['low vision', 'accessibility', 'light theme', 'wcag', 'readable'];
  pkg.categories = ['Themes'];
  pkg.contributes.iconThemes = [
    { id: 'clear-paper-icons', label: 'Clear Paper Icons', path: './themes/clear-paper-icon-theme.json' },
    { id: 'clear-paper-icons-mono', label: 'Clear Paper Icons Mono', path: './themes/clear-paper-icon-theme-mono.json' },
  ];
  return `${JSON.stringify(pkg, null, 2)}\n`;
}

// ---------- Terminals ----------
const wtKey = (k: AnsiName): string => (k === 'magenta' ? 'purple' : k === 'brightMagenta' ? 'brightPurple' : k);
function windowsTerminal() {
  const scheme: Record<string, string> = { name: t.name, background: c.canvas, foreground: c.text, cursorColor: c.text, selectionBackground: c.selection };
  for (const k of ANSI_ORDER) scheme[wtKey(k)] = a[k];
  return scheme;
}

function iterm() {
  const comp = (hex: string) => rgb(hex).map(v => (v / 255).toFixed(6));
  const entry = (name: string, hex: string) => {
    const [r, g, b] = comp(hex);
    return `\t<key>${name}</key>\n\t<dict>\n\t\t<key>Alpha Component</key>\n\t\t<real>1</real>\n\t\t<key>Blue Component</key>\n\t\t<real>${b}</real>\n\t\t<key>Color Space</key>\n\t\t<string>sRGB</string>\n\t\t<key>Green Component</key>\n\t\t<real>${g}</real>\n\t\t<key>Red Component</key>\n\t\t<real>${r}</real>\n\t</dict>`;
  };
  const items = ANSI_ORDER.map((k, i) => [`Ansi ${i} Color`, a[k]]);
  items.push(['Background Color', c.canvas], ['Bold Color', c.text], ['Cursor Color', c.text], ['Cursor Text Color', c.canvas],
    ['Foreground Color', c.text], ['Link Color', c.primary], ['Selected Text Color', c.text], ['Selection Color', c.selection]);
  items.sort((x, y) => (x[0] < y[0] ? -1 : 1));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n${items.map(([n, h]) => entry(n, h)).join('\n')}\n</dict>\n</plist>\n`;
}

const normal: readonly AnsiName[] = ANSI_ORDER.slice(0, 8);
const bright: readonly AnsiName[] = ANSI_ORDER.slice(8);
function alacritty() {
  const block = (keys: readonly AnsiName[]) => keys.map((k, i) => `${normal[i]} = "${a[k]}"`).join('\n');
  return `# ${t.name} for Alacritty. ${HEADER}\n[colors.primary]\nbackground = "${c.canvas}"\nforeground = "${c.text}"\n\n[colors.cursor]\ntext = "${c.canvas}"\ncursor = "${c.text}"\n\n[colors.selection]\ntext = "${c.text}"\nbackground = "${c.selection}"\n\n[colors.search]\nmatches = { foreground = "${c.text}", background = "${c.selection}" }\nfocused_match = { foreground = "${c.canvas}", background = "${c.primary}" }\n\n[colors.hints]\nstart = { foreground = "${c.canvas}", background = "${c.primary}" }\nend = { foreground = "${c.text}", background = "${c.selection}" }\n\n[colors.normal]\n${block(normal)}\n\n[colors.bright]\n${block(bright)}\n`;
}
function kitty() {
  const lines = ANSI_ORDER.map((k, i) => `color${i} ${a[k]}`);
  return `# ${t.name} for Kitty. ${HEADER}\nbackground ${c.canvas}\nforeground ${c.text}\ncursor ${c.text}\ncursor_text_color ${c.canvas}\nselection_background ${c.selection}\nselection_foreground ${c.text}\nurl_color ${c.primary}\nactive_border_color ${c.primary}\ninactive_border_color ${c.border}\nbell_border_color ${c.warning}\ntab_bar_background ${c.canvas}\ntab_bar_margin_color ${c.canvas}\nactive_tab_foreground ${c.text}\nactive_tab_background ${c.selection}\nactive_tab_font_style bold\ninactive_tab_foreground ${c['text-muted']}\ninactive_tab_background ${c.surface}\ninactive_tab_font_style normal\n${lines.join('\n')}\n`;
}
function wezterm() {
  const list = (keys: readonly AnsiName[]) => `[${keys.map(k => `"${a[k]}"`).join(', ')}]`;
  return `# ${t.name} for WezTerm. ${HEADER}\n[colors]\nbackground = "${c.canvas}"\nforeground = "${c.text}"\ncursor_bg = "${c.text}"\ncursor_fg = "${c.canvas}"\ncursor_border = "${c.text}"\nselection_bg = "${c.selection}"\nselection_fg = "${c.text}"\nansi = ${list(normal)}\nbrights = ${list(bright)}\n\n[metadata]\nname = "${t.name}"\n`;
}
function ghostty() {
  const lines = ANSI_ORDER.map((k, i) => `palette = ${i}=${a[k]}`);
  return `# ${t.name} for Ghostty. ${HEADER}\n${lines.join('\n')}\nbackground = ${c.canvas}\nforeground = ${c.text}\ncursor-color = ${c.text}\ncursor-text = ${c.canvas}\nselection-background = ${c.selection}\nselection-foreground = ${c.text}\n`;
}
function gogh() {
  const lines = ANSI_ORDER.map((k, i) => `color_${String(i + 1).padStart(2, '0')}: '${a[k]}'`);
  return `---\nname: '${t.name}'\nauthor: 'Chirag Singhal'\nauthor_name: 'Chirag Singhal'\nauthor_url: 'https://github.com/chirag127'\nvariant: 'light'\n${lines.join('\n')}\nbackground: '${c.canvas}'\nforeground: '${c.text}'\ncursor: '${c.text}'\n`;
}

// ---------- PowerShell ----------
function powershell() {
  const esc = (hex: string) => { const [r, g, b] = rgb(hex); return `"$([char]27)[38;2;${r};${g};${b}m"`; };
  const [sr, sg, sb] = rgb(c.selection);
  const [fr, fgc, fb] = rgb(c.text);
  const sel = `"$([char]27)[48;2;${sr};${sg};${sb};38;2;${fr};${fgc};${fb}m"`;
  const read: [string, string][] = [
    ['Default', esc(c.text)], ['Command', esc(s.function)], ['Parameter', esc(s.type)], ['String', esc(s.string)],
    ['Comment', esc(s.comment)], ['Keyword', esc(s.keyword)], ['Number', esc(s.number)], ['Variable', esc(c.text)],
    ['Operator', esc(s.operator)], ['Type', esc(s.type)], ['Member', esc(c.text)], ['Error', esc(c.error)],
    ['Emphasis', esc(c.primary)], ['ContinuationPrompt', esc(c['text-muted'])], ['InlinePrediction', esc(c['text-muted'])],
    ['ListPrediction', esc(c['text-muted'])], ['ListPredictionSelected', sel], ['ListPredictionTooltip', esc(c['text-muted'])], ['Selection', sel],
  ];
  const style: [string, string][] = [
    ['Formatting.FormatAccent', esc(c.primary)], ['Formatting.TableHeader', esc(c.primary)], ['Formatting.ErrorAccent', esc(c.error)],
    ['Formatting.Error', esc(c.error)], ['Formatting.Warning', esc(c.warning)], ['Formatting.Verbose', esc(c['text-muted'])],
    ['Formatting.Debug', esc(c['text-muted'])], ['Formatting.CustomTableHeaderLabel', esc(c['text-muted'])],
    ['Formatting.FeedbackName', esc(c.primary)], ['Formatting.FeedbackText', esc(c.text)], ['Formatting.FeedbackAction', esc(c.success)],
    ['Progress.Style', esc(c.primary)], ['FileInfo.Directory', esc(c.primary)], ['FileInfo.SymbolicLink', esc(s.type)], ['FileInfo.Executable', esc(c.success)],
  ];
  return `# >>> clear-paper >>>
# ${t.name} ${t.version} colours for PSReadLine and $PSStyle. ${HEADER}
# Every colour reaches 4.5:1 or better on the Clear Paper background.
# Only options this PSReadLine and PowerShell version support are set.
if (Get-Module -ListAvailable -Name PSReadLine) {
    $cpSupported = (Get-PSReadLineOption).PSObject.Properties.Name
    $cpColors = @{
${read.map(([k, v]) => `        ${k} = ${v}`).join('\n')}
    }
    foreach ($cpKey in @($cpColors.Keys)) {
        $cpProp = if ($cpKey -eq 'Default') { 'DefaultTokenColor' } else { "$($cpKey)Color" }
        if ($cpSupported -notcontains $cpProp) { $cpColors.Remove($cpKey) }
    }
    if ((Get-Command Set-PSReadLineOption).Parameters.ContainsKey('Colors')) { Set-PSReadLineOption -Colors $cpColors }
    Remove-Variable cpSupported, cpColors, cpKey, cpProp -ErrorAction SilentlyContinue
}
if ($PSVersionTable.PSVersion.Major -ge 7 -and $null -ne $PSStyle) {
    $cpStyle = [ordered]@{
${style.map(([k, v]) => `        '${k}' = ${v}`).join('\n')}
    }
    foreach ($cpPath in $cpStyle.Keys) {
        $cpGroup, $cpName = $cpPath.Split('.', 2)
        $cpTarget = $PSStyle.$cpGroup
        if ($null -ne $cpTarget -and $cpTarget.PSObject.Properties.Name -contains $cpName) { $cpTarget.$cpName = $cpStyle[$cpPath] }
    }
    Remove-Variable cpStyle, cpPath, cpGroup, cpName, cpTarget -ErrorAction SilentlyContinue
}
# <<< clear-paper <<<
`;
}

// ---------- Browser ----------
// Readability override for any website. Used by the extension, userscript and userstyle.
function pageOverrideCss(): string {
  const media = 'img, video, svg, svg *, canvas, picture, iframe, embed, object';
  return `html { color-scheme: light !important; background: ${c.canvas} !important; }
body { background: ${c.canvas} !important; color: ${c.text} !important; line-height: ${t.leading.body} !important; }
body *:not(${media}) {
  background-color: transparent !important;
  background-image: none !important;
  color: ${c.text} !important;
  border-color: ${c.border} !important;
  text-shadow: none !important;
  font-style: normal !important;
  letter-spacing: ${t.tracking.body} !important;
}
body :is(p, li, dd, dt, td, th, label, blockquote, h1, h2, h3, h4, h5, h6, a, span, div, button, input, textarea, select) { font-family: ${t.font.sans} !important; }
body :is(code, kbd, samp, pre, pre *) { font-family: ${t.font.mono} !important; background-color: ${c.surface} !important; }
body :is(p, li, dd, blockquote) { line-height: ${t.leading.body} !important; }
body *::before, body *::after { color: inherit !important; background-color: transparent !important; background-image: none !important; text-shadow: none !important; }
body ::placeholder { color: ${c['text-muted']} !important; opacity: 1 !important; }
body :is(em, i, cite) { font-weight: 700 !important; }
body :is(input, textarea, select) { background-color: ${c.field} !important; border: 2px solid ${c.border} !important; }
body :is(button, [role="button"], input[type="submit"], input[type="button"]) { border: 2px solid ${c.border} !important; }
body a, body a * { color: ${p.link} !important; text-decoration: underline !important; text-underline-offset: 0.2em !important; }
body a:hover, body a:hover * { color: ${p['link-hover']} !important; }
:focus-visible { outline: 2px solid ${p.ring} !important; outline-offset: 2px !important; }
::selection { background: ${c.selection} !important; color: ${c['selection-text']} !important; }
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
`;
}

function chromeTheme() {
  const col = (k: RoleName) => rgb(c[k]);
  return {
    manifest_version: 3,
    name: t.name,
    version: t.version,
    description: 'Light, high-contrast theme for Chromium browsers (Chrome, Edge, Brave, Vivaldi, Opera). Generated from Clear Paper tokens.',
    icons: { 128: 'icon.png' },
    theme: {
      colors: {
        frame: col('surface'), frame_inactive: col('surface'), frame_incognito: col('surface'), frame_incognito_inactive: col('surface'),
        toolbar: col('canvas'), toolbar_text: col('text'), toolbar_button_icon: col('text'),        omnibox_background: col('field'), omnibox_text: col('text'),
        tab_text: col('text'), tab_background_text: col('text-muted'), tab_background_text_inactive: col('text-muted'),
        bookmark_text: col('text'), button_background: col('canvas'),
        ntp_background: col('canvas'), ntp_text: col('text'), ntp_link: col('primary'), ntp_header: col('surface'),
      },
      properties: { ntp_background_alignment: 'bottom' },
    },
  };
}

function extensionManifest() {
  return {
    manifest_version: 3,
    name: `${t.name} Browser Extension`,
    version: t.version,
    description: 'Applies the Clear Paper light, high-contrast style to the sites you choose. Click the toolbar button to turn it on or off for a site.',
    icons: { 128: 'icon.png' },
    action: { default_title: 'Turn Clear Paper on or off for this site', default_icon: { 128: 'icon.png' } },
    background: { service_worker: 'background.js' },
    permissions: ['storage', 'activeTab'],
    content_scripts: [{ matches: ['http://*/*', 'https://*/*'], js: ['content.js'], run_at: 'document_start', all_frames: false }],
  };
}

function extensionBackground(): string {
  return `// ${HEADER}
// Toolbar click toggles Clear Paper for the current site.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.url || !/^https?:/.test(tab.url)) return;
  const host = new URL(tab.url).hostname;
  const { sites = [] } = await chrome.storage.sync.get('sites');
  const next = sites.includes(host) ? sites.filter((s) => s !== host) : [...sites, host];
  await chrome.storage.sync.set({ sites: next });
});
`;
}

function extensionContent(): string {
  return `// ${HEADER}
// Adds or removes the Clear Paper style when this site is in the saved list.
const CSS = ${JSON.stringify(pageOverrideCss())};
const ID = 'clear-paper-style';
function apply(sites) {
  const on = Array.isArray(sites) && sites.includes(location.hostname);
  const el = document.getElementById(ID);
  if (on && !el) {
    const style = document.createElement('style');
    style.id = ID;
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  } else if (!on && el) {
    el.remove();
  }
}
chrome.storage.sync.get('sites').then(({ sites }) => apply(sites));
chrome.storage.onChanged.addListener((changes, area) => { if (area === 'sync' && changes.sites) apply(changes.sites.newValue); });
`;
}

function userscript(): string {
  return `// ==UserScript==
// @name         ${t.name}
// @namespace    https://github.com/chirag127/clear-paper
// @version      ${t.version}
// @description  Light, high-contrast reading style for the sites you choose. Use the menu command to turn it on or off per site.
// @license      MIT
// @match        *://*/*
// @run-at       document-start
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @homepageURL  https://github.com/chirag127/clear-paper
// @downloadURL  https://raw.githubusercontent.com/chirag127/clear-paper/main/browser/userscript/clear-paper.user.js
// ==/UserScript==
// ${HEADER}
(function () {
  'use strict';
  const CSS = ${JSON.stringify(pageOverrideCss())};
  const host = location.hostname;
  const sites = GM_getValue('sites', []);
  const on = sites.includes(host);
  if (on) {
    const style = document.createElement('style');
    style.id = 'clear-paper-style';
    style.textContent = CSS;
    (document.head || document.documentElement).appendChild(style);
  }
  GM_registerMenuCommand(on ? 'Turn Clear Paper off for this site' : 'Turn Clear Paper on for this site', function () {
    const latest = GM_getValue('sites', []);
    const isOn = latest.includes(host);
    GM_setValue('sites', isOn ? latest.filter(function (s) { return s !== host; }) : latest.concat(host));
    location.reload();
  });
})();
`;
}

function userstyle(): string {
  const body = pageOverrideCss().split('\n').map(l => (l ? `  ${l}` : l)).join('\n');
  return `/* ==UserStyle==
@name           ${t.name}
@namespace      github.com/chirag127/clear-paper
@version        ${t.version}
@description    Light, high-contrast reading style. Turn it off per site in Stylus.
@author         Chirag Singhal (https://github.com/chirag127)
@license        MIT
@homepageURL    https://github.com/chirag127/clear-paper
@supportURL     https://github.com/chirag127/clear-paper
@preprocessor   default
==/UserStyle== */
/* ${HEADER} */
@-moz-document regexp("https?://.*") {
${body}}
`;
}

function firefoxTheme() {
  return {
    manifest_version: 2,
    name: `${t.name} Firefox Theme`,
    version: t.version,
    description: 'Light, high-contrast Firefox theme. Generated from Clear Paper tokens.',
    browser_specific_settings: { gecko: { id: 'firefox-theme@clear-paper' } },
    theme: {
      colors: {
        frame: c.surface, frame_inactive: c.surface, tab_background_text: c['text-muted'], tab_text: c.text, tab_selected: c.canvas, tab_line: c.primary,
        toolbar: c.canvas, toolbar_text: c.text, toolbar_field: c.field, toolbar_field_text: c.text, toolbar_field_border: c.border,
        toolbar_field_focus: c.field, toolbar_field_border_focus: c.focus, toolbar_field_highlight: c.selection, toolbar_field_highlight_text: c['selection-text'],
        popup: c.canvas, popup_text: c.text, popup_border: c.border, popup_highlight: c.primary, popup_highlight_text: c['primary-text'],
        sidebar: c.canvas, sidebar_text: c.text, sidebar_border: c.border, sidebar_highlight: c.primary, sidebar_highlight_text: c['primary-text'],
        ntp_background: c.canvas, ntp_text: c.text, bookmark_text: c.text, icons: c.text, icons_attention: c.primary,
      },
      properties: { color_scheme: 'light', content_color_scheme: 'light' },
    },
  };
}

// ---------- Write ----------
const icons = iconTheme(t, false);
const iconsMono = iconTheme(t, true);
const outputs: Record<string, string> = {
  ...icons.svgs,
  ...iconsMono.svgs,
  'vscode-extension/themes/clear-paper-icon-theme.json': `${JSON.stringify(icons.theme, null, 2)}
`,
  'vscode-extension/themes/clear-paper-icon-theme-mono.json': `${JSON.stringify(iconsMono.theme, null, 2)}
`,
  'browser/chromium-theme/manifest.json': `${JSON.stringify(chromeTheme(), null, 2)}\n`,
  'browser/firefox-theme/manifest.json': `${JSON.stringify(firefoxTheme(), null, 2)}
`,
  'browser/browser-extension/manifest.json': `${JSON.stringify(extensionManifest(), null, 2)}\n`,
  'browser/browser-extension/background.js': extensionBackground(),
  'browser/browser-extension/content.js': extensionContent(),
  'browser/userscript/clear-paper.user.js': userscript(),
  'browser/userstyle/clear-paper.user.css': userstyle(),
  'tokens/tokens.css': cssVars(),
  'tokens/tokens.md': tokensMd(),
  'web/clear-paper.css': clearPaperCss(),
  'web/tailwind.config.mjs': tailwindConfig(),
  'web/tailwind-theme.css': tailwindTheme(),
  'web/shadcn-theme.css': shadcnThemeCss(),
  'web/starlight-theme.css': starlightThemeCss(),
  'web/basecoat-theme.css': basecoatThemeCss(),
  'web/echarts-theme.js': echartsJs(),
  'web/echarts-theme.json': `${JSON.stringify(echartsTheme(), null, 2)}\n`,
  'docs/contrast.md': contrastMd(),
  'vscode-extension/themes/clear-paper-color-theme.json': `${JSON.stringify(vscodeTheme(), null, 2)}\n`,
  'vscode-extension/settings.recommended.json': `${JSON.stringify(vscodeSettings(), null, 2)}\n`,
  'terminal/windows-terminal.json': `${JSON.stringify(windowsTerminal(), null, 2)}\n`,
  'terminal/Clear Paper.itermcolors': iterm(),
  'terminal/alacritty.toml': alacritty(),
  'terminal/kitty.conf': kitty(),
  'terminal/wezterm.toml': wezterm(),
  'terminal/ghostty': ghostty(),
  'terminal/gogh.yml': gogh(),
  'powershell/clear-paper.ps1': powershell(),
};
if (existsSync(new URL('vscode-extension/package.json', root))) outputs['vscode-extension/package.json'] = vscodePackage();

const check = process.argv.includes('--check');
const stale = [];
for (const [rel, body] of Object.entries(outputs)) {
  const file = new URL(rel.replaceAll(' ', '%20'), root);
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  if (check) { if (current !== body) stale.push(rel); continue; }
  mkdirSync(dirname(fileURLToPath(file)), { recursive: true });
  if (current !== body) writeFileSync(file, body);
}
if (check) {
  if (stale.length) { console.error(`Stale generated files. Run npm run build:\n  ${stale.join('\n  ')}`); process.exit(1); }
  console.log(`${Object.keys(outputs).length} generated files in sync`);
} else {
  console.log(`built ${Object.keys(outputs).length} files from tokens/tokens.json`);
}
