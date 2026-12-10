// Data display and layout: Card, Badge, Avatar, Table, Item, Accordion,
// Collapsible, Separator, ScrollArea, Resizable, CodeBlock, Marker, Direction.
import {
  ArrowRightIcon,
  BellIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleCheckIcon,
  FileTextIcon,
  FolderIcon,
  GitCommitHorizontalIcon,
  InfoIcon,
  TriangleAlertIcon,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { IconButton } from '@/components/cp/IconButton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from '@/components/ui/code-block';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DirectionProvider } from '@/components/ui/direction';
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from '@/components/ui/item';
import { Marker, MarkerContent, MarkerIcon } from '@/components/ui/marker';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const releases = [
  { version: '0.4.0', date: '9 Dec 2026', note: 'Clear Paper becomes a shadcn/ui theme with AA contrast.' },
  { version: '0.3.2', date: '2 Dec 2026', note: 'Starlight theme uses the same tokens as the showcase.' },
  { version: '0.3.1', date: '25 Nov 2026', note: 'Focus ring moves to 2px solid with a 2px offset.' },
  { version: '0.3.0', date: '18 Nov 2026', note: 'Text size control saves 100% to 150% per visitor.' },
  { version: '0.2.4', date: '8 Nov 2026', note: 'Chart palette reordered for colour-blind safety.' },
  { version: '0.2.3', date: '1 Nov 2026', note: 'Link colour checked at 3:1 against body text.' },
  { version: '0.2.2', date: '24 Oct 2026', note: 'Sidebar tokens added for the shadcn Sidebar.' },
  { version: '0.2.1', date: '17 Oct 2026', note: 'Status colours pass on cards and on the selection.' },
  { version: '0.2.0', date: '10 Oct 2026', note: 'Basecoat theme generated from tokens.json.' },
  { version: '0.1.0', date: '1 Oct 2026', note: 'First public token set.' },
];

const tableRows = [
  { route: '/', checks: 42, issues: 0, status: 'Pass' },
  { route: '/gallery', checks: 318, issues: 0, status: 'Pass' },
  { route: '/templates/dashboard', checks: 126, issues: 2, status: 'Warning' },
  { route: '/templates/pricing', checks: 88, issues: 1, status: 'Fail' },
];

const statusBadge = (status: string) => {
  if (status === 'Pass')
    return (
      <Badge variant="outline" className="text-success">
        <CircleCheckIcon aria-hidden="true" />
        Pass
      </Badge>
    );
  if (status === 'Warning')
    return (
      <Badge variant="outline" className="text-warning">
        <TriangleAlertIcon aria-hidden="true" />
        Warning
      </Badge>
    );
  return (
    <Badge variant="destructive">
      <TriangleAlertIcon aria-hidden="true" />
      Fail
    </Badge>
  );
};

const cardCode = `
<Card>
  <CardHeader>
    <CardTitle>Weekly audit</CardTitle>
    <CardDescription>Every route checked with axe on two widths.</CardDescription>
    <CardAction><Badge variant="outline">Scheduled</Badge></CardAction>
  </CardHeader>
  <CardContent>...</CardContent>
  <CardFooter><Button size="sm">View report</Button></CardFooter>
</Card>
`;

const badgeCode = `
<Badge>New</Badge>
<Badge variant="secondary">Draft</Badge>
<Badge variant="outline" className="text-success"><CircleCheckIcon aria-hidden="true" />Pass</Badge>
<Badge variant="destructive"><TriangleAlertIcon aria-hidden="true" />Fail</Badge>
<Badge asChild variant="link"><a href="/knowledge/...">Guide</a></Badge>
`;

const avatarCode = `
<Avatar>
  <AvatarImage src="/favicon.svg" alt="Clear Paper logo" />
  <AvatarFallback>CP</AvatarFallback>
</Avatar>
<Avatar size="lg">
  <AvatarFallback>AR</AvatarFallback>
  <AvatarBadge><span className="sr-only">Online</span></AvatarBadge>
</Avatar>
<AvatarGroup>...<AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup>
`;

const tableCode = `
<Table>
  <TableCaption>Audit results for 9 Dec 2026</TableCaption>
  <TableHeader><TableRow><TableHead scope="col">Route</TableHead>...</TableRow></TableHeader>
  <TableBody>...</TableBody>
  <TableFooter><TableRow><TableCell>Total</TableCell>...</TableRow></TableFooter>
</Table>
`;

const itemCode = `
<ItemGroup>
  <Item variant="outline" role="listitem">
    <ItemMedia variant="icon"><FileTextIcon aria-hidden="true" /></ItemMedia>
    <ItemContent>
      <ItemTitle>Contrast tools</ItemTitle>
      <ItemDescription>Checkers that compute WCAG ratios.</ItemDescription>
    </ItemContent>
    <ItemActions><Button size="sm" variant="outline" asChild><a href="...">Open</a></Button></ItemActions>
  </Item>
</ItemGroup>
`;

const accordionCode = `
<Accordion type="single" collapsible defaultValue="contrast">
  <AccordionItem value="contrast">
    <AccordionTrigger>Why 4.5:1 for text?</AccordionTrigger>
    <AccordionContent>...</AccordionContent>
  </AccordionItem>
</Accordion>
`;

const collapsibleCode = `
<Collapsible open={open} onOpenChange={setOpen}>
  <CollapsibleTrigger asChild><Button variant="outline">Show 3 hidden checks</Button></CollapsibleTrigger>
  <CollapsibleContent>...</CollapsibleContent>
</Collapsible>
`;

const separatorCode = `
<Separator />
<div className="flex h-6 items-center gap-3">Docs<Separator orientation="vertical" />Blog</div>
`;

const scrollCode = `
<ScrollArea className="h-56 rounded-lg border border-border">
  <ul>...</ul>
</ScrollArea>
`;

const resizableCode = `
<ResizablePanelGroup orientation="horizontal" className="min-h-48 rounded-lg border border-border">
  <ResizablePanel defaultSize="35" minSize="20">Topics</ResizablePanel>
  <ResizableHandle withHandle aria-label="Resize the topic list" />
  <ResizablePanel defaultSize="65">Preview</ResizablePanel>
</ResizablePanelGroup>
`;

const codeBlockCode = `
<CodeBlock>
  <CodeBlockHeader><CodeBlockTitle>globals.css</CodeBlockTitle></CodeBlockHeader>
  <CodeBlockContent lineNumbers>
    <CodeBlockLine>:focus-visible {</CodeBlockLine>
    <CodeBlockLine variant="removed">  outline: 1px dotted;</CodeBlockLine>
    <CodeBlockLine variant="added">  outline: 2px solid var(--ring);</CodeBlockLine>
    <CodeBlockLine>}</CodeBlockLine>
  </CodeBlockContent>
</CodeBlock>
`;

const markerCode = `
<Marker><MarkerIcon><InfoIcon /></MarkerIcon><MarkerContent>Updated 9 Dec 2026</MarkerContent></Marker>
<Marker variant="separator"><MarkerContent>Yesterday</MarkerContent></Marker>
<Marker variant="border"><MarkerContent>3 new comments</MarkerContent></Marker>
`;

const directionCode = `
<DirectionProvider dir="rtl">
  <div dir="rtl" lang="ar">...</div>
</DirectionProvider>
`;

export default function DisplaySection() {
  const [moreOpen, setMoreOpen] = useState(false);
  const [loadingCard, setLoadingCard] = useState(true);

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-card"
        title="Card"
        description="Header, title, description, action slot, content and footer. A skeleton card shows the loading state."
        states={['Default', 'Small', 'Loading']}
        code={cardCode}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Weekly audit</CardTitle>
              <CardDescription>Every route checked with axe at 390px and 1440px.</CardDescription>
              <CardAction>
                <Badge variant="outline">Scheduled</Badge>
              </CardAction>
            </CardHeader>
            <CardContent>
              <p>Next run: Monday 14 Dec 2026, 06:00. Last run found 3 issues on 2 routes.</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button size="sm" onClick={() => toast.info('Opening the latest audit report.')}>
                View report
              </Button>
              <Button size="sm" variant="outline">
                Edit schedule
              </Button>
            </CardFooter>
          </Card>
          <Card size="sm">
            <CardHeader>
              <CardTitle>Small card</CardTitle>
              <CardDescription>Tighter spacing for dense dashboards.</CardDescription>
            </CardHeader>
            <CardContent>
              {loadingCard ? (
                <div className="flex flex-col gap-2" aria-busy="true">
                  <span className="sr-only">Loading the audit summary</span>
                  <Skeleton aria-hidden="true" className="h-4 w-3/4" />
                  <Skeleton aria-hidden="true" className="h-4 w-1/2" />
                </div>
              ) : (
                <p>140 routes checked. 137 pass, 2 warn, 1 fails.</p>
              )}
            </CardContent>
            <CardFooter>
              <Button size="sm" variant="outline" onClick={() => setLoadingCard((value) => !value)}>
                {loadingCard ? 'Finish loading' : 'Show loading state'}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-badge"
        title="Badge"
        description="Status badges pair colour with an icon and a word."
        states={['Default', 'Secondary', 'Outline', 'Destructive', 'Link']}
        code={badgeCode}
      >
        <DemoRow label="Variants">
          <Badge>New</Badge>
          <Badge variant="secondary">Draft</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">
            <TriangleAlertIcon aria-hidden="true" />
            Fail
          </Badge>
          <Badge asChild variant="link">
            <a href={knowledgeHref('Text contrast')}>Text contrast guide</a>
          </Badge>
        </DemoRow>
        <DemoRow label="Status with icon and text">
          {statusBadge('Pass')}
          {statusBadge('Warning')}
          <Badge variant="outline" className="text-info">
            <InfoIcon aria-hidden="true" />
            Info
          </Badge>
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-avatar"
        title="Avatar"
        description="Image with a text fallback, three sizes, a status badge with hidden text, and a group with a count."
        states={['Image', 'Fallback', 'Badge', 'Group']}
        code={avatarCode}
      >
        <DemoRow label="Sizes and fallback">
          <Avatar size="sm">
            <AvatarFallback>MK</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarImage src="/favicon.svg" alt="Clear Paper logo" />
            <AvatarFallback>CP</AvatarFallback>
          </Avatar>
          <Avatar size="lg">
            <AvatarFallback>AR</AvatarFallback>
            <AvatarBadge>
              <span className="sr-only">Online</span>
            </AvatarBadge>
          </Avatar>
          <span className="text-sm">Asha Rao, online</span>
        </DemoRow>
        <DemoRow label="Group">
          <AvatarGroup>
            <Avatar>
              <AvatarFallback>AR</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>MK</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>JL</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+3</AvatarGroupCount>
          </AvatarGroup>
          <span className="text-sm">6 reviewers</span>
        </DemoRow>
      </GalleryExample>

      <GalleryExample
        id="ex-table"
        title="Table"
        description="A plain table with a caption, column headers, status cells and a footer total."
        states={['Caption', 'Header', 'Footer', 'Status cells']}
        code={tableCode}
      >
        <Table>
          <TableCaption className="text-muted-foreground">Audit results for 9 Dec 2026</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="text-foreground">
                Route
              </TableHead>
              <TableHead scope="col" className="text-right text-foreground">
                Checks
              </TableHead>
              <TableHead scope="col" className="text-right text-foreground">
                Issues
              </TableHead>
              <TableHead scope="col" className="text-foreground">
                Status
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableRows.map((row) => (
              <TableRow key={row.route}>
                <TableCell>
                  <a href={row.route}>
                    <code className="font-mono">{row.route}</code>
                  </a>
                </TableCell>
                <TableCell className="text-right tabular-nums">{row.checks}</TableCell>
                <TableCell className="text-right tabular-nums">{row.issues}</TableCell>
                <TableCell>{statusBadge(row.status)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell className="font-semibold">Total</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">574</TableCell>
              <TableCell className="text-right font-semibold tabular-nums">3</TableCell>
              <TableCell />
            </TableRow>
          </TableFooter>
        </Table>
      </GalleryExample>

      <GalleryExample
        id="ex-item"
        title="Item"
        description="Rows for lists of files, people or settings, with media, text and actions."
        states={['Outline', 'Muted', 'Link item', 'Small']}
        code={itemCode}
      >
        <ItemGroup>
          <Item variant="outline" role="listitem">
            <ItemMedia variant="icon">
              <FileTextIcon aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Contrast tools</ItemTitle>
              <ItemDescription>Checkers that compute WCAG ratios from two colours.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button size="sm" variant="outline" asChild>
                <a href={knowledgeHref('Contrast tools')}>Open topic</a>
              </Button>
            </ItemActions>
          </Item>
          <Item variant="muted" role="listitem">
            <ItemMedia variant="icon">
              <FolderIcon aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Keyboard</ItemTitle>
              <ItemDescription>3 topics: focus order, focus visible, keyboard traps.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <IconButton
                label="Subscribe to Keyboard"
                variant="outline"
                size="icon-sm"
                icon={<BellIcon />}
                onClick={() => toast.success('Subscribed to Keyboard updates.')}
              />
            </ItemActions>
          </Item>
          <Item size="sm" variant="outline" role="listitem" asChild>
            <a href={knowledgeHref('Target size')}>
              <ItemContent>
                <ItemTitle>Target size</ItemTitle>
              </ItemContent>
              <ItemActions>
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </ItemActions>
            </a>
          </Item>
        </ItemGroup>
        <HoverHint>link items get a muted fill on hover and the 2px focus ring on keyboard focus.</HoverHint>
      </GalleryExample>

      <GalleryExample
        id="ex-accordion"
        title="Accordion"
        description="Questions that open one at a time. Each trigger is a button with an expanded state."
        states={['Open', 'Closed', 'Disabled item']}
        code={accordionCode}
      >
        <Accordion type="single" collapsible defaultValue="contrast">
          <AccordionItem value="contrast">
            <AccordionTrigger>Why 4.5:1 for text?</AccordionTrigger>
            <AccordionContent>
              WCAG 2.2 success criterion 1.4.3 sets 4.5:1 for normal text. Clear Paper body text reaches
              16.8:1 on the canvas.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="links">
            <AccordionTrigger>Why are links not underlined?</AccordionTrigger>
            <AccordionContent>
              The link colour differs from body text by 3.12:1, so links stand out without an underline. The
              underline appears on hover and on keyboard focus.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="dark" disabled>
            <AccordionTrigger>Is there a dark mode? (not available)</AccordionTrigger>
            <AccordionContent>No. Clear Paper is light only.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </GalleryExample>

      <GalleryExample
        id="ex-collapsible"
        title="Collapsible"
        description="Show and hide one region. Every code snippet on this page uses it."
        states={['Closed', 'Open']}
        code={collapsibleCode}
      >
        <Collapsible open={moreOpen} onOpenChange={setMoreOpen} className="flex flex-col gap-2">
          <p className="text-sm">The last audit ran 12 checks. 9 passed.</p>
          <CollapsibleTrigger asChild>
            <Button variant="outline" size="sm" className="group self-start">
              {moreOpen ? 'Hide 3 more checks' : 'Show 3 more checks'}
              <ChevronDownIcon
                aria-hidden="true"
                className="group-data-[state=open]:rotate-180 motion-safe:transition-transform"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <ul className="flex flex-col gap-1 text-sm">
              <li className="flex items-center gap-2">
                <CheckIcon aria-hidden="true" className="size-4 text-success" />
                Text spacing: pass
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon aria-hidden="true" className="size-4 text-success" />
                Reflow at 320px: pass
              </li>
              <li className="flex items-center gap-2">
                <CheckIcon aria-hidden="true" className="size-4 text-success" />
                Target size 24px minimum: pass
              </li>
            </ul>
          </CollapsibleContent>
        </Collapsible>
      </GalleryExample>

      <GalleryExample
        id="ex-separator"
        title="Separator"
        description="Decorative dividers in the border colour. They never carry meaning alone."
        states={['Horizontal', 'Vertical']}
        code={separatorCode}
      >
        <div>
          <p className="text-sm font-semibold">Clear Paper</p>
          <p className="text-sm text-muted-foreground">A light theme for shadcn/ui.</p>
          <Separator className="my-3" />
          <div className="flex h-6 items-center gap-3 text-sm">
            <a href="/docs/">Docs</a>
            <Separator orientation="vertical" />
            <a href="/blog/">Blog</a>
            <Separator orientation="vertical" />
            <a href="/gallery">Gallery</a>
          </div>
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-scroll-area"
        title="Scroll area"
        description="A region with its own scrollbar for long lists. The links inside stay reachable with Tab."
        states={['Overflowing content', 'Keyboard reachable']}
        code={scrollCode}
      >
        <ScrollArea className="h-56 rounded-lg border border-border bg-background">
          <ul className="flex flex-col p-3">
            {releases.map((release) => (
              <li key={release.version} className="border-b border-border py-2 last:border-b-0">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <GitCommitHorizontalIcon aria-hidden="true" className="size-4" />
                  <a href="/blog/">Version {release.version}</a>
                  <span className="font-normal text-muted-foreground">{release.date}</span>
                </p>
                <p className="text-sm">{release.note}</p>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </GalleryExample>

      <GalleryExample
        id="ex-resizable"
        title="Resizable"
        description="Drag the handle, or focus it and use the arrow keys, to resize the panels."
        states={['Horizontal', 'Keyboard resize']}
        code={resizableCode}
      >
        <ResizablePanelGroup orientation="horizontal" className="min-h-48 rounded-lg border border-border">
          <ResizablePanel defaultSize="35" minSize="20">
            <div className="flex h-full flex-col gap-1 p-3 text-sm">
              <p className="font-semibold">Topics</p>
              <p>Contrast</p>
              <p>Keyboard</p>
              <p>Forms</p>
            </div>
          </ResizablePanel>
          <ResizableHandle withHandle aria-label="Resize the topic list" />
          <ResizablePanel defaultSize="65" minSize="30">
            <div className="flex h-full flex-col gap-1 p-3 text-sm">
              <p className="font-semibold">Preview</p>
              <p>Text contrast: normal text needs 4.5:1 against its background.</p>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </GalleryExample>

      <GalleryExample
        id="ex-code-block"
        title="Code block"
        description="Line numbers, added and removed lines (marked with + and a minus sign, not colour alone) and a footer."
        states={['Line numbers', 'Added', 'Removed', 'Highlighted', 'Destructive']}
        code={codeBlockCode}
      >
        <CodeBlock>
          <CodeBlockHeader>
            <CodeBlockTitle>src/styles/globals.css</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent lineNumbers aria-label="Diff of globals.css">
            <CodeBlockLine>:focus-visible {'{'}</CodeBlockLine>
            <CodeBlockLine variant="removed">{'  outline: 1px dotted;'}</CodeBlockLine>
            <CodeBlockLine variant="added">{'  outline: 2px solid var(--ring);'}</CodeBlockLine>
            <CodeBlockLine variant="highlighted">{'  outline-offset: 2px;'}</CodeBlockLine>
            <CodeBlockLine>{'}'}</CodeBlockLine>
          </CodeBlockContent>
          <CodeBlockFooter className="text-sm">1 line removed, 1 line added.</CodeBlockFooter>
        </CodeBlock>
        <CodeBlock variant="destructive">
          <CodeBlockHeader>
            <CodeBlockTitle>Build error</CodeBlockTitle>
          </CodeBlockHeader>
          <CodeBlockContent aria-label="Build error output">
            Error: --muted-foreground on --muted is 4.2:1, below the 4.5:1 minimum.
          </CodeBlockContent>
        </CodeBlock>
      </GalleryExample>

      <GalleryExample
        id="ex-marker"
        title="Marker"
        description="Small inline notes and dividers in a timeline or a chat log."
        states={['Default', 'Separator', 'Border']}
        code={markerCode}
      >
        <Marker>
          <MarkerIcon>
            <InfoIcon />
          </MarkerIcon>
          <MarkerContent>Updated 9 Dec 2026 by the docs team</MarkerContent>
        </Marker>
        <Marker variant="separator">
          <MarkerContent>Yesterday</MarkerContent>
        </Marker>
        <Marker variant="border">
          <MarkerContent>
            3 new comments on <a href={knowledgeHref('Focus visible')}>Focus visible</a>
          </MarkerContent>
        </Marker>
      </GalleryExample>

      <GalleryExample
        id="ex-direction"
        title="Direction"
        description="DirectionProvider switches Radix components to right-to-left. Logical properties flip the layout."
        states={['Right to left']}
        code={directionCode}
      >
        <DirectionProvider dir="rtl">
          <div
            dir="rtl"
            lang="ar"
            className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3"
          >
            <p className="font-semibold">نص واضح وسهل القراءة</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm">حفظ</Button>
              <Button size="sm" variant="outline">
                إلغاء
              </Button>
            </div>
          </div>
        </DirectionProvider>
        <p className="text-sm text-muted-foreground">
          The Arabic reads: clear, easy-to-read text. The buttons read Save and Cancel.
        </p>
      </GalleryExample>
    </ExampleGrid>
  );
}
