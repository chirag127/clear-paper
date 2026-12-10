// Frame for one gallery example: an H3, description, state badges, live demo,
// and a Collapsible code snippet with a copy button.
import { CheckIcon, ChevronDownIcon, CodeIcon, CopyIcon, MousePointerClickIcon } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { IconButton } from '@/components/cp/IconButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from '@/components/ui/code-block';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';

export interface CodeSnippetProps {
  code: string;
  /** Title shown in the code block header and appended to the toggle's accessible name. */
  title: string;
}

export function CodeSnippet({ code, title }: CodeSnippetProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = code.trim();

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    if (!navigator.clipboard) {
      toast.error('Copy is not available here. Select the code and press Ctrl+C.');
      return;
    }
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setCopied(true);
        toast.success(`Copied ${title}.`);
      })
      .catch(() => toast.error('Copy failed. Select the code and press Ctrl+C.'));
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mt-3">
      <CollapsibleTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="group">
          <CodeIcon aria-hidden="true" />
          {open ? 'Hide code' : 'Show code'}
          <span className="sr-only">: {title}</span>
          <ChevronDownIcon
            aria-hidden="true"
            className="group-data-[state=open]:rotate-180 motion-safe:transition-transform"
          />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-3">
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>{title}</CodeBlockTitle>
            <div className="ms-auto">
              <IconButton
                label={copied ? 'Copied' : `Copy ${title}`}
                size="icon-sm"
                icon={copied ? <CheckIcon /> : <CopyIcon />}
                onClick={copy}
              />
            </div>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers>{text}</CodeBlockContent>
        </CodeBlock>
        <span aria-live="polite" className="sr-only">
          {copied ? 'Code copied' : ''}
        </span>
      </CollapsibleContent>
    </Collapsible>
  );
}

export interface GalleryExampleProps {
  /** Anchor id from gallery-sections.ts. */
  id: string;
  title: string;
  description?: ReactNode;
  /** States shown in this card, listed as badges. */
  states?: string[];
  code: string;
  children: ReactNode;
  demoClassName?: string;
}

export function GalleryExample({
  id,
  title,
  description,
  states,
  code,
  children,
  demoClassName,
}: GalleryExampleProps) {
  const headingId = `${id}-heading`;
  return (
    <article
      id={id}
      aria-labelledby={headingId}
      className="min-w-0 scroll-mt-24 rounded-xl border border-border bg-background p-4 sm:p-5"
    >
      <h3 id={headingId} className="text-lg font-semibold">
        {title}
      </h3>
      {description ? <div className="mt-1 max-w-prose text-sm text-foreground">{description}</div> : null}
      {states?.length ? (
        <ul aria-label={`States shown for ${title}`} className="mt-3 flex flex-wrap gap-1.5">
          {states.map((state) => (
            <li key={state}>
              <Badge variant="outline">{state}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className={cn(
          'mt-4 flex min-w-0 flex-col gap-5 rounded-lg border border-border bg-card p-4',
          demoClassName,
        )}
      >
        {children}
      </div>
      <CodeSnippet code={code} title={`${title} code`} />
    </article>
  );
}

/** A labelled row of controls inside a demo. */
export function DemoRow({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-2', className)}>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

/** Explains hover and keyboard focus appearance in plain words. */
export function HoverHint({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-sm text-muted-foreground">
      <MousePointerClickIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="font-semibold text-foreground">Hover and focus: </span>
        {children}
      </span>
    </p>
  );
}

/** Vertical stack of gallery example cards. */
export function ExampleGrid({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 gap-6">{children}</div>;
}
