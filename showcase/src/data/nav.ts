// Shared navigation data for the header, mega menu, mobile nav, sidebar,
// breadcrumbs and command palette.
//
// knowledgeTree has 5 top categories. Each goes 4 levels deep:
// category > subcategory > topic > subtopic (140 nodes in total).
// Every href is a real route built by src/pages/knowledge/[...slug].astro.

export interface NavNode {
  label: string;
  href: string;
  /** lucide-react icon name, for example "Accessibility". */
  icon?: string;
  children?: NavNode[];
}

export interface Crumb {
  label: string;
  href: string;
}

interface Seed {
  label: string;
  icon?: string;
  children?: Seed[];
}

const seed = (label: string, children?: Seed[], icon?: string): Seed => ({ label, icon, children });
const leaves = (...labels: string[]): Seed[] => labels.map(label => seed(label));

export const slugify = (label: string): string =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const build = (seeds: Seed[], base: string): NavNode[] =>
  seeds.map(item => {
    const href = `${base}/${slugify(item.label)}`;
    const node: NavNode = { label: item.label, href };
    if (item.icon) node.icon = item.icon;
    if (item.children?.length) node.children = build(item.children, href);
    return node;
  });

const knowledgeSeeds: Seed[] = [
  seed(
    'Accessibility',
    [
      seed('Perception', [
        seed('Contrast', leaves('Text contrast', 'Non-text contrast', 'Contrast tools')),
        seed('Text resizing', leaves('Zoom and reflow', 'Text spacing', 'Relative units')),
      ]),
      seed('Operation', [
        seed('Keyboard', leaves('Focus order', 'Focus visible', 'Keyboard traps')),
        seed('Pointer', leaves('Target size', 'Pointer cancellation', 'Dragging alternatives')),
      ]),
      seed('Understanding', [
        seed('Forms', leaves('Visible labels', 'Error messages', 'Autocomplete')),
        seed('Language', leaves('Plain language', 'Page language', 'Reading level')),
      ]),
    ],
    'Accessibility',
  ),
  seed(
    'Typography',
    [
      seed('Typefaces', [
        seed('Atkinson Hyperlegible', leaves('Next for text', 'Mono for code', 'Character shapes')),
        seed('Fallbacks', leaves('System stacks', 'Devanagari and Odia', 'Font loading')),
      ]),
      seed('Text layout', [
        seed('Measure', leaves('Line length', 'Line height', 'Paragraph spacing')),
        seed('Hierarchy', leaves('Heading scale', 'Font weight', 'Emphasis')),
      ]),
      seed('Code text', [
        seed('Code blocks', leaves('Syntax colors', 'Line numbers', 'Line wrapping')),
        seed('Inline code', leaves('Keyboard keys', 'Variable names', 'File paths')),
      ]),
    ],
    'Type',
  ),
  seed(
    'Color',
    [
      seed('Palette', [
        seed('Surfaces', leaves('Canvas', 'Card', 'Sidebar surface')),
        seed('Text colors', leaves('Foreground', 'Muted text', 'Link colors')),
      ]),
      seed('Status colors', [
        seed('Feedback', leaves('Success', 'Warning', 'Destructive')),
        seed('Information', leaves('Info', 'Selection', 'Focus ring')),
      ]),
      seed('Chart colors', [
        seed('Categorical', leaves('Six-color order', 'Color-blind safety', 'Direct labels')),
        seed('Sequential', leaves('Color ramps', 'Heatmaps', 'Legends')),
      ]),
    ],
    'Palette',
  ),
  seed(
    'Layout',
    [
      seed('Navigation', [
        seed('Header', leaves('Mega menu', 'Sticky rules', 'Mobile sheet')),
        seed('Sidebar', leaves('Nested levels', 'Icon rail', 'Active state')),
      ]),
      seed('Page structure', [
        seed('Landmarks', leaves('Skip link', 'Main region', 'Footer region')),
        seed('Breadcrumbs', leaves('Trail order', 'Current page', 'Long trails')),
      ]),
      seed('Responsive design', [
        seed('Breakpoints', leaves('Small screens', 'Desktop screens', 'High zoom')),
        seed('Grids', leaves('Columns', 'Gaps', 'Containers')),
      ]),
    ],
    'LayoutTemplate',
  ),
  seed(
    'Components',
    [
      seed('Inputs', [
        seed('Text fields', leaves('Field labels', 'Help text', 'Validation')),
        seed('Choice controls', leaves('Checkbox', 'Radio group', 'Switch')),
      ]),
      seed('Overlays', [
        seed('Dialogs', leaves('Focus trap', 'Close actions', 'Alert dialog')),
        seed('Menus', leaves('Dropdown menu', 'Context menu', 'Command palette')),
      ]),
      seed('Data display', [
        seed('Tables', leaves('Sorting', 'Filtering', 'Virtualization')),
        seed('Charts', leaves('Line chart', 'Bar chart', 'Table fallback')),
      ]),
    ],
    'Shapes',
  ),
];

export const knowledgeTree: NavNode[] = build(knowledgeSeeds, '/knowledge');

export const templateNav: NavNode[] = [
  {
    label: 'Marketing',
    href: '/templates#marketing',
    icon: 'Megaphone',
    children: [
      { label: 'Landing page', href: '/templates/landing' },
      { label: 'Pricing', href: '/templates/pricing' },
      { label: 'Blog index', href: '/templates/blog' },
      { label: 'Article', href: '/templates/article' },
    ],
  },
  {
    label: 'Product',
    href: '/templates#product',
    icon: 'LayoutDashboard',
    children: [
      { label: 'Dashboard', href: '/templates/dashboard' },
      { label: 'Settings', href: '/templates/settings' },
      { label: 'Tools', href: '/templates/tools' },
      { label: 'Calculator', href: '/templates/calculator' },
    ],
  },
  {
    label: 'System pages',
    href: '/templates#system',
    icon: 'FileCog',
    children: [
      { label: 'Sign in', href: '/templates/auth' },
      { label: 'Error page', href: '/templates/error' },
      { label: 'Docs layout', href: '/templates/docs-layout' },
    ],
  },
];

export const siteNav: NavNode[] = [
  { label: 'Gallery', href: '/gallery', icon: 'Shapes' },
  { label: 'Templates', href: '/templates', icon: 'LayoutTemplate', children: templateNav },
  { label: 'Knowledge', href: '/knowledge', icon: 'BookOpen', children: knowledgeTree },
  { label: 'App demo', href: '/app', icon: 'AppWindow' },
  { label: 'Docs', href: '/docs/', icon: 'FileText' },
  { label: 'Blog', href: '/blog/', icon: 'Newspaper' },
];

export interface FlatNode {
  node: NavNode;
  /** Ancestors first, the node itself last. */
  trail: NavNode[];
}

export const flattenTree = (tree: NavNode[], parents: NavNode[] = []): FlatNode[] =>
  tree.flatMap(node => {
    const trail = [...parents, node];
    return [{ node, trail }, ...flattenTree(node.children ?? [], trail)];
  });

/** Finds a node and its ancestors by href, or undefined. */
export const findTrail = (tree: NavNode[], href: string): NavNode[] | undefined => {
  const clean = href.replace(/\/$/, '');
  return flattenTree(tree).find(item => item.node.href === clean)?.trail;
};

/** Breadcrumbs for a knowledge page: Home > Knowledge > ...trail. */
export const knowledgeCrumbs = (href: string): Crumb[] => [
  { label: 'Home', href: '/' },
  { label: 'Knowledge', href: '/knowledge' },
  ...(findTrail(knowledgeTree, href) ?? []).map(({ label, href: nodeHref }) => ({
    label,
    href: nodeHref,
  })),
];
