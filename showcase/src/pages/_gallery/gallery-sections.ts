// Gallery metadata: sections, example anchors, sidebar tree and the Clear Paper
// palette tokens with static WCAG 2.1 contrast ratio math.
import { flattenTree, knowledgeTree, type NavNode } from '@/data/nav';

export interface GalleryExampleRef {
  id: string;
  title: string;
}

export interface GallerySection {
  id: string;
  title: string;
  /** lucide-react icon name understood by AppSidebar. */
  icon: string;
  description: string;
  examples: GalleryExampleRef[];
}

const ex = (id: string, title: string): GalleryExampleRef => ({ id: `ex-${id}`, title });

export const gallerySections: GallerySection[] = [
  {
    id: 'palette',
    title: 'Palette and contrast',
    icon: 'Palette',
    description:
      'Every Clear Paper colour token with its hex value and contrast ratios computed statically from the contract.',
    examples: [ex('palette-swatches', 'Colour swatches'), ex('contrast-pairs', 'Contrast pairs')],
  },
  {
    id: 'actions',
    title: 'Actions',
    icon: 'Shapes',
    description: 'Buttons, button groups, toggles, icon-only buttons with tooltips and keyboard hints.',
    examples: [
      ex('button', 'Button'),
      ex('button-group', 'Button group'),
      ex('toggle', 'Toggle'),
      ex('toggle-group', 'Toggle group'),
      ex('icon-button', 'IconButton'),
      ex('kbd', 'Kbd'),
    ],
  },
  {
    id: 'forms',
    title: 'Forms and inputs',
    icon: 'Type',
    description: 'Text fields, choices, pickers and their help, error, loading, empty and disabled states.',
    examples: [
      ex('input', 'Label and input'),
      ex('textarea', 'Textarea'),
      ex('field', 'Field'),
      ex('input-group', 'Input group'),
      ex('input-otp', 'Input OTP'),
      ex('checkbox', 'Checkbox'),
      ex('radio-group', 'Radio group'),
      ex('switch', 'Switch'),
      ex('slider', 'Slider'),
      ex('select', 'Select'),
      ex('native-select', 'Native select'),
      ex('combobox', 'Combobox'),
      ex('calendar', 'Calendar'),
      ex('date-range-picker', 'DateRangePicker'),
      ex('multi-select', 'MultiSelect'),
    ],
  },
  {
    id: 'overlays',
    title: 'Overlays and menus',
    icon: 'AppWindow',
    description: 'Dialogs, sheets, drawers, popovers, hover cards, tooltips, menus and the command palette.',
    examples: [
      ex('dialog', 'Dialog'),
      ex('alert-dialog', 'Alert dialog'),
      ex('sheet', 'Sheet'),
      ex('drawer', 'Drawer'),
      ex('popover', 'Popover'),
      ex('hover-card', 'Hover card'),
      ex('tooltip', 'Tooltip'),
      ex('dropdown-menu', 'Dropdown menu'),
      ex('context-menu', 'Context menu'),
      ex('menubar', 'Menubar'),
      ex('command', 'Command'),
      ex('command-palette', 'CommandPalette'),
    ],
  },
  {
    id: 'navigation',
    title: 'Navigation',
    icon: 'LayoutTemplate',
    description: 'Header, mega menu, mobile sheet, sidebars, breadcrumbs, tabs, pagination and text size.',
    examples: [
      ex('site-header', 'SiteHeader'),
      ex('mega-menu', 'MegaMenu'),
      ex('mobile-nav', 'MobileNav'),
      ex('app-sidebar', 'AppSidebar'),
      ex('sidebar', 'Sidebar'),
      ex('breadcrumb', 'Breadcrumb'),
      ex('breadcrumbs', 'Breadcrumbs'),
      ex('navigation-menu', 'Navigation menu'),
      ex('tabs', 'Tabs'),
      ex('pagination', 'Pagination'),
      ex('text-size-control', 'TextSizeControl'),
      ex('site-footer', 'SiteFooter'),
    ],
  },
  {
    id: 'display',
    title: 'Data display and layout',
    icon: 'LayoutDashboard',
    description:
      'Cards, badges, avatars, tables, list items, disclosure, scroll areas, split panes and code.',
    examples: [
      ex('card', 'Card'),
      ex('badge', 'Badge'),
      ex('avatar', 'Avatar'),
      ex('table', 'Table'),
      ex('item', 'Item'),
      ex('accordion', 'Accordion'),
      ex('collapsible', 'Collapsible'),
      ex('separator', 'Separator'),
      ex('scroll-area', 'Scroll area'),
      ex('resizable', 'Resizable'),
      ex('code-block', 'Code block'),
      ex('marker', 'Marker'),
      ex('direction', 'Direction'),
    ],
  },
  {
    id: 'feedback',
    title: 'Feedback and status',
    icon: 'Accessibility',
    description:
      'Alerts, toasts, progress, loading and empty states. Status always pairs colour with an icon and text.',
    examples: [
      ex('alert', 'Alert'),
      ex('status-alert', 'StatusAlert'),
      ex('sonner', 'Toasts (Sonner)'),
      ex('progress', 'Progress'),
      ex('spinner', 'Spinner'),
      ex('skeleton', 'Skeleton'),
      ex('empty', 'Empty'),
    ],
  },
  {
    id: 'chat',
    title: 'Chat and assistant',
    icon: 'Newspaper',
    description:
      'Messages, bubbles, scrolling logs, file attachments, step traces and guided questionnaires.',
    examples: [
      ex('message', 'Message'),
      ex('bubble', 'Bubble'),
      ex('message-scroller', 'Message scroller'),
      ex('attachment', 'Attachment'),
      ex('trace', 'Trace'),
      ex('questionnaire', 'Questionnaire'),
    ],
  },
  {
    id: 'data',
    title: 'Charts and data',
    icon: 'FileCog',
    description: 'The TanStack data grid, ECharts with collapsible data tables and stat cards.',
    examples: [
      ex('data-grid', 'DataGrid'),
      ex('data-grid-states', 'DataGrid states'),
      ex('echart', 'EChart'),
      ex('stat-card', 'StatCard'),
    ],
  },
  {
    id: 'media',
    title: 'Media and heroes',
    icon: 'Megaphone',
    description: 'Carousels with visible pause controls, heroes on solid overlays and fixed aspect ratios.',
    examples: [
      ex('carousel-with-pause', 'CarouselWithPause'),
      ex('carousel', 'Carousel'),
      ex('image-hero', 'ImageHero'),
      ex('aspect-ratio', 'Aspect ratio'),
    ],
  },
];

/** Sidebar tree for /gallery: section > example. */
export const gallerySidebar: NavNode[] = gallerySections.map((section) => ({
  label: section.title,
  href: `/gallery#${section.id}`,
  icon: section.icon,
  children: section.examples.map((example) => ({
    label: example.title,
    href: `/gallery#${example.id}`,
  })),
}));

/** Real href of a knowledge topic by label, so demo links never break. */
export const knowledgeHref = (label: string): string =>
  flattenTree(knowledgeTree).find((item) => item.node.label === label)?.node.href ?? '/knowledge';

/* ------------------------------------------------------------------ */
/* Static WCAG 2.1 contrast calculation from the Clear Paper contract */
/* ------------------------------------------------------------------ */

export const PALETTE = {
  background: '#FAF7F0',
  foreground: '#1A1713',
  card: '#FFFDF8',
  'card-foreground': '#1A1713',
  popover: '#FFFDF8',
  'popover-foreground': '#1A1713',
  primary: '#2F5FD0',
  'primary-foreground': '#FFFFFF',
  secondary: '#F1EBDD',
  'secondary-foreground': '#1A1713',
  muted: '#F1EBDD',
  'muted-foreground': '#4E473D',
  accent: '#E9E1D0',
  'accent-foreground': '#1A1713',
  destructive: '#A11D1D',
  'destructive-foreground': '#FFFFFF',
  border: '#CFC6B4',
  input: '#8C8373',
  ring: '#1F45A8',
  link: '#2F5FD0',
  'link-hover': '#1F45A8',
  success: '#1E6B3A',
  warning: '#8A4A00',
  info: '#0B5D7A',
  selection: '#F5E08C',
  'chart-1': '#2F5FD0',
  'chart-2': '#C2410C',
  'chart-3': '#15803D',
  'chart-4': '#7E22CE',
  'chart-5': '#B45309',
  'chart-6': '#0E7490',
  sidebar: '#F1EBDD',
  'sidebar-foreground': '#1A1713',
  'sidebar-primary': '#2F5FD0',
  'sidebar-primary-foreground': '#FFFFFF',
  'sidebar-accent': '#E9E1D0',
  'sidebar-accent-foreground': '#1A1713',
  'sidebar-border': '#CFC6B4',
  'sidebar-ring': '#1F45A8',
} as const;

export type PaletteToken = keyof typeof PALETTE;

function linearChannel(hexByte: number): number {
  const srgb = hexByte / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = linearChannel(Number.parseInt(clean.slice(0, 2), 16));
  const g = linearChannel(Number.parseInt(clean.slice(2, 4), 16));
  const b = linearChannel(Number.parseInt(clean.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const light = Math.max(lumA, lumB);
  const dark = Math.min(lumA, lumB);
  return (light + 0.05) / (dark + 0.05);
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(2)}:1`;
}

export interface SwatchDef {
  token: PaletteToken;
  hex: string;
  role: string;
  /** Companion token this swatch is paired against for the card readout. */
  against: PaletteToken;
  againstLabel: string;
  minRatio: number | null;
  ratio: number;
  /** Class name for the swatch block background (uses theme utilities, no inline hex). */
  bgClass: string;
}

export interface SwatchGroup {
  id: string;
  title: string;
  note: string;
  swatches: SwatchDef[];
}

const swatch = (
  token: PaletteToken,
  role: string,
  against: PaletteToken,
  againstLabel: string,
  minRatio: number | null,
  bgClass: string,
): SwatchDef => ({
  token,
  hex: PALETTE[token],
  role,
  against,
  againstLabel,
  minRatio,
  ratio: contrastRatio(PALETTE[token], PALETTE[against]),
  bgClass,
});

export const paletteGroups: SwatchGroup[] = [
  {
    id: 'surfaces',
    title: 'Surfaces and text',
    note: 'Warm paper canvas and elevated cards keep glare low while keeping dark ink above 16:1.',
    swatches: [
      swatch('background', 'Page canvas', 'foreground', 'foreground', 4.5, 'bg-background'),
      swatch('foreground', 'Primary ink', 'background', 'background', 4.5, 'bg-foreground'),
      swatch('card', 'Card surface', 'card-foreground', 'card-foreground', 4.5, 'bg-card'),
      swatch(
        'popover',
        'Popover and menu surface',
        'popover-foreground',
        'popover-foreground',
        4.5,
        'bg-popover',
      ),
      swatch(
        'secondary',
        'Secondary surface',
        'secondary-foreground',
        'secondary-foreground',
        4.5,
        'bg-secondary',
      ),
      swatch('muted', 'Muted surface', 'muted-foreground', 'muted-foreground', 4.5, 'bg-muted'),
      swatch('muted-foreground', 'Secondary text', 'background', 'background', 4.5, 'bg-muted-foreground'),
      swatch('accent', 'Hover and active fill', 'accent-foreground', 'accent-foreground', 4.5, 'bg-accent'),
    ],
  },
  {
    id: 'interactive',
    title: 'Interactive, borders and focus',
    note: 'Control borders (--input) pass 3:1; decorative dividers (--border) never carry meaning alone.',
    swatches: [
      swatch('primary', 'Primary action fill', 'primary-foreground', 'primary-foreground', 4.5, 'bg-primary'),
      swatch('primary-foreground', 'Text on primary', 'primary', 'primary', 4.5, 'bg-primary-foreground'),
      swatch('link', 'Resting link text', 'background', 'background', 4.5, 'bg-link'),
      swatch('link-hover', 'Hovered link and link on accent', 'accent', 'accent', 4.5, 'bg-link-hover'),
      swatch('ring', '2px keyboard focus ring', 'background', 'background', 3, 'bg-ring'),
      swatch('input', 'Control border (3.5:1)', 'background', 'background', 3, 'bg-input'),
      swatch('border', 'Decorative divider only', 'background', 'background', null, 'bg-border'),
      swatch('selection', 'Text selection highlight', 'foreground', 'foreground', 4.5, 'bg-selection'),
    ],
  },
  {
    id: 'status',
    title: 'Status tones',
    note: 'Always paired with an icon and a text label, never colour alone.',
    swatches: [
      swatch('success', 'Success state', 'card', 'card', 4.5, 'bg-success'),
      swatch('warning', 'Warning state', 'card', 'card', 4.5, 'bg-warning'),
      swatch(
        'destructive',
        'Error and destructive action',
        'destructive-foreground',
        'destructive-foreground',
        4.5,
        'bg-destructive',
      ),
      swatch('info', 'Informational notice', 'card', 'card', 4.5, 'bg-info'),
    ],
  },
  {
    id: 'charts',
    title: 'Chart series',
    note: 'Six ordered ECharts colours that stay readable on card and canvas backgrounds.',
    swatches: [
      swatch('chart-1', 'Series 1 (blue)', 'card', 'card', 3, 'bg-chart-1'),
      swatch('chart-2', 'Series 2 (vermilion)', 'card', 'card', 3, 'bg-chart-2'),
      swatch('chart-3', 'Series 3 (green)', 'card', 'card', 3, 'bg-chart-3'),
      swatch('chart-4', 'Series 4 (purple)', 'card', 'card', 3, 'bg-chart-4'),
      swatch('chart-5', 'Series 5 (amber)', 'card', 'card', 3, 'bg-chart-5'),
      swatch('chart-6', 'Series 6 (teal)', 'card', 'card', 3, 'bg-chart-6'),
    ],
  },
  {
    id: 'sidebar',
    title: 'Sidebar tokens',
    note: 'Shared by AppSidebar and the shadcn Sidebar primitive.',
    swatches: [
      swatch('sidebar', 'Sidebar surface', 'sidebar-foreground', 'sidebar-foreground', 4.5, 'bg-sidebar'),
      swatch('sidebar-foreground', 'Sidebar text', 'sidebar', 'sidebar', 4.5, 'bg-sidebar-foreground'),
      swatch(
        'sidebar-primary',
        'Sidebar active accent bar',
        'sidebar-primary-foreground',
        'sidebar-primary-foreground',
        4.5,
        'bg-sidebar-primary',
      ),
      swatch(
        'sidebar-accent',
        'Sidebar hover and active row',
        'sidebar-accent-foreground',
        'sidebar-accent-foreground',
        4.5,
        'bg-sidebar-accent',
      ),
      swatch(
        'sidebar-border',
        'Sidebar divider (decorative)',
        'sidebar',
        'sidebar',
        null,
        'bg-sidebar-border',
      ),
      swatch('sidebar-ring', 'Sidebar focus ring', 'sidebar', 'sidebar', 3, 'bg-sidebar-ring'),
    ],
  },
];

export interface ContrastPairRow {
  pair: string;
  fg: PaletteToken;
  bg: PaletteToken;
  ratio: number;
  rule: string;
  min: number | null;
  note: string;
}

const pairRow = (
  pair: string,
  fg: PaletteToken,
  bg: PaletteToken,
  rule: string,
  min: number | null,
  note: string,
): ContrastPairRow => ({
  pair,
  fg,
  bg,
  ratio: contrastRatio(PALETTE[fg], PALETTE[bg]),
  rule,
  min,
  note,
});

export const contrastPairs: ContrastPairRow[] = [
  pairRow('Body text on canvas', 'foreground', 'background', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow('Card text on card', 'card-foreground', 'card', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow(
    'Muted text on canvas',
    'muted-foreground',
    'background',
    'Text >= 4.5:1',
    4.5,
    'Passes AAA (7:1+)',
  ),
  pairRow('Muted text on muted', 'muted-foreground', 'muted', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow('Muted text on accent', 'muted-foreground', 'accent', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow('Primary button text', 'primary-foreground', 'primary', 'Text >= 4.5:1', 4.5, 'Passes AA'),
  pairRow(
    'Destructive button text',
    'destructive-foreground',
    'destructive',
    'Text >= 4.5:1',
    4.5,
    'Passes AAA (7:1+)',
  ),
  pairRow('Link on canvas', 'link', 'background', 'Text >= 4.5:1', 4.5, 'Passes AA'),
  pairRow(
    'Link vs body text',
    'link',
    'foreground',
    'No-underline >= 3:1',
    3,
    'Distinguishable without underline',
  ),
  pairRow(
    'Link on accent (do not use)',
    'link',
    'accent',
    'Avoid; use link-hover',
    4.5,
    '4.40:1; use --link-hover on accent',
  ),
  pairRow(
    'Link hover on accent',
    'link-hover',
    'accent',
    'Text >= 4.5:1',
    4.5,
    'Required for links on accent',
  ),
  pairRow('Selection highlight', 'foreground', 'selection', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow('Success text on card', 'success', 'card', 'Text >= 4.5:1', 4.5, 'Passes AA'),
  pairRow('Warning text on card', 'warning', 'card', 'Text >= 4.5:1', 4.5, 'Passes AA'),
  pairRow('Info text on card', 'info', 'card', 'Text >= 4.5:1', 4.5, 'Passes AAA (7:1+)'),
  pairRow('Control border on canvas', 'input', 'background', 'UI >= 3:1', 3, 'Inputs, checkboxes, switches'),
  pairRow('Focus ring on canvas', 'ring', 'background', 'UI >= 3:1', 3, '2px solid, 2px offset'),
  pairRow('Focus ring on sidebar', 'sidebar-ring', 'sidebar', 'UI >= 3:1', 3, 'Visible on sidebar rows'),
  pairRow(
    'Decorative divider',
    'border',
    'background',
    'Decorative only',
    null,
    'Not relied on for hit target edges',
  ),
];
