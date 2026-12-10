// Actions: Button, ButtonGroup, Toggle, ToggleGroup, IconButton and Kbd.
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Italic,
  Pencil,
  Plus,
  Save,
  Search,
  Share2,
  Star,
  Trash2,
  Underline,
} from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { IconButton } from '@/components/cp/IconButton';
import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/components/ui/button-group';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Spinner } from '@/components/ui/spinner';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const buttonCode = `
<Button>Publish page</Button>
<Button variant="outline">Preview</Button>
<Button variant="secondary">Save as template</Button>
<Button variant="ghost">Skip for now</Button>
<Button variant="destructive">Delete page</Button>
<Button variant="link" asChild><a href="/knowledge/...">Read the guide</a></Button>

<Button disabled>Publish page</Button>
<Button disabled={saving} aria-busy={saving}>
  {saving ? <><Spinner aria-hidden="true" /> Saving draft</> : <><Save aria-hidden="true" /> Save draft</>}
</Button>
<Button variant="outline" aria-invalid="true" aria-describedby="upload-error">Retry upload</Button>
`;

const groupCode = `
<ButtonGroup aria-label="Page actions">
  <Button variant="outline">Edit</Button>
  <Button variant="outline">Duplicate</Button>
  <Button variant="outline">Archive</Button>
</ButtonGroup>

<ButtonGroup aria-label="Text size">
  <ButtonGroupText>Text size</ButtonGroupText>
  <Button variant="outline">Smaller</Button>
  <ButtonGroupSeparator />
  <Button variant="outline">Larger</Button>
</ButtonGroup>
`;

const toggleCode = `
<Tooltip>
  <TooltipTrigger asChild>
    <Toggle aria-label="Bold" defaultPressed><Bold aria-hidden="true" /></Toggle>
  </TooltipTrigger>
  <TooltipContent>Bold</TooltipContent>
</Tooltip>
<Toggle variant="outline">Show line numbers</Toggle>
<Toggle disabled>Spell check</Toggle>
`;

const toggleGroupCode = `
<ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
  <ToggleGroupItem value="left" aria-label="Align left"><AlignLeft aria-hidden="true" /></ToggleGroupItem>
  <ToggleGroupItem value="center" aria-label="Align center"><AlignCenter aria-hidden="true" /></ToggleGroupItem>
  <ToggleGroupItem value="right" aria-label="Align right"><AlignRight aria-hidden="true" /></ToggleGroupItem>
</ToggleGroup>
`;

const iconButtonCode = `
// label is required: it becomes the aria-label and the tooltip text.
<IconButton label="Edit page" icon={<Pencil />} />
<IconButton label="Search" shortcut="Ctrl+K" variant="outline" icon={<Search />} />
<IconButton label="Delete page" variant="destructive" icon={<Trash2 />} />
<IconButton label="Share page" disabled icon={<Share2 />} />
`;

const kbdCode = `
<KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
<p>Press <Kbd>Esc</Kbd> to close a menu.</p>
`;

function WithTooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function ActionsSection() {
  const [saving, setSaving] = useState(false);
  const errorId = useId();

  const save = () => {
    setSaving(true);
    window.setTimeout(() => {
      setSaving(false);
      toast.success('Draft saved. Your changes are safe.');
    }, 1500);
  };

  return (
    <TooltipProvider delayDuration={300}>
      <ExampleGrid>
        <GalleryExample
          id="ex-button"
          title="Button"
          description="Six variants and four sizes. Loading keeps the label and adds a spinner; errors point to a visible message."
          states={['Default', 'Hover', 'Disabled', 'Loading', 'Error']}
          code={buttonCode}
        >
          <DemoRow label="Variants">
            <Button>Publish page</Button>
            <Button variant="outline">Preview</Button>
            <Button variant="secondary">Save as template</Button>
            <Button variant="ghost">Skip for now</Button>
            <Button variant="destructive">Delete page</Button>
            <Button variant="link" asChild>
              <a href={knowledgeHref('Target size')}>Read the target size guide</a>
            </Button>
          </DemoRow>
          <DemoRow label="Sizes">
            <Button size="xs">Extra small</Button>
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
          </DemoRow>
          <DemoRow label="With icons">
            <Button>
              <Plus data-icon="inline-start" aria-hidden="true" />
              New page
            </Button>
            <Button variant="outline">
              <Copy data-icon="inline-start" aria-hidden="true" />
              Duplicate
            </Button>
          </DemoRow>
          <DemoRow label="States">
            <Button disabled>Publish page</Button>
            <Button onClick={save} disabled={saving} aria-busy={saving}>
              {saving ? (
                <>
                  <Spinner aria-hidden="true" />
                  Saving draft
                </>
              ) : (
                <>
                  <Save aria-hidden="true" />
                  Save draft
                </>
              )}
            </Button>
            <Button variant="outline" aria-invalid="true" aria-describedby={errorId}>
              Retry upload
            </Button>
          </DemoRow>
          <p id={errorId} className="text-sm text-destructive">
            Error: the upload failed because the file is over 10 MB.
          </p>
          <HoverHint>
            filled buttons darken, outline and ghost buttons get a muted fill, and keyboard focus adds a 2px
            blue ring with a 2px gap. Press Save draft to see the loading state.
          </HoverHint>
        </GalleryExample>

        <GalleryExample
          id="ex-button-group"
          title="Button group"
          description="Related actions share one outline. Each group has a name for screen readers."
          states={['Horizontal', 'Vertical', 'With text', 'Disabled']}
          code={groupCode}
        >
          <DemoRow label="Horizontal">
            <ButtonGroup aria-label="Page actions">
              <Button variant="outline">Edit</Button>
              <Button variant="outline">Duplicate</Button>
              <Button variant="outline">Archive</Button>
            </ButtonGroup>
          </DemoRow>
          <DemoRow label="With text and separator">
            <ButtonGroup aria-label="Text size">
              <ButtonGroupText>Text size</ButtonGroupText>
              <Button variant="outline">Smaller</Button>
              <ButtonGroupSeparator />
              <Button variant="outline">Larger</Button>
            </ButtonGroup>
          </DemoRow>
          <DemoRow label="Vertical and disabled">
            <ButtonGroup orientation="vertical" aria-label="Sort order">
              <Button variant="outline">Newest first</Button>
              <Button variant="outline">Oldest first</Button>
            </ButtonGroup>
            <ButtonGroup aria-label="Publishing, not available">
              <Button variant="outline" disabled>
                Schedule
              </Button>
              <Button variant="outline" disabled>
                Publish now
              </Button>
            </ButtonGroup>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-toggle"
          title="Toggle"
          description="A two-state button. Icon-only toggles have an aria-label and a tooltip."
          states={['Off', 'On', 'Outline', 'Disabled']}
          code={toggleCode}
        >
          <DemoRow label="Icon toggles">
            <WithTooltip label="Bold">
              <Toggle aria-label="Bold" defaultPressed>
                <Bold aria-hidden="true" />
              </Toggle>
            </WithTooltip>
            <WithTooltip label="Italic">
              <Toggle aria-label="Italic">
                <Italic aria-hidden="true" />
              </Toggle>
            </WithTooltip>
            <WithTooltip label="Add to favourites">
              <Toggle aria-label="Add to favourites" variant="outline">
                <Star aria-hidden="true" />
              </Toggle>
            </WithTooltip>
          </DemoRow>
          <DemoRow label="Text and disabled">
            <Toggle variant="outline">Show line numbers</Toggle>
            <Toggle disabled>Spell check</Toggle>
          </DemoRow>
          <HoverHint>
            a pressed toggle keeps a muted fill, so its state never depends on hover alone.
          </HoverHint>
        </GalleryExample>

        <GalleryExample
          id="ex-toggle-group"
          title="Toggle group"
          description="Single choice for alignment, many choices for text styles."
          states={['Single', 'Multiple', 'Outline', 'Disabled']}
          code={toggleGroupCode}
        >
          <DemoRow label="Single choice">
            <ToggleGroup type="single" defaultValue="left" aria-label="Text alignment">
              <WithTooltip label="Align left">
                <ToggleGroupItem value="left" aria-label="Align left">
                  <AlignLeft aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
              <WithTooltip label="Align center">
                <ToggleGroupItem value="center" aria-label="Align center">
                  <AlignCenter aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
              <WithTooltip label="Align right">
                <ToggleGroupItem value="right" aria-label="Align right">
                  <AlignRight aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
            </ToggleGroup>
          </DemoRow>
          <DemoRow label="Multiple, outline">
            <ToggleGroup
              type="multiple"
              variant="outline"
              spacing={0}
              defaultValue={['bold']}
              aria-label="Text style"
            >
              <WithTooltip label="Bold">
                <ToggleGroupItem value="bold" aria-label="Bold">
                  <Bold aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
              <WithTooltip label="Italic">
                <ToggleGroupItem value="italic" aria-label="Italic">
                  <Italic aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
              <WithTooltip label="Underline">
                <ToggleGroupItem value="underline" aria-label="Underline">
                  <Underline aria-hidden="true" />
                </ToggleGroupItem>
              </WithTooltip>
            </ToggleGroup>
          </DemoRow>
          <DemoRow label="Disabled">
            <ToggleGroup type="single" disabled defaultValue="week" aria-label="Report period, not available">
              <ToggleGroupItem value="day">Day</ToggleGroupItem>
              <ToggleGroupItem value="week">Week</ToggleGroupItem>
              <ToggleGroupItem value="month">Month</ToggleGroupItem>
            </ToggleGroup>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-icon-button"
          title="IconButton"
          description="The only way to make an icon-only button here. The label prop is required and becomes both the accessible name and the tooltip."
          states={['Ghost', 'Outline', 'Destructive', 'With shortcut', 'Disabled']}
          code={iconButtonCode}
        >
          <DemoRow label="Variants">
            <IconButton label="Edit page" icon={<Pencil />} />
            <IconButton label="Search" shortcut="Ctrl+K" variant="outline" icon={<Search />} />
            <IconButton label="Copy link" variant="secondary" icon={<Copy />} />
            <IconButton label="Delete page" variant="destructive" icon={<Trash2 />} />
            <IconButton label="Share page" disabled icon={<Share2 />} />
          </DemoRow>
          <HoverHint>the tooltip opens after 300 ms of hover, and at once on keyboard focus.</HoverHint>
        </GalleryExample>

        <GalleryExample
          id="ex-kbd"
          title="Kbd"
          description="Keyboard keys inside text and tooltips."
          states={['Single key', 'Key group', 'Inline']}
          code={kbdCode}
        >
          <DemoRow label="Keys">
            <KbdGroup>
              <Kbd>Ctrl</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
            <KbdGroup>
              <Kbd>Shift</Kbd>
              <Kbd>F10</Kbd>
            </KbdGroup>
            <Kbd>Esc</Kbd>
          </DemoRow>
          <p className="text-sm">
            Press <Kbd>Ctrl</Kbd> <Kbd>K</Kbd> to search every page. Press <Kbd>Esc</Kbd> to close any menu.
          </p>
        </GalleryExample>
      </ExampleGrid>
    </TooltipProvider>
  );
}
