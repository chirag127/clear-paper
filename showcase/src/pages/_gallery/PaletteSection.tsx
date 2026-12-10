// Palette swatches and contrast pairs. Every ratio is computed at build time
// from the hex values in the Clear Paper contract (gallery-sections.ts).
import { CircleCheck, CircleX, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { contrastPairs, formatRatio, type PaletteToken, paletteGroups } from './gallery-sections';
import { ExampleGrid, GalleryExample } from './GalleryExample';

// Literal class names, so Tailwind sees every utility at build time.
const textClass: Partial<Record<PaletteToken, string>> = {
  foreground: 'text-foreground',
  'card-foreground': 'text-card-foreground',
  'muted-foreground': 'text-muted-foreground',
  'primary-foreground': 'text-primary-foreground',
  'destructive-foreground': 'text-destructive-foreground',
  link: 'text-link',
  'link-hover': 'text-link-hover',
  success: 'text-success',
  warning: 'text-warning',
  info: 'text-info',
};

const bgClass: Partial<Record<PaletteToken, string>> = {
  background: 'bg-background',
  card: 'bg-card',
  muted: 'bg-muted',
  accent: 'bg-accent',
  primary: 'bg-primary',
  destructive: 'bg-destructive',
  foreground: 'bg-foreground',
  selection: 'bg-selection',
  sidebar: 'bg-sidebar',
  input: 'bg-input',
  ring: 'bg-ring',
  'sidebar-ring': 'bg-sidebar-ring',
  border: 'bg-border',
};

type Verdict = { kind: 'pass' | 'fail' | 'decorative'; label: string };

function verdict(ratio: number, min: number | null): Verdict {
  if (min === null) return { kind: 'decorative', label: 'Decorative only, no minimum' };
  return ratio >= min
    ? { kind: 'pass', label: `Passes ${min}:1` }
    : { kind: 'fail', label: `Below ${min}:1` };
}

function VerdictLabel({ value }: { value: Verdict }) {
  const Icon = value.kind === 'pass' ? CircleCheck : value.kind === 'fail' ? CircleX : Info;
  const tone =
    value.kind === 'pass' ? 'text-success' : value.kind === 'fail' ? 'text-destructive' : 'text-info';
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-semibold', tone)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {value.label}
    </span>
  );
}

const swatchCode = `
import { contrastRatio, PALETTE } from './gallery-sections';

// WCAG 2.1 relative luminance, computed once at build time.
const ratio = contrastRatio(PALETTE['muted-foreground'], PALETTE.muted);
// ratio.toFixed(2) === '7.71'

<div aria-hidden="true" className="h-16 rounded-md border border-input bg-muted" />
<code>--muted</code> <span>#F1EBDD</span>
`;

const pairsCode = `
// Text pairs need 4.5:1. Control borders, icons and focus need 3:1.
// Links on an accent background use --link-hover (6.52:1), not --link (4.40:1).
<a className="text-link hover:text-link-hover">Resting link</a>
<div className="bg-accent">
  <a className="text-link-hover">Link on accent</a>
</div>
`;

export default function PaletteSection() {
  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-palette-swatches"
        title="Colour swatches"
        description="Each token shows its hex value and its ratio against the colour it is used with. The swatch block is decorative; the text below carries the value."
        states={['Pass', 'Decorative', 'Every token']}
        code={swatchCode}
      >
        {paletteGroups.map((group) => (
          <div key={group.id} className="flex min-w-0 flex-col gap-3">
            <h4 className="text-base font-semibold">{group.title}</h4>
            <p className="text-sm text-muted-foreground">{group.note}</p>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {group.swatches.map((swatch) => (
                <li
                  key={swatch.token}
                  className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background p-3"
                >
                  <div
                    aria-hidden="true"
                    className={cn('h-14 rounded-md border border-input', swatch.bgClass)}
                  />
                  <p className="font-semibold">
                    <code className="font-mono text-sm">--{swatch.token}</code>
                  </p>
                  <p className="text-sm">{swatch.role}</p>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                    <dt className="text-muted-foreground">Hex</dt>
                    <dd className="font-mono">{swatch.hex}</dd>
                    <dt className="text-muted-foreground">Against</dt>
                    <dd>
                      <code className="font-mono">--{swatch.againstLabel}</code>
                    </dd>
                    <dt className="text-muted-foreground">Ratio</dt>
                    <dd className="font-semibold tabular-nums">{formatRatio(swatch.ratio)}</dd>
                  </dl>
                  <VerdictLabel value={verdict(swatch.ratio, swatch.minRatio)} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </GalleryExample>

      <GalleryExample
        id="ex-contrast-pairs"
        title="Contrast pairs"
        description="The pairs the theme relies on, with a live sample. Text samples are large, so the one failing pair (link on accent) is still readable here as a warning."
        states={['Pass', 'Fail with a fix', 'Decorative']}
        code={pairsCode}
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {contrastPairs.map((pair) => {
            const isUi = pair.rule.startsWith('UI') || pair.rule.startsWith('Decorative');
            return (
              <li
                key={pair.pair}
                className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background p-3"
              >
                <p className="font-semibold">{pair.pair}</p>
                {isUi ? (
                  <div
                    aria-hidden="true"
                    className={cn('flex items-center rounded-md p-3', bgClass[pair.bg])}
                  >
                    <span className={cn('h-2 w-full rounded-full', bgClass[pair.fg])} />
                  </div>
                ) : (
                  <p
                    className={cn('rounded-md p-3 text-2xl font-bold', bgClass[pair.bg], textClass[pair.fg])}
                  >
                    Clear Paper
                  </p>
                )}
                <p className="text-sm">
                  <code className="font-mono">--{pair.fg}</code> on{' '}
                  <code className="font-mono">--{pair.bg}</code>
                  {': '}
                  <span className="font-semibold tabular-nums">{formatRatio(pair.ratio)}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Rule: {pair.rule}. {pair.note}.
                </p>
                <VerdictLabel value={verdict(pair.ratio, pair.min)} />
              </li>
            );
          })}
        </ul>
      </GalleryExample>
    </ExampleGrid>
  );
}
