// Media and heroes: CarouselWithPause, the shadcn Carousel, ImageHero and AspectRatio.
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { type CarouselSlide, CarouselWithPause } from '@/components/cp/CarouselWithPause';
import { HeroIllustration, ImageHero } from '@/components/cp/ImageHero';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const guideSlides: CarouselSlide[] = [
  {
    title: 'Text contrast',
    body: 'Body text needs 4.5:1 against its background. Clear Paper ink reaches 16.8:1 on the canvas.',
    link: { label: 'Read the text contrast topic', href: knowledgeHref('Text contrast') },
  },
  {
    title: 'Focus visible',
    body: 'Every control shows a 2px solid ring with a 2px gap when you reach it with the keyboard.',
    link: { label: 'Read the focus visible topic', href: knowledgeHref('Focus visible') },
  },
  {
    title: 'Zoom and reflow',
    body: 'Pages reflow at 400% zoom and at 320px wide, with no sideways scrolling.',
    link: { label: 'Read the zoom and reflow topic', href: knowledgeHref('Zoom and reflow') },
  },
  {
    title: 'Target size',
    body: 'Small controls keep at least 24px of space around them so they are easy to hit.',
    link: { label: 'Read the target size topic', href: knowledgeHref('Target size') },
  },
];

const tips = [
  { title: 'Use rem for type', body: 'Text then grows with the text size control and browser zoom.' },
  {
    title: 'Pair colour with words',
    body: 'Status shows an icon and a label, so colour is never the only cue.',
  },
  { title: 'Keep lines short', body: 'Long paragraphs stay under about 75 characters per line.' },
  { title: 'Respect reduced motion', body: 'Animations stop when the system asks for less motion.' },
];

const pauseCode = `
// No autoplay by default. With autoplay, a visible pause button is always shown,
// and autoplay never starts under prefers-reduced-motion.
<CarouselWithPause label="Accessibility guides" slides={guideSlides} />
<CarouselWithPause label="Featured guides, autoplay" slides={guideSlides} autoplay interval={7000} loop />
`;

const carouselCode = `
<Carousel aria-label="Quick tips" setApi={setApi}>
  <CarouselContent>
    {tips.map((tip, i) => (
      <CarouselItem key={tip.title} aria-label={\`\${i + 1} of \${tips.length}\`}>...</CarouselItem>
    ))}
  </CarouselContent>
  <Tooltip><TooltipTrigger asChild><CarouselPrevious className="static translate-y-0" /></TooltipTrigger>
    <TooltipContent>Previous tip</TooltipContent></Tooltip>
  <Tooltip><TooltipTrigger asChild><CarouselNext className="static translate-y-0" /></TooltipTrigger>
    <TooltipContent>Next tip</TooltipContent></Tooltip>
</Carousel>
`;

const heroCode = `
// Text sits on a solid panel, never directly on the picture.
<ImageHero
  eyebrow="Clear Paper 0.4"
  title="Readable by default"
  subtitle="A light theme for shadcn/ui, Starlight and Basecoat."
  actions={[{ label: 'Get started', href: '/docs/' }, { label: 'See templates', href: '/templates', variant: 'outline' }]}
/>
<ImageHero tone="dark" align="center" title="Text over images, done safely" ... />
`;

const aspectCode = `
<AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg border border-border">
  <HeroIllustration label="An open book and reading glasses on a desk" className="size-full" />
</AspectRatio>
`;

export default function MediaSection() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    if (!api) return;
    const update = () => setCurrent(api.selectedScrollSnap() + 1);
    update();
    api.on('select', update);
    return () => {
      api.off('select', update);
    };
  }, [api]);

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-carousel-with-pause"
        title="CarouselWithPause"
        description="Visible previous and next buttons, a slide picker and a text counter. Autoplay is opt-in, shows a pause button, pauses on hover and focus, and never runs under reduced motion."
        states={['Manual (default)', 'Autoplay with pause', 'Reduced motion']}
        code={pauseCode}
      >
        <DemoRow label="Manual (no autoplay)" className="[&>div]:block">
          <CarouselWithPause label="Accessibility guides" slides={guideSlides} />
        </DemoRow>
        <DemoRow label="Autoplay, with a visible pause button" className="[&>div]:block">
          <CarouselWithPause
            label="Featured guides, autoplay"
            slides={guideSlides}
            autoplay
            interval={7000}
            loop
          />
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-carousel"
        title="Carousel"
        description="The shadcn Carousel (embla). Arrow keys move between slides. The buttons sit in the layout and have tooltips."
        states={['First slide (previous disabled)', 'Middle', 'Last slide (next disabled)']}
        code={carouselCode}
      >
        <TooltipProvider delayDuration={300}>
          <Carousel aria-label="Quick tips" setApi={setApi} className="flex flex-col gap-3">
            <CarouselContent>
              {tips.map((tip, index) => (
                <CarouselItem
                  key={tip.title}
                  aria-label={`${index + 1} of ${tips.length}`}
                  className="sm:basis-1/2"
                >
                  <div className="flex h-full flex-col gap-1 rounded-lg border border-border bg-background p-4">
                    <p className="font-semibold">{tip.title}</p>
                    <p className="text-sm">{tip.body}</p>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <CarouselPrevious className="static size-8 translate-y-0">
                    <ChevronLeftIcon aria-hidden="true" />
                  </CarouselPrevious>
                </TooltipTrigger>
                <TooltipContent>Previous tip</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <CarouselNext className="static size-8 translate-y-0">
                    <ChevronRightIcon aria-hidden="true" />
                  </CarouselNext>
                </TooltipTrigger>
                <TooltipContent>Next tip</TooltipContent>
              </Tooltip>
              <p className="text-sm" aria-live="polite">
                Tip {current} of {tips.length}
              </p>
            </div>
          </Carousel>
        </TooltipProvider>
        <HoverHint>a disabled arrow means you are at the first or last tip.</HoverHint>
      </GalleryExample>

      <GalleryExample
        id="ex-image-hero"
        title="ImageHero"
        description="Hero text sits on a fully opaque panel over the picture, so contrast never depends on the image. Light and dark panels, start and centre alignment."
        states={['Light panel', 'Dark panel', 'Centered', 'With actions']}
        code={heroCode}
      >
        <ImageHero
          eyebrow="Clear Paper 0.4"
          title="Readable by default"
          subtitle="A light theme for shadcn/ui, Astro Starlight and Basecoat, with AA contrast and visible focus."
          actions={[
            { label: 'Get started', href: '/docs/' },
            { label: 'See templates', href: '/templates', variant: 'outline' },
          ]}
        />
        <ImageHero
          tone="dark"
          align="center"
          eyebrow="Low-vision safety net"
          title="Text over images, done safely"
          subtitle="The dark panel keeps about 16:1 contrast on any picture behind it."
          actions={[
            { label: 'Read about contrast', href: knowledgeHref('Text contrast'), variant: 'secondary' },
          ]}
        />
      </GalleryExample>

      <GalleryExample
        id="ex-aspect-ratio"
        title="Aspect ratio"
        description="Keeps media at a fixed shape at any width. Text never sits inside a fixed-height box."
        states={['16:9', '1:1']}
        code={aspectCode}
      >
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-lg border border-border">
            <HeroIllustration
              label="Wide illustration: an open book and reading glasses on a desk at sunrise."
              className="size-full"
            />
          </AspectRatio>
          <AspectRatio ratio={1} className="overflow-hidden rounded-lg border border-border">
            <HeroIllustration label="Square crop of the same desk illustration." className="size-full" />
          </AspectRatio>
        </div>
      </GalleryExample>
    </ExampleGrid>
  );
}
