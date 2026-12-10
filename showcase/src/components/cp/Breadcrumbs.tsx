// Breadcrumbs: the shadcn Breadcrumb with a small-screen collapse.
//
// From the md breakpoint (48rem) up, every level shows. Below it, and at high
// zoom, a trail of 5 or more levels keeps the first item and the last two, and
// folds the middle levels into a "N more" disclosure. The disclosure is a
// native <details>, so it works in static HTML without hydration. When the
// component is hydrated it also closes on Escape and on an outside click.
import { EllipsisIcon } from 'lucide-react';
import { Fragment, useEffect, useRef } from 'react';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import type { Crumb } from '@/data/nav';
import { cn } from '@/lib/utils';

export interface BreadcrumbsProps {
  items: Crumb[];
  className?: string;
}

/** Trails with at least this many levels collapse on small screens. */
const COLLAPSE_FROM = 5;

const linkClass = 'text-link hover:text-link-hover focus-visible:text-link-hover';
const hiddenOnSmall = 'hidden md:inline-flex';

interface CollapsedCrumbsProps {
  items: Crumb[];
}

/** The "N more" disclosure that lists the folded middle levels. */
function CollapsedCrumbs({ items }: CollapsedCrumbsProps) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current;
    if (!details) return;
    const onPointerDown = (event: PointerEvent) => {
      if (details.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !details.open) return;
      details.open = false;
      details.querySelector('summary')?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    details.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      details.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary className="flex min-h-6 cursor-pointer list-none items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-accent hover:text-accent-foreground [&::-webkit-details-marker]:hidden">
        <EllipsisIcon aria-hidden="true" className="size-4" />
        <span>
          {items.length} more<span className="sr-only"> levels</span>
        </span>
      </summary>
      <ol className="absolute start-0 top-full z-30 mt-1 w-max min-w-48 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              className="block rounded-md px-2 py-1.5 text-link hover:bg-accent hover:text-link-hover focus-visible:bg-accent focus-visible:text-link-hover"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const count = items.length;
  if (count === 0) return null;

  // Fold levels 1 .. count-3 on small screens; keep the first and last two.
  const collapse = count >= COLLAPSE_FROM;
  const folded = collapse ? items.slice(1, count - 2) : [];
  const isFolded = (index: number) => collapse && index >= 1 && index <= count - 3;

  return (
    <Breadcrumb aria-label="Breadcrumb" className={className}>
      <BreadcrumbList>
        {items.map((item, index) => {
          const last = index === count - 1;
          const hidden = isFolded(index);
          return (
            <Fragment key={item.href}>
              {index === 1 && collapse && (
                <>
                  <BreadcrumbSeparator className="md:hidden" />
                  <BreadcrumbItem className="md:hidden">
                    <CollapsedCrumbs items={folded} />
                  </BreadcrumbItem>
                </>
              )}
              {index > 0 && <BreadcrumbSeparator className={hidden ? hiddenOnSmall : undefined} />}
              <BreadcrumbItem className={cn(hidden && hiddenOnSmall)}>
                {last ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink href={item.href} className={linkClass}>
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default Breadcrumbs;
