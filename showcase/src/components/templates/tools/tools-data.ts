// Sample data for the tools directory template: 64 small browser tools in 8
// categories. Every guide link points at a real route in this showcase.

export const TOOL_CATEGORIES = [
  { id: 'text', label: 'Text and writing' },
  { id: 'code', label: 'Code and data' },
  { id: 'color', label: 'Color and contrast' },
  { id: 'a11y', label: 'Accessibility checks' },
  { id: 'media', label: 'Images and media' },
  { id: 'math', label: 'Money and math' },
  { id: 'time', label: 'Dates and time' },
  { id: 'security', label: 'Privacy and security' },
] as const;

export type CategoryId = (typeof TOOL_CATEGORIES)[number]['id'];

export type ToolTag = 'offline' | 'no-account' | 'open-source' | 'batch';

/** Filter chips: the four tags plus "new", which comes from the added date. */
export type FilterChip = ToolTag | 'new';

export const FILTER_CHIPS: { id: FilterChip; label: string }[] = [
  { id: 'offline', label: 'Works offline' },
  { id: 'no-account', label: 'No account' },
  { id: 'open-source', label: 'Open source' },
  { id: 'batch', label: 'Batch mode' },
  { id: 'new', label: 'New' },
];

export const TAG_LABEL: Record<ToolTag, string> = {
  offline: 'Offline',
  'no-account': 'No account',
  'open-source': 'Open source',
  batch: 'Batch',
};

/** Tools added on or after this day count as new. */
export const NEW_SINCE = '2026-11-01';

export type ToolIconName =
  | 'Type'
  | 'CaseSensitive'
  | 'Gauge'
  | 'MessageSquareText'
  | 'Diff'
  | 'ListX'
  | 'Replace'
  | 'Link2'
  | 'Braces'
  | 'Sheet'
  | 'FileCode'
  | 'Regex'
  | 'Binary'
  | 'Link'
  | 'KeyRound'
  | 'Database'
  | 'Contrast'
  | 'Palette'
  | 'Pipette'
  | 'Eye'
  | 'Blend'
  | 'ScanLine'
  | 'Focus'
  | 'Heading'
  | 'ImagePlus'
  | 'Target'
  | 'ListOrdered'
  | 'Smartphone'
  | 'AlignLeft'
  | 'Tag'
  | 'Accessibility'
  | 'Shrink'
  | 'Scaling'
  | 'FileImage'
  | 'Code'
  | 'AppWindow'
  | 'Film'
  | 'QrCode'
  | 'Crop'
  | 'Landmark'
  | 'Percent'
  | 'TrendingUp'
  | 'ArrowLeftRight'
  | 'Ruler'
  | 'Users'
  | 'Calculator'
  | 'Ratio'
  | 'CalendarRange'
  | 'Globe'
  | 'Clock'
  | 'Timer'
  | 'CalendarDays'
  | 'CalendarClock'
  | 'CalendarCheck'
  | 'Hourglass'
  | 'Lock'
  | 'ShieldCheck'
  | 'Hash'
  | 'Fingerprint'
  | 'MapPinOff'
  | 'FileLock2'
  | 'ShieldAlert';

export interface Tool {
  id: string;
  name: string;
  summary: string;
  category: CategoryId;
  icon: ToolIconName;
  tags: ToolTag[];
  /** Uses in the last 7 days. */
  weeklyUses: number;
  /** Day the tool was added, YYYY-MM-DD. */
  added: string;
  input: string;
  output: string;
  guide: { label: string; href: string };
}

const K = '/knowledge';

export const tools: Tool[] = [
  // Text and writing
  {
    id: 'word-counter',
    name: 'Word counter',
    summary: 'Counts words, characters and sentences as you type, and estimates reading time.',
    category: 'text',
    icon: 'Type',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 18420,
    added: '2025-03-14',
    input: 'Any text, typed or pasted',
    output: 'Word, character and sentence counts, plus reading time at 200 words a minute',
    guide: { label: 'Reading level', href: `${K}/accessibility/understanding/language/reading-level` },
  },
  {
    id: 'case-converter',
    name: 'Case converter',
    summary: 'Switches text between sentence case, title case, lower case and kebab-case.',
    category: 'text',
    icon: 'CaseSensitive',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 9310,
    added: '2025-04-02',
    input: 'One line or many lines of text',
    output: 'The same text in the case you pick, ready to copy',
    guide: { label: 'Emphasis', href: `${K}/typography/text-layout/hierarchy/emphasis` },
  },
  {
    id: 'readability-score',
    name: 'Readability score',
    summary: 'Grades text with Flesch reading ease and flags sentences longer than 25 words.',
    category: 'text',
    icon: 'Gauge',
    tags: ['no-account'],
    weeklyUses: 7640,
    added: '2025-06-19',
    input: 'A paragraph or a whole article',
    output: 'A score from 0 to 100, a school grade and a list of long sentences',
    guide: { label: 'Plain language', href: `${K}/accessibility/understanding/language/plain-language` },
  },
  {
    id: 'plain-language-checker',
    name: 'Plain language checker',
    summary: 'Suggests short, everyday words for jargon such as "utilize" and "facilitate".',
    category: 'text',
    icon: 'MessageSquareText',
    tags: ['no-account', 'open-source'],
    weeklyUses: 5120,
    added: '2026-11-18',
    input: 'Draft text, such as a help page or an email',
    output: 'Each hard word with a plainer choice you can accept or skip',
    guide: { label: 'Plain language', href: `${K}/accessibility/understanding/language/plain-language` },
  },
  {
    id: 'text-diff',
    name: 'Text diff',
    summary: 'Compares two versions line by line and marks added and removed lines with + and - signs.',
    category: 'text',
    icon: 'Diff',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 11280,
    added: '2025-02-07',
    input: 'An old and a new version of the same text',
    output: 'A side-by-side or inline view of every change',
    guide: { label: 'Line numbers', href: `${K}/typography/code-text/code-blocks/line-numbers` },
  },
  {
    id: 'duplicate-line-remover',
    name: 'Duplicate line remover',
    summary: 'Removes repeated lines from a list and can sort what is left from A to Z.',
    category: 'text',
    icon: 'ListX',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 4210,
    added: '2025-08-30',
    input: 'A list with one item per line',
    output: 'The list without repeats, and how many lines were removed',
    guide: { label: 'Sorting', href: `${K}/components/data-display/tables/sorting` },
  },
  {
    id: 'find-and-replace',
    name: 'Find and replace',
    summary: 'Replaces text in bulk with plain words or regular expressions, with a preview first.',
    category: 'text',
    icon: 'Replace',
    tags: ['offline', 'no-account'],
    weeklyUses: 6890,
    added: '2025-05-11',
    input: 'Your text, a search term and a replacement',
    output: 'A preview of each change, then the updated text',
    guide: { label: 'Variable names', href: `${K}/typography/code-text/inline-code/variable-names` },
  },
  {
    id: 'slug-generator',
    name: 'Slug generator',
    summary: 'Turns a page title into a clean URL slug such as "plain-text-tips".',
    category: 'text',
    icon: 'Link2',
    tags: ['offline', 'no-account', 'open-source', 'batch'],
    weeklyUses: 8030,
    added: '2025-09-22',
    input: 'One title or a list of titles',
    output: 'Lower-case slugs with hyphens and no accents',
    guide: { label: 'Breadcrumb trail order', href: `${K}/layout/page-structure/breadcrumbs/trail-order` },
  },

  // Code and data
  {
    id: 'json-formatter',
    name: 'JSON formatter',
    summary: 'Pretty-prints and validates JSON, and points to the line and column of the first error.',
    category: 'code',
    icon: 'Braces',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 24310,
    added: '2025-01-10',
    input: 'JSON text or a .json file',
    output: 'Indented JSON, or the exact place where it breaks',
    guide: { label: 'Syntax colors', href: `${K}/typography/code-text/code-blocks/syntax-colors` },
  },
  {
    id: 'csv-to-json',
    name: 'CSV to JSON',
    summary: 'Converts CSV rows into a JSON array and detects number and date columns.',
    category: 'code',
    icon: 'Sheet',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 10450,
    added: '2025-03-28',
    input: 'A CSV file with a header row',
    output: 'A JSON array with one object per row',
    guide: { label: 'Filtering tables', href: `${K}/components/data-display/tables/filtering` },
  },
  {
    id: 'yaml-validator',
    name: 'YAML validator',
    summary: 'Checks YAML for tab characters, uneven indents and duplicate keys.',
    category: 'code',
    icon: 'FileCode',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 6120,
    added: '2025-07-04',
    input: 'A YAML file, such as a CI workflow',
    output: 'A pass message or a list of problems with line numbers',
    guide: { label: 'Line numbers', href: `${K}/typography/code-text/code-blocks/line-numbers` },
  },
  {
    id: 'regex-tester',
    name: 'Regex tester',
    summary: 'Tests a regular expression against sample text and lists every match and group.',
    category: 'code',
    icon: 'Regex',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 15780,
    added: '2025-02-19',
    input: 'A pattern, flags and some sample text',
    output: 'Each match with its position and captured groups',
    guide: { label: 'Variable names', href: `${K}/typography/code-text/inline-code/variable-names` },
  },
  {
    id: 'base64-encoder',
    name: 'Base64 encoder',
    summary: 'Encodes and decodes Base64 text and files, including the URL-safe variant.',
    category: 'code',
    icon: 'Binary',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 9870,
    added: '2025-04-15',
    input: 'Plain text, Base64 text or a small file',
    output: 'The encoded or decoded result, with a copy button',
    guide: { label: 'File paths', href: `${K}/typography/code-text/inline-code/file-paths` },
  },
  {
    id: 'url-encoder',
    name: 'URL encoder',
    summary: 'Percent-encodes query strings and decodes long links copied from emails.',
    category: 'code',
    icon: 'Link',
    tags: ['offline', 'no-account'],
    weeklyUses: 7350,
    added: '2025-05-30',
    input: 'A URL or a query string',
    output: 'The encoded or decoded URL, with each parameter on its own line',
    guide: { label: 'File paths', href: `${K}/typography/code-text/inline-code/file-paths` },
  },
  {
    id: 'jwt-decoder',
    name: 'JWT decoder',
    summary: 'Shows the header and claims of a JSON Web Token and says when it expires.',
    category: 'code',
    icon: 'KeyRound',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 12940,
    added: '2025-06-08',
    input: 'A token that starts with "eyJ"',
    output: 'Readable header and claims, and the expiry time in your time zone',
    guide: { label: 'Help text', href: `${K}/components/inputs/text-fields/help-text` },
  },
  {
    id: 'sql-formatter',
    name: 'SQL formatter',
    summary: 'Indents SQL queries and puts keywords in upper case so joins are easy to follow.',
    category: 'code',
    icon: 'Database',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 8460,
    added: '2026-11-25',
    input: 'One or more SQL statements',
    output: 'Formatted SQL for PostgreSQL, MySQL or SQLite',
    guide: { label: 'Line wrapping', href: `${K}/typography/code-text/code-blocks/line-wrapping` },
  },

  // Color and contrast
  {
    id: 'contrast-checker',
    name: 'Contrast checker',
    summary: 'Measures the contrast ratio of two colors and says whether text passes WCAG AA and AAA.',
    category: 'color',
    icon: 'Contrast',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 21560,
    added: '2025-01-05',
    input: 'A text color and a background color',
    output: 'The ratio, such as 7.2:1, with a pass or fail for each level',
    guide: { label: 'Text contrast', href: `${K}/accessibility/perception/contrast/text-contrast` },
  },
  {
    id: 'palette-builder',
    name: 'Palette builder',
    summary: 'Builds a light palette from one brand color and checks every text pair at 4.5:1.',
    category: 'color',
    icon: 'Palette',
    tags: ['no-account', 'open-source'],
    weeklyUses: 9430,
    added: '2025-08-12',
    input: 'One brand color in hex',
    output: 'Surface, text, border and status colors as CSS variables',
    guide: { label: 'Canvas color', href: `${K}/color/palette/surfaces/canvas` },
  },
  {
    id: 'color-converter',
    name: 'Color converter',
    summary: 'Converts between hex, RGB, HSL and OKLCH, with a copy button for each format.',
    category: 'color',
    icon: 'Pipette',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 13870,
    added: '2025-02-25',
    input: 'A color in any CSS format',
    output: 'The same color in four formats',
    guide: { label: 'Foreground color', href: `${K}/color/palette/text-colors/foreground` },
  },
  {
    id: 'color-blindness-simulator',
    name: 'Color blindness simulator',
    summary: 'Shows a screenshot as people with protanopia, deuteranopia or tritanopia see it.',
    category: 'color',
    icon: 'Eye',
    tags: ['no-account'],
    weeklyUses: 7210,
    added: '2025-10-03',
    input: 'A screenshot or a design file export',
    output: 'Three simulated views next to the original',
    guide: { label: 'Color-blind safety', href: `${K}/color/chart-colors/categorical/color-blind-safety` },
  },
  {
    id: 'chart-palette-checker',
    name: 'Chart palette checker',
    summary: 'Checks that chart colors differ enough from each other and from the background.',
    category: 'color',
    icon: 'Blend',
    tags: ['no-account', 'open-source'],
    weeklyUses: 3980,
    added: '2026-11-12',
    input: 'Up to eight series colors and a background',
    output: 'Pairs that are too close, and a suggested order',
    guide: { label: 'Six-color order', href: `${K}/color/chart-colors/categorical/six-color-order` },
  },
  {
    id: 'gradient-contrast-scan',
    name: 'Gradient contrast scan',
    summary: 'Finds the weakest contrast point where text sits over a gradient or a photo.',
    category: 'color',
    icon: 'ScanLine',
    tags: ['no-account'],
    weeklyUses: 2840,
    added: '2025-11-20',
    input: 'A screenshot and the area that holds text',
    output: 'The lowest ratio and where it is, marked on the image',
    guide: { label: 'Contrast tools', href: `${K}/accessibility/perception/contrast/contrast-tools` },
  },
  {
    id: 'focus-ring-checker',
    name: 'Focus ring checker',
    summary: 'Checks that a focus outline has 3:1 contrast against both the control and the page.',
    category: 'color',
    icon: 'Focus',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 4560,
    added: '2025-07-21',
    input: 'Ring, control and page colors',
    output: 'Two ratios with a pass or fail for each',
    guide: { label: 'Focus ring color', href: `${K}/color/status-colors/information/focus-ring` },
  },
  {
    id: 'link-color-checker',
    name: 'Link color checker',
    summary: 'Checks link color against the background and against the body text next to it.',
    category: 'color',
    icon: 'Link',
    tags: ['offline', 'no-account'],
    weeklyUses: 3620,
    added: '2025-09-09',
    input: 'Link, body text and background colors',
    output: 'Both ratios, and whether links need an underline at rest',
    guide: { label: 'Link colors', href: `${K}/color/palette/text-colors/link-colors` },
  },

  // Accessibility checks
  {
    id: 'heading-outline',
    name: 'Heading outline',
    summary: 'Lists the headings on a page as a tree and flags skipped levels.',
    category: 'a11y',
    icon: 'Heading',
    tags: ['no-account', 'open-source'],
    weeklyUses: 8740,
    added: '2025-03-03',
    input: 'A page URL or pasted HTML',
    output: 'An indented outline with warnings for missing or skipped levels',
    guide: { label: 'Heading scale', href: `${K}/typography/text-layout/hierarchy/heading-scale` },
  },
  {
    id: 'alt-text-helper',
    name: 'Alt text helper',
    summary:
      'Guides you through alt text: what the image shows, why it is there, and when to leave it empty.',
    category: 'a11y',
    icon: 'ImagePlus',
    tags: ['no-account'],
    weeklyUses: 6650,
    added: '2025-05-17',
    input: 'An image and a sentence about where it appears',
    output: 'A short alt text draft, or advice to mark the image as decorative',
    guide: { label: 'Plain language', href: `${K}/accessibility/understanding/language/plain-language` },
  },
  {
    id: 'target-size-checker',
    name: 'Target size checker',
    summary: 'Measures clickable areas on a page and lists those smaller than 24 by 24 pixels.',
    category: 'a11y',
    icon: 'Target',
    tags: ['no-account', 'open-source'],
    weeklyUses: 5340,
    added: '2025-08-01',
    input: 'A page URL',
    output: 'Small targets outlined on a screenshot, with their sizes',
    guide: { label: 'Target size', href: `${K}/accessibility/operation/pointer/target-size` },
  },
  {
    id: 'focus-order-viewer',
    name: 'Focus order viewer',
    summary: 'Numbers every focusable element in tab order so you can spot jumps.',
    category: 'a11y',
    icon: 'ListOrdered',
    tags: ['no-account', 'open-source'],
    weeklyUses: 4870,
    added: '2025-06-26',
    input: 'A page URL',
    output: 'Numbered badges on each control and a list in tab order',
    guide: { label: 'Focus order', href: `${K}/accessibility/operation/keyboard/focus-order` },
  },
  {
    id: 'reflow-tester',
    name: 'Reflow tester',
    summary: 'Loads a page at 320 CSS pixels wide and reports anything that scrolls sideways.',
    category: 'a11y',
    icon: 'Smartphone',
    tags: ['no-account'],
    weeklyUses: 3910,
    added: '2026-11-04',
    input: 'A page URL',
    output: 'A narrow screenshot and a list of elements wider than the screen',
    guide: { label: 'Zoom and reflow', href: `${K}/accessibility/perception/text-resizing/zoom-and-reflow` },
  },
  {
    id: 'text-spacing-test',
    name: 'Text spacing test',
    summary: 'Applies the WCAG text spacing values and shows text that gets cut off.',
    category: 'a11y',
    icon: 'AlignLeft',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 2760,
    added: '2025-10-14',
    input: 'The page you have open',
    output: 'The page with wider spacing, and clipped text outlined',
    guide: { label: 'Text spacing', href: `${K}/accessibility/perception/text-resizing/text-spacing` },
  },
  {
    id: 'form-label-audit',
    name: 'Form label audit',
    summary: 'Finds fields with no visible label, with placeholder-only labels or with mismatched names.',
    category: 'a11y',
    icon: 'Tag',
    tags: ['no-account'],
    weeklyUses: 3480,
    added: '2025-09-28',
    input: 'A page URL with a form',
    output: 'Each field with its visible label, its accessible name and any problem',
    guide: { label: 'Visible labels', href: `${K}/accessibility/understanding/forms/visible-labels` },
  },
  {
    id: 'aria-role-reference',
    name: 'ARIA role reference',
    summary: 'Looks up an ARIA role and shows its required states, keyboard keys and a native HTML option.',
    category: 'a11y',
    icon: 'Accessibility',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 6020,
    added: '2025-04-22',
    input: 'A role name, such as "tablist"',
    output: 'Required attributes, expected keys and the HTML element to use instead',
    guide: { label: 'Focus visible', href: `${K}/accessibility/operation/keyboard/focus-visible` },
  },

  // Images and media
  {
    id: 'image-compressor',
    name: 'Image compressor',
    summary: 'Shrinks JPEG, PNG and WebP files in the browser and shows the size you save.',
    category: 'media',
    icon: 'Shrink',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 19870,
    added: '2025-01-22',
    input: 'Up to 50 images at a time',
    output: 'Smaller files with the before and after size of each',
    guide: { label: 'Small screens', href: `${K}/layout/responsive-design/breakpoints/small-screens` },
  },
  {
    id: 'image-resizer',
    name: 'Image resizer',
    summary: 'Resizes images to exact widths, such as 640, 1280 and 1920 pixels, for responsive sets.',
    category: 'media',
    icon: 'Scaling',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 14320,
    added: '2025-02-11',
    input: 'Images and a list of target widths',
    output: 'One file per width, plus a ready srcset attribute',
    guide: { label: 'Small screens', href: `${K}/layout/responsive-design/breakpoints/small-screens` },
  },
  {
    id: 'avif-webp-converter',
    name: 'AVIF and WebP converter',
    summary: 'Converts photos to AVIF or WebP and compares quality side by side.',
    category: 'media',
    icon: 'FileImage',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 8120,
    added: '2025-07-30',
    input: 'JPEG or PNG photos',
    output: 'AVIF or WebP files and a quality slider to compare',
    guide: { label: 'Desktop screens', href: `${K}/layout/responsive-design/breakpoints/desktop-screens` },
  },
  {
    id: 'svg-optimizer',
    name: 'SVG optimizer',
    summary: 'Removes editor metadata from SVG files and keeps the title element for screen readers.',
    category: 'media',
    icon: 'Code',
    tags: ['offline', 'no-account', 'open-source', 'batch'],
    weeklyUses: 7560,
    added: '2025-05-05',
    input: 'SVG files exported from a design tool',
    output: 'Smaller SVG files with the same look',
    guide: { label: 'Non-text contrast', href: `${K}/accessibility/perception/contrast/non-text-contrast` },
  },
  {
    id: 'favicon-generator',
    name: 'Favicon generator',
    summary: 'Makes favicon.svg, a 32 pixel PNG and an Apple touch icon from one image.',
    category: 'media',
    icon: 'AppWindow',
    tags: ['no-account'],
    weeklyUses: 6470,
    added: '2025-06-14',
    input: 'A square image or SVG logo',
    output: 'Three icon files and the HTML link tags',
    guide: { label: 'Install Clear Paper', href: '/docs/getting-started/install/' },
  },
  {
    id: 'caption-editor',
    name: 'Caption editor',
    summary: 'Edits WebVTT captions on a timeline and keeps each line under 42 characters.',
    category: 'media',
    icon: 'Film',
    tags: ['no-account', 'open-source'],
    weeklyUses: 3290,
    added: '2025-11-02',
    input: 'A video and an optional .vtt file',
    output: 'A clean .vtt file with timed captions',
    guide: { label: 'Line length', href: `${K}/typography/text-layout/measure/line-length` },
  },
  {
    id: 'qr-code-maker',
    name: 'QR code maker',
    summary: 'Makes a QR code for a link, dark on light by default, with the quiet zone scanners need.',
    category: 'media',
    icon: 'QrCode',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 16750,
    added: '2025-03-19',
    input: 'A link or short text',
    output: 'An SVG or PNG code you can print or share',
    guide: { label: 'Non-text contrast', href: `${K}/accessibility/perception/contrast/non-text-contrast` },
  },
  {
    id: 'social-image-cropper',
    name: 'Social image cropper',
    summary: 'Crops one image into link preview sizes, with safe margins for text.',
    category: 'media',
    icon: 'Crop',
    tags: ['offline', 'no-account'],
    weeklyUses: 4180,
    added: '2026-11-28',
    input: 'One wide image',
    output: 'Crops at 1200 by 630 and 1080 by 1080 pixels',
    guide: { label: 'Containers', href: `${K}/layout/responsive-design/grids/containers` },
  },

  // Money and math
  {
    id: 'loan-calculator',
    name: 'Loan repayment calculator',
    summary: 'Works out monthly payments, total interest and a full repayment schedule.',
    category: 'math',
    icon: 'Landmark',
    tags: ['offline', 'no-account'],
    weeklyUses: 22640,
    added: '2025-01-15',
    input: 'Loan amount, yearly interest rate and term',
    output: 'Monthly payment, total cost and a month-by-month table',
    guide: { label: 'Calculator template', href: '/templates/calculator' },
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage calculator',
    summary: 'Answers "what is X% of Y", percent change and percent difference.',
    category: 'math',
    icon: 'Percent',
    tags: ['offline', 'no-account'],
    weeklyUses: 17980,
    added: '2025-02-02',
    input: 'Two numbers',
    output: 'The result and the formula used to get it',
    guide: { label: 'Calculator template', href: '/templates/calculator' },
  },
  {
    id: 'compound-interest',
    name: 'Compound interest calculator',
    summary: 'Projects savings with monthly deposits and compares yearly and monthly compounding.',
    category: 'math',
    icon: 'TrendingUp',
    tags: ['offline', 'no-account'],
    weeklyUses: 11460,
    added: '2025-04-08',
    input: 'Starting amount, monthly deposit, rate and years',
    output: 'Final balance and a line chart with a table fallback',
    guide: { label: 'Line chart', href: `${K}/components/data-display/charts/line-chart` },
  },
  {
    id: 'currency-converter',
    name: 'Currency converter',
    summary: 'Converts between 30 currencies with daily reference rates and shows the rate date.',
    category: 'math',
    icon: 'ArrowLeftRight',
    tags: ['no-account'],
    weeklyUses: 15210,
    added: '2025-03-11',
    input: 'An amount and two currencies',
    output: 'The converted amount and the rate it used',
    guide: { label: 'Validation', href: `${K}/components/inputs/text-fields/validation` },
  },
  {
    id: 'unit-converter',
    name: 'Unit converter',
    summary: 'Converts length, weight, volume and temperature between metric and imperial units.',
    category: 'math',
    icon: 'Ruler',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 13050,
    added: '2025-05-25',
    input: 'A value and a unit',
    output: 'The value in every related unit',
    guide: { label: 'Relative units', href: `${K}/accessibility/perception/text-resizing/relative-units` },
  },
  {
    id: 'bill-splitter',
    name: 'Bill splitter',
    summary: 'Splits a bill between people, with a tip and uneven shares, rounded to the cent.',
    category: 'math',
    icon: 'Users',
    tags: ['offline', 'no-account'],
    weeklyUses: 5730,
    added: '2025-08-19',
    input: 'Bill total, tip percent and each share',
    output: 'What each person pays, adding up to the exact total',
    guide: { label: 'Validation', href: `${K}/components/inputs/text-fields/validation` },
  },
  {
    id: 'sales-tax-calculator',
    name: 'Sales tax calculator',
    summary: 'Adds or removes sales tax or VAT from a price at any rate.',
    category: 'math',
    icon: 'Calculator',
    tags: ['offline', 'no-account'],
    weeklyUses: 6940,
    added: '2025-06-30',
    input: 'A price and a tax rate',
    output: 'Net price, tax amount and gross price',
    guide: { label: 'Calculator template', href: '/templates/calculator' },
  },
  {
    id: 'rem-pixel-converter',
    name: 'Rem and pixel converter',
    summary: 'Converts between rem and pixels at any root size, including 100 to 150 percent text.',
    category: 'math',
    icon: 'Ratio',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 9120,
    added: '2026-11-08',
    input: 'A value in rem or pixels and a root size',
    output: 'The converted value at each text size step',
    guide: { label: 'Relative units', href: `${K}/accessibility/perception/text-resizing/relative-units` },
  },

  // Dates and time
  {
    id: 'date-difference',
    name: 'Date difference',
    summary: 'Counts the days, weeks and working days between two dates.',
    category: 'time',
    icon: 'CalendarRange',
    tags: ['offline', 'no-account'],
    weeklyUses: 12380,
    added: '2025-02-14',
    input: 'A start date and an end date',
    output: 'Total days, full weeks and working days',
    guide: { label: 'Field labels', href: `${K}/components/inputs/text-fields/field-labels` },
  },
  {
    id: 'time-zone-planner',
    name: 'Time zone planner',
    summary: 'Finds a meeting time inside working hours across up to six cities.',
    category: 'time',
    icon: 'Globe',
    tags: ['no-account'],
    weeklyUses: 10920,
    added: '2025-03-24',
    input: 'Cities and working hours for each',
    output: 'A shaded grid of hours with the best overlap marked',
    guide: { label: 'Heatmaps', href: `${K}/color/chart-colors/sequential/heatmaps` },
  },
  {
    id: 'unix-timestamp-converter',
    name: 'Unix timestamp converter',
    summary: 'Converts Unix seconds and milliseconds to readable dates in UTC and your local time.',
    category: 'time',
    icon: 'Clock',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 9640,
    added: '2025-04-29',
    input: 'A timestamp or a date',
    output: 'Both forms, plus ISO 8601 text',
    guide: { label: 'Variable names', href: `${K}/typography/code-text/inline-code/variable-names` },
  },
  {
    id: 'countdown-timer',
    name: 'Countdown timer',
    summary: 'Counts down to a date and time with a large, readable display and no flashing.',
    category: 'time',
    icon: 'Timer',
    tags: ['offline', 'no-account'],
    weeklyUses: 4890,
    added: '2025-07-12',
    input: 'A target date and time',
    output: 'Days, hours and minutes left, updated once a minute',
    guide: { label: 'Heading scale', href: `${K}/typography/text-layout/hierarchy/heading-scale` },
  },
  {
    id: 'week-number-finder',
    name: 'Week number finder',
    summary: 'Shows the ISO week number for any date and lists every week in a year.',
    category: 'time',
    icon: 'CalendarDays',
    tags: ['offline', 'no-account'],
    weeklyUses: 3770,
    added: '2025-09-15',
    input: 'A date or a year',
    output: 'The week number, or a table of weeks with start dates',
    guide: { label: 'Sorting', href: `${K}/components/data-display/tables/sorting` },
  },
  {
    id: 'cron-explainer',
    name: 'Cron expression explainer',
    summary: 'Explains a cron line in plain words and lists the next ten run times.',
    category: 'time',
    icon: 'CalendarClock',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 7980,
    added: '2025-05-08',
    input: 'A cron line, such as "0 9 * * 1-5"',
    output: 'A sentence such as "At 09:00, Monday to Friday" and the next runs',
    guide: { label: 'Plain language', href: `${K}/accessibility/understanding/language/plain-language` },
  },
  {
    id: 'age-calculator',
    name: 'Age calculator',
    summary: 'Gives an exact age in years, months and days on any date.',
    category: 'time',
    icon: 'CalendarCheck',
    tags: ['offline', 'no-account'],
    weeklyUses: 6310,
    added: '2025-10-21',
    input: 'A birth date and an "as of" date',
    output: 'Age in years, months and days, and the next birthday',
    guide: { label: 'Autocomplete', href: `${K}/accessibility/understanding/forms/autocomplete` },
  },
  {
    id: 'working-days-calculator',
    name: 'Working days calculator',
    summary: 'Adds working days to a date and skips weekends and the public holidays you choose.',
    category: 'time',
    icon: 'Hourglass',
    tags: ['offline', 'no-account'],
    weeklyUses: 4420,
    added: '2026-11-21',
    input: 'A start date, a number of days and a holiday list',
    output: 'The end date and the days it skipped',
    guide: { label: 'Validation', href: `${K}/components/inputs/text-fields/validation` },
  },

  // Privacy and security
  {
    id: 'password-generator',
    name: 'Password generator',
    summary: "Makes long random passwords or passphrases with your browser's secure random numbers.",
    category: 'security',
    icon: 'Lock',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 20450,
    added: '2025-01-08',
    input: 'Length and the characters to use',
    output: 'A password or passphrase and its strength',
    guide: { label: 'Autocomplete', href: `${K}/accessibility/understanding/forms/autocomplete` },
  },
  {
    id: 'password-strength-check',
    name: 'Password strength check',
    summary: 'Estimates how long a password takes to guess and explains why, without sending it anywhere.',
    category: 'security',
    icon: 'ShieldCheck',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 11760,
    added: '2025-02-27',
    input: 'A password you type',
    output: 'A rating, an estimated guess time and tips to improve it',
    guide: { label: 'Error messages', href: `${K}/accessibility/understanding/forms/error-messages` },
  },
  {
    id: 'hash-generator',
    name: 'Hash generator',
    summary: 'Computes SHA-256, SHA-384 and SHA-512 hashes of text or files to check downloads.',
    category: 'security',
    icon: 'Hash',
    tags: ['offline', 'no-account', 'open-source', 'batch'],
    weeklyUses: 8890,
    added: '2025-04-11',
    input: 'Text or one or more files',
    output: 'Each hash, and a match check against a hash you paste',
    guide: { label: 'File paths', href: `${K}/typography/code-text/inline-code/file-paths` },
  },
  {
    id: 'uuid-generator',
    name: 'UUID generator',
    summary: 'Generates version 4 and version 7 UUIDs, one at a time or a thousand at once.',
    category: 'security',
    icon: 'Fingerprint',
    tags: ['offline', 'no-account', 'open-source', 'batch'],
    weeklyUses: 10180,
    added: '2025-03-06',
    input: 'A version and how many you need',
    output: 'A list of UUIDs to copy or download',
    guide: { label: 'Variable names', href: `${K}/typography/code-text/inline-code/variable-names` },
  },
  {
    id: 'two-step-code-tester',
    name: 'Two-step code tester',
    summary: 'Checks that a TOTP secret makes the same six-digit codes as your authenticator app.',
    category: 'security',
    icon: 'KeyRound',
    tags: ['offline', 'no-account', 'open-source'],
    weeklyUses: 3150,
    added: '2025-08-26',
    input: 'A setup key or QR code',
    output: 'The current code and the next one, with seconds left',
    guide: { label: 'Help text', href: `${K}/components/inputs/text-fields/help-text` },
  },
  {
    id: 'photo-location-remover',
    name: 'Photo location remover',
    summary: 'Strips GPS location and camera details from photos before you share them.',
    category: 'security',
    icon: 'MapPinOff',
    tags: ['offline', 'no-account', 'batch'],
    weeklyUses: 7420,
    added: '2025-06-03',
    input: 'JPEG or HEIC photos',
    output: 'Copies without location data, and a list of what was removed',
    guide: { label: 'Checkbox', href: `${K}/components/inputs/choice-controls/checkbox` },
  },
  {
    id: 'csp-builder',
    name: 'Content Security Policy builder',
    summary: 'Builds a CSP header step by step and explains what each directive blocks.',
    category: 'security',
    icon: 'FileLock2',
    tags: ['no-account', 'open-source'],
    weeklyUses: 4060,
    added: '2025-10-09',
    input: 'The scripts, styles and fonts your site loads',
    output: 'A header value and a report-only version to test first',
    guide: { label: 'Help text', href: `${K}/components/inputs/text-fields/help-text` },
  },
  {
    id: 'safe-link-checker',
    name: 'Safe link checker',
    summary: 'Expands short links and shows where they really go before you open them.',
    category: 'security',
    icon: 'ShieldAlert',
    tags: ['no-account'],
    weeklyUses: 5560,
    added: '2026-11-15',
    input: 'A short or unfamiliar link',
    output: 'Every redirect step and the final address',
    guide: { label: 'Link colors', href: `${K}/color/palette/text-colors/link-colors` },
  },
];

export const categoryLabel = (id: CategoryId): string =>
  TOOL_CATEGORIES.find((category) => category.id === id)?.label ?? id;

export const isNew = (tool: Tool): boolean => tool.added >= NEW_SINCE;

/** Lower-case text that a search query is matched against. */
export const searchText = (tool: Tool): string =>
  [
    tool.name,
    tool.summary,
    categoryLabel(tool.category),
    tool.input,
    tool.output,
    ...tool.tags.map((tag) => TAG_LABEL[tag]),
  ]
    .join(' ')
    .toLowerCase();

/** 18420 becomes "18,420". Fixed format, so server and browser agree. */
export const formatCount = (value: number): string => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2025-03-14" becomes "14 Mar 2025". */
export const formatDay = (iso: string): string => {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
};
