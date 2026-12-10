// Global command palette (cmdk in a shadcn Dialog).
//
// Opens on Ctrl+K or Cmd+K, on the window event OPEN_COMMAND_PALETTE_EVENT
// (see openCommandPalette), and on a click on any element with the attribute
// data-command-palette-trigger. It searches every page in siteNav and every
// topic in knowledgeTree, keeps the last opened items in localStorage, and
// offers a few page actions (text size, copy link).
import { Command as CommandPrimitive } from 'cmdk';
import {
  AccessibilityIcon,
  AppWindowIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  BookOpenIcon,
  FileCogIcon,
  FileTextIcon,
  HistoryIcon,
  HouseIcon,
  LayoutDashboardIcon,
  LayoutTemplateIcon,
  LinkIcon,
  type LucideIcon,
  MegaphoneIcon,
  MinusIcon,
  NewspaperIcon,
  PaletteIcon,
  PlusIcon,
  RotateCcwIcon,
  SearchIcon,
  ShapesIcon,
  Trash2Icon,
  TypeIcon,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Kbd } from '@/components/ui/kbd';
import { flattenTree, knowledgeTree, type NavNode } from '@/data/nav';
import type { CpTextSize } from '@/types/cp-text-size';

export interface CommandPaletteProps {
  nav: NavNode[];
}

/** Window event that opens the palette. */
export const OPEN_COMMAND_PALETTE_EVENT = 'cp-command-palette-open';

/** Opens the palette from any script on the page, for example a header button. */
export function openCommandPalette() {
  window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}

const RECENT_KEY = 'cp-command-recent';
const RECENT_LIMIT = 6;
const TEXT_SIZE_EVENT = 'cp-text-size-change';
const TEXT_SIZES: CpTextSize[] = ['100', '112.5', '125', '137.5', '150'];

const ICONS: Record<string, LucideIcon> = {
  Accessibility: AccessibilityIcon,
  AppWindow: AppWindowIcon,
  BookOpen: BookOpenIcon,
  FileCog: FileCogIcon,
  FileText: FileTextIcon,
  House: HouseIcon,
  LayoutDashboard: LayoutDashboardIcon,
  LayoutTemplate: LayoutTemplateIcon,
  Megaphone: MegaphoneIcon,
  Newspaper: NewspaperIcon,
  Palette: PaletteIcon,
  Shapes: ShapesIcon,
  Type: TypeIcon,
};

interface Entry {
  label: string;
  href: string;
  /** Ancestor labels joined for display, for example "Knowledge > Color". */
  detail: string;
  keywords: string[];
  icon: string;
}

interface RecentEntry {
  label: string;
  href: string;
  detail: string;
  icon: string;
}

const iconFor = (name: string): LucideIcon => ICONS[name] ?? FileTextIcon;

const isKnowledgeTopic = (href: string) => href.startsWith('/knowledge/');

/** Flattens the nav trees into unique, searchable entries. */
const buildEntries = (nav: NavNode[]): { pages: Entry[]; topics: Entry[] } => {
  const seen = new Set<string>();
  const pages: Entry[] = [];
  const topics: Entry[] = [];
  const all = [
    { node: { label: 'Home', href: '/', icon: 'House' } as NavNode, trail: [] as NavNode[] },
    ...flattenTree(nav),
    ...flattenTree(knowledgeTree, [{ label: 'Knowledge', href: '/knowledge', icon: 'BookOpen' }]),
  ];
  for (const { node, trail } of all) {
    if (seen.has(node.href)) continue;
    seen.add(node.href);
    const ancestors = trail.filter((item) => item !== node);
    const icon = [...trail].reverse().find((item) => item.icon)?.icon ?? 'FileText';
    const entry: Entry = {
      label: node.label,
      href: node.href,
      detail: ancestors.map((item) => item.label).join(' > '),
      keywords: [node.label, ...ancestors.map((item) => item.label)],
      icon,
    };
    (isKnowledgeTopic(node.href) ? topics : pages).push(entry);
  }
  return { pages, topics };
};

const isRecentEntry = (value: unknown): value is RecentEntry => {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.label === 'string' &&
    typeof item.href === 'string' &&
    typeof item.detail === 'string' &&
    typeof item.icon === 'string'
  );
};

const readRecent = (): RecentEntry[] => {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isRecentEntry).slice(0, RECENT_LIMIT) : [];
  } catch {
    return [];
  }
};

const writeRecent = (items: RecentEntry[]) => {
  try {
    if (items.length === 0) window.localStorage.removeItem(RECENT_KEY);
    else window.localStorage.setItem(RECENT_KEY, JSON.stringify(items));
  } catch {
    // Storage can be blocked. Recent items then last for this page only.
  }
};

const currentTextSize = (): CpTextSize => {
  const value = window.cpTextSize?.get() ?? document.documentElement.getAttribute('data-text-size');
  return TEXT_SIZES.find((size) => size === value) ?? '100';
};

const applyTextSize = (size: CpTextSize): CpTextSize => {
  let applied = size;
  if (window.cpTextSize) {
    applied = window.cpTextSize.set(size);
  } else {
    document.documentElement.style.fontSize = `${size}%`;
    document.documentElement.setAttribute('data-text-size', size);
  }
  window.dispatchEvent(new CustomEvent(TEXT_SIZE_EVENT, { detail: applied }));
  return applied;
};

interface EntryItemProps {
  value: string;
  label: string;
  detail: string;
  icon: string;
  keywords: string[];
  onSelect: () => void;
}

function EntryItem({ value, label, detail, icon, keywords, onSelect }: EntryItemProps) {
  const Icon = iconFor(icon);
  return (
    <CommandItem value={value} keywords={keywords} onSelect={onSelect}>
      <Icon aria-hidden="true" className="text-muted-foreground" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-foreground">{label}</span>
        {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
      </span>
    </CommandItem>
  );
}

interface ActionItemProps {
  value: string;
  label: string;
  icon: LucideIcon;
  keywords: string[];
  onSelect: () => void;
}

function ActionItem({ value, label, icon: Icon, keywords, onSelect }: ActionItemProps) {
  return (
    <CommandItem value={value} keywords={keywords} onSelect={onSelect}>
      <Icon aria-hidden="true" className="text-muted-foreground" />
      <span className="text-foreground">{label}</span>
    </CommandItem>
  );
}

const kbdClass = 'h-auto min-h-5 py-0.5';

export function CommandPalette({ nav }: CommandPaletteProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [recent, setRecent] = useState<RecentEntry[]>([]);
  const [isMac, setIsMac] = useState(false);

  const { pages, topics } = useMemo(() => buildEntries(nav), [nav]);

  useEffect(() => {
    setRecent(readRecent());
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.altKey) return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    const onOpen = () => setOpen(true);
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest('[data-command-palette-trigger]')) return;
      event.preventDefault();
      setOpen(true);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === RECENT_KEY || event.key === null) setRecent(readRecent());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
    window.addEventListener('storage', onStorage);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, onOpen);
      window.removeEventListener('storage', onStorage);
      document.removeEventListener('click', onClick);
    };
  }, []);

  const onOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) setSearch('');
  }, []);

  const go = useCallback((item: RecentEntry) => {
    const next = [item, ...readRecent().filter((entry) => entry.href !== item.href)].slice(0, RECENT_LIMIT);
    writeRecent(next);
    setRecent(next);
    setOpen(false);
    setSearch('');
    window.location.assign(item.href);
  }, []);

  const run = useCallback((action: () => void) => {
    setOpen(false);
    setSearch('');
    action();
  }, []);

  const stepTextSize = (step: number) => {
    const index = TEXT_SIZES.indexOf(currentTextSize());
    const next = TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, Math.max(0, index + step))] ?? '100';
    const applied = applyTextSize(next);
    toast.success(`Text size set to ${applied}%.`);
  };

  const copyLink = () => {
    const url = window.location.href;
    if (!navigator.clipboard) {
      toast.error('Copy is not available in this browser. Copy the address from the address bar.');
      return;
    }
    navigator.clipboard.writeText(url).then(
      () => toast.success('Link to this page copied.'),
      () => toast.error('Could not copy the link. Copy the address from the address bar.'),
    );
  };

  const clearRecent = () => {
    writeRecent([]);
    setRecent([]);
    toast.success('Recent items cleared.');
  };

  const query = search.trim();
  const modifier = isMac ? 'Cmd' : 'Ctrl';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[10vh] max-h-[80vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <DialogTitle className="sr-only">Search the site</DialogTitle>
        <DialogDescription className="sr-only">
          Search pages and knowledge topics, or run an action. Use the up and down arrow keys to move, Enter
          to open and Escape to close.
        </DialogDescription>
        <CommandPrimitive
          loop
          className="flex min-h-0 flex-col bg-popover text-popover-foreground"
          label="Search pages, topics and actions"
        >
          <div className="p-2">
            <div className="flex items-center gap-2 rounded-md border border-input bg-background px-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
              <SearchIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <CommandPrimitive.Input
                value={search}
                onValueChange={setSearch}
                aria-label="Search pages, topics and actions"
                placeholder="Search pages, topics and actions"
                className="min-h-9 w-full bg-transparent py-2 text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <CommandList className="max-h-[min(26rem,55vh)] border-t border-border">
            <CommandEmpty className="px-4 py-6 text-center text-sm text-muted-foreground">
              No results for "{query}". Try a shorter word, such as "contrast" or "tables".
            </CommandEmpty>

            {recent.length > 0 && (
              <CommandGroup heading="Recent">
                {recent.map((item) => (
                  <EntryItem
                    key={`recent-${item.href}`}
                    value={`recent ${item.href}`}
                    label={item.label}
                    detail={item.detail}
                    icon={item.icon}
                    keywords={[item.label, ...item.detail.split(' > ')]}
                    onSelect={() => go(item)}
                  />
                ))}
                <ActionItem
                  value="action clear-recent"
                  label="Clear recent items"
                  icon={Trash2Icon}
                  keywords={['clear', 'recent', 'history', 'forget']}
                  onSelect={() => run(clearRecent)}
                />
              </CommandGroup>
            )}

            <CommandGroup heading="Pages">
              {pages.map((item) => (
                <EntryItem
                  key={`page-${item.href}`}
                  value={`page ${item.href}`}
                  label={item.label}
                  detail={item.detail}
                  icon={item.icon}
                  keywords={item.keywords}
                  onSelect={() => go(item)}
                />
              ))}
            </CommandGroup>

            {query ? (
              <CommandGroup heading="Knowledge">
                {topics.map((item) => (
                  <EntryItem
                    key={`topic-${item.href}`}
                    value={`topic ${item.href}`}
                    label={item.label}
                    detail={item.detail}
                    icon={item.icon}
                    keywords={item.keywords}
                    onSelect={() => go(item)}
                  />
                ))}
              </CommandGroup>
            ) : (
              <p className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
                <BookOpenIcon aria-hidden="true" className="size-4 shrink-0" />
                Type to search {topics.length} knowledge topics.
              </p>
            )}

            <CommandSeparator />
            <CommandGroup heading="Actions">
              <ActionItem
                value="action text-larger"
                label="Make text larger"
                icon={PlusIcon}
                keywords={['text size', 'zoom', 'bigger', 'font']}
                onSelect={() => run(() => stepTextSize(1))}
              />
              <ActionItem
                value="action text-smaller"
                label="Make text smaller"
                icon={MinusIcon}
                keywords={['text size', 'zoom', 'smaller', 'font']}
                onSelect={() => run(() => stepTextSize(-1))}
              />
              <ActionItem
                value="action text-reset"
                label="Reset text size"
                icon={RotateCcwIcon}
                keywords={['text size', 'default', 'reset', 'font']}
                onSelect={() =>
                  run(() => {
                    applyTextSize('100');
                    toast.success('Text size reset to 100%.');
                  })
                }
              />
              <ActionItem
                value="action copy-link"
                label="Copy link to this page"
                icon={LinkIcon}
                keywords={['copy', 'share', 'url', 'link']}
                onSelect={() => run(copyLink)}
              />
            </CommandGroup>
          </CommandList>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border px-3 py-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Kbd className={kbdClass}>
                <ArrowUpIcon aria-hidden="true" />
                <span className="sr-only">Up arrow</span>
              </Kbd>
              <Kbd className={kbdClass}>
                <ArrowDownIcon aria-hidden="true" />
                <span className="sr-only">Down arrow</span>
              </Kbd>
              to move
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd className={kbdClass}>Enter</Kbd> to open
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd className={kbdClass}>Esc</Kbd> to close
            </span>
            <span className="inline-flex items-center gap-1">
              <Kbd className={kbdClass}>{modifier}</Kbd>
              <Kbd className={kbdClass}>K</Kbd> to toggle
            </span>
            <span className="ms-auto inline-flex items-center gap-1">
              <HistoryIcon aria-hidden="true" className="size-3.5" />
              {recent.length} recent
            </span>
          </div>
        </CommandPrimitive>
      </DialogContent>
    </Dialog>
  );
}

export default CommandPalette;
