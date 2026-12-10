// Hero with text over an image. Low-vision rule: text never sits directly on
// the picture. It sits on a solid (fully opaque) panel, so contrast does not
// depend on the image: foreground on card is about 17:1, background on
// foreground (the "dark" tone) is about 16:1. Both pass 4.5:1 with margin.
// Without an image, an inline SVG illustration drawn in theme colours is used.
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface ImageHeroAction {
  label: string;
  href: string;
  variant?: 'default' | 'outline' | 'secondary';
}

export interface ImageHeroProps {
  title: string;
  subtitle?: string;
  /** Short line above the title, for example a section name. */
  eyebrow?: string;
  /** Photo or picture. Without it, a built-in illustration is shown. */
  image?: { src: string; alt: string };
  /** Link actions rendered as buttons. */
  actions?: ImageHeroAction[];
  /** Extra content under the actions (custom buttons, a form, a note). */
  children?: ReactNode;
  /** Heading level. Use 1 when the hero holds the page title. */
  headingLevel?: 1 | 2;
  /** Panel tone. Both tones are solid and keep text above 4.5:1. */
  tone?: 'light' | 'dark';
  /** Panel position. "center" centres the panel and its heading. */
  align?: 'start' | 'center';
  className?: string;
}

/** Inline illustration: a reading desk under a sunrise, drawn with theme tokens. */
export function HeroIllustration({ label, className }: { label: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 600"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label}
      className={className}
    >
      <title>{label}</title>
      <rect width="1200" height="600" className="fill-secondary" />
      <circle cx="930" cy="190" r="110" className="fill-chart-5" opacity="0.85" />
      <path
        d="M0 380 C 220 300 420 330 620 370 S 1000 300 1200 340 V 600 H 0 Z"
        className="fill-chart-6"
        opacity="0.55"
      />
      <path
        d="M0 450 C 260 390 520 420 760 450 S 1080 410 1200 430 V 600 H 0 Z"
        className="fill-chart-3"
        opacity="0.7"
      />
      <rect x="0" y="500" width="1200" height="100" className="fill-accent" />
      {/* Open book on the desk */}
      <g transform="translate(700 420)">
        <path
          d="M0 40 L 150 0 L 300 40 L 300 110 L 150 75 L 0 110 Z"
          className="fill-card stroke-foreground"
          strokeWidth="4"
        />
        <path d="M150 0 V 75" className="stroke-foreground" strokeWidth="4" />
        <path
          d="M30 50 L 120 28 M30 70 L 120 48 M180 28 L 270 50 M180 48 L 270 70"
          className="stroke-muted-foreground"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      {/* Reading glasses */}
      <g transform="translate(1040 520)" className="stroke-foreground" strokeWidth="5" fill="none">
        <circle cx="0" cy="0" r="26" />
        <circle cx="70" cy="0" r="26" />
        <path d="M26 0 H 44" />
      </g>
    </svg>
  );
}

export function ImageHero({
  title,
  subtitle,
  eyebrow,
  image,
  actions,
  children,
  headingLevel = 2,
  tone = 'light',
  align = 'start',
  className,
}: ImageHeroProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  const dark = tone === 'dark';
  const centered = align === 'center';

  return (
    // Grid stacking: image and panel share one cell, so the section grows with
    // the panel at any zoom or text size. Nothing is clipped.
    <section
      className={cn(
        'relative isolate grid overflow-hidden rounded-xl border border-border bg-muted',
        className,
      )}
    >
      <div className="col-start-1 row-start-1 min-h-80 sm:min-h-104">
        {image ? (
          <img
            src={image.src}
            alt={image.alt}
            decoding="async"
            fetchPriority={headingLevel === 1 ? 'high' : 'auto'}
            className="h-full w-full object-cover"
          />
        ) : (
          <HeroIllustration
            label="Illustration: an open book and reading glasses on a desk, with green hills and a rising sun behind."
            className="h-full w-full"
          />
        )}
      </div>

      <div
        className={cn(
          'col-start-1 row-start-1 flex items-end p-4 sm:p-8',
          centered ? 'justify-center' : 'justify-start',
        )}
      >
        <div
          className={cn(
            'flex w-full max-w-xl flex-col gap-3 rounded-lg border p-5 shadow-md sm:p-6',
            dark
              ? 'border-foreground bg-foreground text-background'
              : 'border-border bg-card text-card-foreground',
            centered && 'items-center text-center',
          )}
        >
          {eyebrow ? (
            <p className={cn('text-sm font-semibold', dark ? 'text-background' : 'text-muted-foreground')}>
              {eyebrow}
            </p>
          ) : null}
          <Heading className="text-3xl leading-tight font-bold text-balance sm:text-4xl">{title}</Heading>
          {subtitle ? (
            <p className={cn('text-lg', dark ? 'text-background' : 'text-muted-foreground')}>{subtitle}</p>
          ) : null}
          {actions && actions.length > 0 ? (
            <div className={cn('flex flex-wrap gap-2 pt-1', centered && 'justify-center')}>
              {actions.map((action) => {
                const variant = action.variant ?? 'default';
                return (
                  <Button
                    key={action.href + action.label}
                    asChild
                    size="lg"
                    variant={variant}
                    className={cn(
                      'no-underline hover:no-underline',
                      variant === 'default' && 'text-primary-foreground hover:text-primary-foreground',
                      variant !== 'default' && 'text-foreground hover:text-foreground',
                      dark && 'focus-visible:outline-background',
                    )}
                  >
                    <a href={action.href}>{action.label}</a>
                  </Button>
                );
              })}
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </section>
  );
}

export default ImageHero;
