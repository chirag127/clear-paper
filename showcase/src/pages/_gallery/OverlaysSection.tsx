// Overlays and menus: dialogs, sheets, drawers, popovers, hover cards,
// tooltips, menus, command and the global command palette.
import {
  BookOpenIcon,
  CalendarIcon,
  CopyIcon,
  FileTextIcon,
  InfoIcon,
  KeyboardIcon,
  LayoutDashboardIcon,
  PaletteIcon,
  PencilIcon,
  PrinterIcon,
  ScissorsIcon,
  SearchIcon,
  SettingsIcon,
  Share2Icon,
  Trash2Icon,
} from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { openCommandPalette } from '@/components/cp/CommandPalette';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { knowledgeHref } from './gallery-sections';
import { DemoRow, ExampleGrid, GalleryExample, HoverHint } from './GalleryExample';

const dialogCode = `
<Dialog>
  <DialogTrigger asChild><Button variant="outline">Edit page details</Button></DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Edit page details</DialogTitle>
      <DialogDescription>Changes update the sidebar and search results.</DialogDescription>
    </DialogHeader>
    <Label htmlFor="page-title">Page title</Label>
    <Input id="page-title" defaultValue="Contrast tools" />
    <DialogFooter>
      <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
      <DialogClose asChild><Button>Save changes</Button></DialogClose>
    </DialogFooter>
  </DialogContent>
</Dialog>
`;

const alertDialogCode = `
<AlertDialog>
  <AlertDialogTrigger asChild><Button variant="destructive">Delete draft</Button></AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogMedia><Trash2Icon aria-hidden="true" /></AlertDialogMedia>
      <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
      <AlertDialogDescription>This removes the draft and its comment history. You cannot undo it.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Keep draft</AlertDialogCancel>
      <AlertDialogAction variant="destructive">Delete draft</AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
`;

const sheetCode = `
<Sheet>
  <SheetTrigger asChild><Button variant="outline">Open right sheet</Button></SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Page history</SheetTitle>
      <SheetDescription>Recent edits to Contrast tools.</SheetDescription>
    </SheetHeader>
    ...
    <SheetFooter><SheetClose asChild><Button variant="outline">Close</Button></SheetClose></SheetFooter>
  </SheetContent>
</Sheet>
`;

const drawerCode = `
<Drawer>
  <DrawerTrigger asChild><Button variant="outline">Open bottom drawer</Button></DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Export audit report</DrawerTitle>
      <DrawerDescription>Choose a format for the 140 checked routes.</DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <DrawerClose asChild><Button>Download CSV</Button></DrawerClose>
      <DrawerClose asChild><Button variant="outline">Cancel</Button></DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
`;

const popoverCode = `
<Popover>
  <PopoverTrigger asChild><Button variant="outline">Filter summary</Button></PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Filter rules</PopoverTitle>
      <PopoverDescription>Applies to the current audit table.</PopoverDescription>
    </PopoverHeader>
    ...
  </PopoverContent>
</Popover>
`;

const hoverCardCode = `
<HoverCard>
  <HoverCardTrigger asChild>
    <a href="/knowledge/accessibility/perception/contrast/text-contrast">WCAG 2.2 AA contrast</a>
  </HoverCardTrigger>
  <HoverCardContent>
    <p className="font-semibold">Text contrast (1.4.3)</p>
    <p className="text-sm text-muted-foreground">Normal text needs 4.5:1; large text and UI controls need 3:1.</p>
  </HoverCardContent>
</HoverCard>
`;

const tooltipCode = `
<TooltipProvider delayDuration={300}>
  <Tooltip>
    <TooltipTrigger asChild><Button variant="outline">Keyboard help</Button></TooltipTrigger>
    <TooltipContent side="top">Open shortcuts <Kbd>?</Kbd></TooltipContent>
  </Tooltip>
</TooltipProvider>
`;

const dropdownCode = `
<DropdownMenu>
  <DropdownMenuTrigger asChild><Button variant="outline">Page menu</Button></DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuLabel>Actions</DropdownMenuLabel>
    <DropdownMenuItem><PencilIcon aria-hidden="true" /> Edit<DropdownMenuShortcut>E</DropdownMenuShortcut></DropdownMenuItem>
    <DropdownMenuCheckboxItem checked={showNotes} onCheckedChange={setShowNotes}>Show notes</DropdownMenuCheckboxItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem variant="destructive"><Trash2Icon aria-hidden="true" /> Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
`;

const contextMenuCode = `
<ContextMenu>
  <ContextMenuTrigger asChild>
    <button type="button" className="block w-full rounded-lg border border-dashed border-input p-6 text-center">
      Right-click here or press Shift+F10
    </button>
  </ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Copy link</ContextMenuItem>
    <ContextMenuCheckboxItem checked={wrap} onCheckedChange={setWrap}>Wrap long lines</ContextMenuCheckboxItem>
  </ContextMenuContent>
</ContextMenu>
`;

const menubarCode = `
<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarItem>New page<MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
      <MenubarItem disabled>Export PDF</MenubarItem>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
`;

const commandCode = `
<Command className="rounded-lg border border-border">
  <CommandInput placeholder="Filter commands or pages" />
  <CommandList>
    <CommandEmpty>No matching command. Try another word.</CommandEmpty>
    <CommandGroup heading="Pages">
      <CommandItem>Palette and contrast</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
`;

const paletteCode = `
import { openCommandPalette } from '@/components/cp/CommandPalette';

// BaseLayout mounts <CommandPalette client:idle nav={siteNav} /> on every page.
<Button variant="outline" onClick={() => openCommandPalette()}>
  Open command palette
</Button>
`;

export default function OverlaysSection() {
  const id = useId();
  const [showNotes, setShowNotes] = useState(true);
  const [density, setDensity] = useState('compact');
  const [wrapLines, setWrapLines] = useState(true);
  const [viewMode, setViewMode] = useState('split');
  const [showRuler, setShowRuler] = useState(false);

  return (
    <TooltipProvider delayDuration={300}>
      <ExampleGrid>
        <GalleryExample
          id="ex-dialog"
          title="Dialog"
          description="Focus moves into the dialog when it opens, stays inside while open, and returns to the trigger on Esc."
          states={['Open', 'With form', 'Disabled trigger']}
          code={dialogCode}
        >
          <DemoRow label="Triggers">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">Edit page details</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit page details</DialogTitle>
                  <DialogDescription>
                    Changes update the sidebar label and the command palette index.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`${id}-dlg-title`}>Page title</Label>
                    <Input id={`${id}-dlg-title`} defaultValue="Contrast tools" />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={`${id}-dlg-slug`}>URL slug</Label>
                    <Input id={`${id}-dlg-slug`} defaultValue="contrast-tools" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button onClick={() => toast.success('Saved page details.')}>Save changes</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="outline" disabled>
              Edit locked page
            </Button>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-alert-dialog"
          title="Alert dialog"
          description="Interrupts only for actions that cannot be undone. Does not close when clicking outside."
          states={['Destructive confirmation', 'Cancel safe default']}
          code={alertDialogCode}
        >
          <DemoRow label="Confirmation">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2Icon aria-hidden="true" />
                  Delete draft
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogMedia>
                    <Trash2Icon aria-hidden="true" className="text-destructive" />
                  </AlertDialogMedia>
                  <AlertDialogTitle>Delete this draft?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This removes the draft and its 4 review comments. You cannot undo this action.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep draft</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    onClick={() => toast.success('Draft deleted from the demo list.')}
                  >
                    Delete draft
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-sheet"
          title="Sheet"
          description="A panel sliding from the edge of the screen. Used by MobileNav below 64rem."
          states={['Right', 'Left', 'Bottom']}
          code={sheetCode}
        >
          <DemoRow label="Sides">
            {(['right', 'left', 'bottom'] as const).map((side) => (
              <Sheet key={side}>
                <SheetTrigger asChild>
                  <Button variant="outline">Open {side} sheet</Button>
                </SheetTrigger>
                <SheetContent side={side}>
                  <SheetHeader>
                    <SheetTitle>Page history ({side})</SheetTitle>
                    <SheetDescription>Three recent edits to Contrast tools.</SheetDescription>
                  </SheetHeader>
                  <ul className="flex flex-col gap-2 px-4 text-sm">
                    <li className="rounded-md border border-border bg-background p-2.5">
                      <p className="font-semibold">Updated link-hover ratio</p>
                      <p className="text-muted-foreground">Today, 14:20 by Docs team</p>
                    </li>
                    <li className="rounded-md border border-border bg-background p-2.5">
                      <p className="font-semibold">Added non-text contrast section</p>
                      <p className="text-muted-foreground">Yesterday, 11:05 by Design</p>
                    </li>
                  </ul>
                  <SheetFooter>
                    <SheetClose asChild>
                      <Button variant="outline">Close</Button>
                    </SheetClose>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            ))}
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-drawer"
          title="Drawer"
          description="A bottom drawer built on vaul, suited to short touch-friendly pickers."
          states={['Open', 'Close button']}
          code={drawerCode}
        >
          <DemoRow label="Bottom drawer">
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="outline">Open bottom drawer</Button>
              </DrawerTrigger>
              <DrawerContent>
                <div className="mx-auto w-full max-w-md">
                  <DrawerHeader>
                    <DrawerTitle>Export audit report</DrawerTitle>
                    <DrawerDescription>Choose a format for the 140 checked routes.</DrawerDescription>
                  </DrawerHeader>
                  <p className="px-4 text-sm text-muted-foreground">
                    CSV opens in any spreadsheet app. JSON includes every axe node selector.
                  </p>
                  <DrawerFooter>
                    <DrawerClose asChild>
                      <Button onClick={() => toast.success('Prepared audit-report.csv.')}>
                        Download CSV
                      </Button>
                    </DrawerClose>
                    <DrawerClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DrawerClose>
                  </DrawerFooter>
                </div>
              </DrawerContent>
            </Drawer>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-popover"
          title="Popover"
          description="A small anchored panel for inline controls without leaving the page."
          states={['Default', 'With form controls']}
          code={popoverCode}
        >
          <DemoRow label="Anchored popover">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <SettingsIcon aria-hidden="true" />
                  Audit settings
                </Button>
              </PopoverTrigger>
              <PopoverContent align="start">
                <PopoverHeader>
                  <PopoverTitle>Audit settings</PopoverTitle>
                  <PopoverDescription>Applies to the next contrast check.</PopoverDescription>
                </PopoverHeader>
                <div className="mt-3 flex flex-col gap-2">
                  <Label htmlFor={`${id}-pop-url`}>Target path</Label>
                  <Input id={`${id}-pop-url`} defaultValue="/gallery" />
                </div>
              </PopoverContent>
            </Popover>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-hover-card"
          title="Hover card"
          description="Opens on hover or keyboard focus over a real link. Keep essential details on the target page too."
          states={['Hover', 'Focus']}
          code={hoverCardCode}
        >
          <p className="text-sm">
            Every body text pair follows{' '}
            <HoverCard>
              <HoverCardTrigger asChild>
                <a href={knowledgeHref('Text contrast')}>WCAG 2.2 AA contrast</a>
              </HoverCardTrigger>
              <HoverCardContent>
                <p className="flex items-center gap-1.5 font-semibold">
                  <InfoIcon aria-hidden="true" className="size-4 text-info" />
                  Text contrast (1.4.3)
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Normal text needs 4.5:1 against its background. Control borders, icons and focus rings need
                  3:1.
                </p>
              </HoverCardContent>
            </HoverCard>{' '}
            across all surfaces.
          </p>
          <HoverHint>hover or Tab onto the link to open the summary card; press Esc to close it.</HoverHint>
        </GalleryExample>

        <GalleryExample
          id="ex-tooltip"
          title="Tooltip"
          description="Short hints for controls and keyboard shortcuts. Every icon-only button requires one."
          states={['Top', 'Right', 'Bottom', 'With shortcut']}
          code={tooltipCode}
        >
          <DemoRow label="Positions">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Top hint</Button>
              </TooltipTrigger>
              <TooltipContent side="top">Opens above the button</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Right hint</Button>
              </TooltipTrigger>
              <TooltipContent side="right">Opens to the right</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="outline">Bottom hint</Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Command palette <Kbd>Ctrl</Kbd> <Kbd>K</Kbd>
              </TooltipContent>
            </Tooltip>
          </DemoRow>
          <HoverHint>tooltips open on hover and on keyboard focus, and close on Esc.</HoverHint>
        </GalleryExample>

        <GalleryExample
          id="ex-dropdown-menu"
          title="Dropdown menu"
          description="Menu with groups, shortcuts, checkboxes, radio items, a submenu, a disabled item and a destructive action."
          states={['Items', 'Checkbox', 'Radio', 'Submenu', 'Disabled', 'Destructive']}
          code={dropdownCode}
        >
          <DemoRow label="Trigger">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">Page actions</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Page</DropdownMenuLabel>
                <DropdownMenuGroup>
                  <DropdownMenuItem onSelect={() => toast.info('Opened page editor.')}>
                    <PencilIcon aria-hidden="true" />
                    Edit page
                    <DropdownMenuShortcut>E</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => toast.success('Copied page link.')}>
                    <CopyIcon aria-hidden="true" />
                    Copy link
                    <DropdownMenuShortcut>Ctrl+L</DropdownMenuShortcut>
                  </DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Share2Icon aria-hidden="true" />
                      Export as
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onSelect={() => toast.success('Exported Markdown.')}>
                        Markdown
                      </DropdownMenuItem>
                      <DropdownMenuItem onSelect={() => toast.success('Exported HTML.')}>
                        HTML
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuItem disabled>
                    <PrinterIcon aria-hidden="true" />
                    Print booklet (coming soon)
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuCheckboxItem checked={showNotes} onCheckedChange={setShowNotes}>
                  Show review notes
                </DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Density</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
                  <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => toast.error('Delete cancelled in demo.')}
                >
                  <Trash2Icon aria-hidden="true" />
                  Delete page
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <p className="text-sm text-muted-foreground">
              Notes: {showNotes ? 'shown' : 'hidden'}. Density: {density}.
            </p>
          </DemoRow>
        </GalleryExample>

        <GalleryExample
          id="ex-context-menu"
          title="Context menu"
          description="Right-click the preview box, or focus it and press Shift+F10."
          states={['Right-click', 'Checkbox', 'Radio', 'Disabled']}
          code={contextMenuCode}
        >
          <ContextMenu>
            <ContextMenuTrigger asChild>
              <button
                type="button"
                className="block w-full rounded-lg border border-dashed border-input bg-background p-6 text-center text-sm"
              >
                <span className="block font-semibold">Document preview</span>
                <span className="mt-1 block text-muted-foreground">
                  Right-click here or focus it and press <Kbd>Shift</Kbd> <Kbd>F10</Kbd>. Wrap lines:{' '}
                  {wrapLines ? 'on' : 'off'}. View: {viewMode}.
                </span>
              </button>
            </ContextMenuTrigger>
            <ContextMenuContent className="w-56">
              <ContextMenuLabel>Selection</ContextMenuLabel>
              <ContextMenuItem onSelect={() => toast.success('Copied selection.')}>
                <CopyIcon aria-hidden="true" />
                Copy
                <ContextMenuShortcut>Ctrl+C</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem disabled>
                <ScissorsIcon aria-hidden="true" />
                Cut (read only)
              </ContextMenuItem>
              <ContextMenuSub>
                <ContextMenuSubTrigger>Open in</ContextMenuSubTrigger>
                <ContextMenuSubContent>
                  <ContextMenuItem>Side pane</ContextMenuItem>
                  <ContextMenuItem>New tab</ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuSub>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem checked={wrapLines} onCheckedChange={setWrapLines}>
                Wrap long lines
              </ContextMenuCheckboxItem>
              <ContextMenuSeparator />
              <ContextMenuRadioGroup value={viewMode} onValueChange={setViewMode}>
                <ContextMenuRadioItem value="source">Source view</ContextMenuRadioItem>
                <ContextMenuRadioItem value="split">Split view</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuContent>
          </ContextMenu>
        </GalleryExample>

        <GalleryExample
          id="ex-menubar"
          title="Menubar"
          description="Desktop application bar with arrow-key movement across menus."
          states={['Menus', 'Submenu', 'Checkbox', 'Radio', 'Disabled']}
          code={menubarCode}
        >
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarItem onSelect={() => toast.info('Created a new draft.')}>
                  New page
                  <MenubarShortcut>Ctrl+N</MenubarShortcut>
                </MenubarItem>
                <MenubarSub>
                  <MenubarSubTrigger>Recent</MenubarSubTrigger>
                  <MenubarSubContent>
                    <MenubarItem>Contrast tools</MenubarItem>
                    <MenubarItem>Focus order</MenubarItem>
                  </MenubarSubContent>
                </MenubarSub>
                <MenubarSeparator />
                <MenubarItem disabled>Export PDF</MenubarItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>View</MenubarTrigger>
              <MenubarContent>
                <MenubarCheckboxItem checked={showRuler} onCheckedChange={setShowRuler}>
                  Show 56ch measure guide
                </MenubarCheckboxItem>
                <MenubarSeparator />
                <MenubarRadioGroup value={density} onValueChange={setDensity}>
                  <MenubarRadioItem value="compact">Compact</MenubarRadioItem>
                  <MenubarRadioItem value="comfortable">Comfortable</MenubarRadioItem>
                </MenubarRadioGroup>
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
          <p className="text-sm text-muted-foreground">
            Measure guide: {showRuler ? 'visible' : 'hidden'}. Density: {density}.
          </p>
        </GalleryExample>

        <GalleryExample
          id="ex-command"
          title="Command"
          description="Inline cmdk command list. Type to filter; try typing zzz to see the empty state."
          states={['Filtering', 'Groups', 'Shortcuts', 'Empty']}
          code={commandCode}
        >
          <Command className="rounded-lg border border-border">
            <CommandInput placeholder="Filter pages and tools (try zzz for empty)" />
            <CommandList>
              <CommandEmpty>No matching command. Try a shorter word.</CommandEmpty>
              <CommandGroup heading="Pages">
                <CommandItem onSelect={() => toast.info('Selected Palette and contrast.')}>
                  <PaletteIcon aria-hidden="true" />
                  <span>Palette and contrast</span>
                  <CommandShortcut>G P</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => toast.info('Selected Dashboard template.')}>
                  <LayoutDashboardIcon aria-hidden="true" />
                  <span>Dashboard template</span>
                  <CommandShortcut>G D</CommandShortcut>
                </CommandItem>
                <CommandItem onSelect={() => toast.info('Selected Knowledge index.')}>
                  <BookOpenIcon aria-hidden="true" />
                  <span>Knowledge index</span>
                  <CommandShortcut>G K</CommandShortcut>
                </CommandItem>
              </CommandGroup>
              <CommandSeparator role="presentation" aria-hidden="true" />
              <CommandGroup heading="Tools">
                <CommandItem onSelect={() => toast.info('Selected Calendar example.')}>
                  <CalendarIcon aria-hidden="true" />
                  <span>Jump to Calendar</span>
                </CommandItem>
                <CommandItem onSelect={() => toast.info('Selected Docs overview.')}>
                  <FileTextIcon aria-hidden="true" />
                  <span>Read documentation</span>
                </CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </GalleryExample>

        <GalleryExample
          id="ex-command-palette"
          title="CommandPalette"
          description="Global search and actions mounted once in BaseLayout. Searches all pages, knowledge topics, recent visits and text size actions."
          states={['Ctrl+K / Cmd+K', 'Live trigger']}
          code={paletteCode}
        >
          <DemoRow label="Open the live palette">
            <Button variant="outline" onClick={() => openCommandPalette()}>
              <SearchIcon aria-hidden="true" />
              Open command palette
              <KbdGroup aria-hidden="true" className="ms-1">
                <Kbd>Ctrl</Kbd>
                <Kbd>K</Kbd>
              </KbdGroup>
            </Button>
            <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <KeyboardIcon aria-hidden="true" className="size-4" />
              Works from anywhere on the site.
            </span>
          </DemoRow>
        </GalleryExample>
      </ExampleGrid>
    </TooltipProvider>
  );
}
