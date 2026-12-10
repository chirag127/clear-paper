// Carousel built on the shadcn carousel (embla). Low-vision rules:
// - No autoplay by default. Autoplay is opt-in and always shows a visible
//   pause/play button. It never starts when the system asks for reduced motion.
// - Autoplay also pauses while the pointer or keyboard focus is inside.
// - Visible previous/next buttons, slide picker and a text slide counter.
// - Under reduced motion, slide changes jump instead of animating.
import { useCallback, useEffect, useId, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { IconButton } from '@/components/cp/IconButton';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

export interface CarouselSlide {
  /** Slide heading. Must be unique within one carousel: it is the React key. */
  title: string;
  body?: string;
  image?: { src: string; alt: string };
  /** Optional link shown under the slide text. */
  link?: { label: string; href: string };
}

export interface CarouselWithPauseProps {
  /** Accessible name of the carousel region, for example "Featured guides". */
  label: string;
  slides: CarouselSlide[];
  /** Opt-in autoplay. Off by default. A pause/play button is shown when on. */
  autoplay?: boolean;
  /** Time each slide stays during autoplay, in milliseconds. */
  interval?: number;
  /** Wrap from the last slide to the first. */
  loop?: boolean;
  className?: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function CarouselWithPause({
  label,
  slides,
  autoplay = false,
  interval = 6000,
  loop = false,
  className,
}: CarouselWithPauseProps) {
  const counterId = useId();
  const reducedMotion = usePrefersReducedMotion();
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [count, setCount] = useState(slides.length);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(slides.length > 1);
  const [playing, setPlaying] = useState(false);
  const [interacting, setInteracting] = useState({ pointer: false, focus: false });

  // Autoplay starts only when asked for and never under reduced motion.
  useEffect(() => {
    setPlaying(autoplay && !reducedMotion && slides.length > 1);
  }, [autoplay, reducedMotion, slides.length]);

  useEffect(() => {
    if (!api) return;
    const sync = () => {
      setSelected(api.selectedScrollSnap());
      setCount(api.scrollSnapList().length);
      setCanPrev(api.canScrollPrev());
      setCanNext(api.canScrollNext());
    };
    sync();
    api.on('select', sync);
    api.on('reInit', sync);
    return () => {
      api.off('select', sync);
      api.off('reInit', sync);
    };
  }, [api]);

  const paused = !playing || interacting.pointer || interacting.focus;

  useEffect(() => {
    if (!api || paused) return;
    const timer = window.setInterval(() => {
      if (api.canScrollNext()) api.scrollNext(reducedMotion);
      else api.scrollTo(0, reducedMotion);
    }, interval);
    return () => window.clearInterval(timer);
  }, [api, paused, interval, reducedMotion]);

  const goPrev = useCallback(() => api?.scrollPrev(reducedMotion), [api, reducedMotion]);
  const goNext = useCallback(() => api?.scrollNext(reducedMotion), [api, reducedMotion]);
  const goTo = useCallback((index: number) => api?.scrollTo(index, reducedMotion), [api, reducedMotion]);

  if (slides.length === 0) {
    return (
      <section
        aria-label={label}
        className={cn('rounded-lg border border-border bg-card p-6 text-card-foreground', className)}
      >
        <p className="text-muted-foreground">No slides to show yet.</p>
      </section>
    );
  }

  const total = count || slides.length;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <Carousel
        setApi={setApi}
        opts={{ loop, align: 'start', duration: reducedMotion ? 10 : 25 }}
        aria-label={label}
        aria-describedby={counterId}
        onPointerEnter={() => setInteracting((s) => ({ ...s, pointer: true }))}
        onPointerLeave={() => setInteracting((s) => ({ ...s, pointer: false }))}
        onFocusCapture={() => setInteracting((s) => ({ ...s, focus: true }))}
        onBlurCapture={(event) => {
          const next = event.relatedTarget as Node | null;
          if (!next || !event.currentTarget.contains(next)) {
            setInteracting((s) => ({ ...s, focus: false }));
          }
        }}
      >
        <CarouselContent>
          {slides.map((slide, index) => {
            const hidden = index !== selected;
            return (
              <CarouselItem
                key={slide.title}
                aria-label={`${index + 1} of ${slides.length}: ${slide.title}`}
                aria-hidden={hidden || undefined}
                inert={hidden}
              >
                <article className="flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card text-card-foreground">
                  {slide.image ? (
                    <img
                      src={slide.image.src}
                      alt={slide.image.alt}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="aspect-video w-full bg-muted object-cover"
                    />
                  ) : null}
                  <div className="flex flex-1 flex-col gap-2 p-4">
                    <h3 className="text-lg font-semibold leading-snug">{slide.title}</h3>
                    {slide.body ? <p className="text-muted-foreground">{slide.body}</p> : null}
                    {slide.link ? (
                      <p className="mt-auto pt-1">
                        <a href={slide.link.href} className="font-medium">
                          {slide.link.label}
                        </a>
                      </p>
                    ) : null}
                  </div>
                </article>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <IconButton
            label="Previous slide"
            icon={<ChevronLeft />}
            variant="outline"
            onClick={goPrev}
            disabled={!canPrev}
          />
          <IconButton
            label="Next slide"
            icon={<ChevronRight />}
            variant="outline"
            onClick={goNext}
            disabled={!canNext}
          />
          {autoplay ? (
            <IconButton
              label={playing ? 'Pause slideshow' : 'Play slideshow'}
              icon={playing ? <Pause /> : <Play />}
              variant="outline"
              onClick={() => setPlaying((p) => !p)}
            />
          ) : null}
          <p
            id={counterId}
            className="ml-2 text-sm text-muted-foreground"
            aria-live={playing && !paused ? 'off' : 'polite'}
          >
            Slide {selected + 1} of {total}
            {autoplay && reducedMotion && !playing ? ' (autoplay off: reduced motion)' : null}
            {autoplay && playing && paused ? ' (paused while in use)' : null}
          </p>
        </div>

        <ol className="flex flex-wrap items-center gap-1" aria-label="Choose a slide">
          {slides.map((slide, index) => {
            const current = index === selected;
            return (
              <li key={`dot-${slide.title}`}>
                <button
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Show slide ${index + 1}: ${slide.title}`}
                  aria-current={current ? 'true' : undefined}
                  className="group inline-flex size-8 items-center justify-center rounded-md hover:bg-muted"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'block rounded-full border-2 border-foreground transition-all',
                      current ? 'h-3 w-6 bg-foreground' : 'size-3 bg-transparent',
                    )}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export default CarouselWithPause;
