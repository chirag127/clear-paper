// Tools directory island for /templates/tools: search, a category sidebar
// with counts, filter chips, favorites, recently used, sort, a grid or list
// view, a detail sheet and empty states.
//
// The server renders the default view. After hydration the island reads
// favorites, recent tools and the view from localStorage, and the search,
// category and open tool from the URL (?q=, ?category=, ?tool=), so a link
// can be shared.
import {
  Accessibility,
  AlignLeft,
  AppWindow,
  ArrowLeftRight,
  ArrowUpRight,
  Binary,
  Blend,
  Braces,
  Calculator,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  CaseSensitive,
  Check,
  Clock,
  Code,
  Contrast,
  Copy,
  Crop,
  Database,
  Diff,
  Eye,
  FileCode,
  FileImage,
  FileLock2,
  Film,
  Fingerprint,
  Focus,
  Gauge,
  Globe,
  Hash,
  Heading,
  History,
  Hourglass,
  ImagePlus,
  KeyRound,
  Landmark,
  LayoutGrid,
  Link,
  Link2,
  List,
  ListOrdered,
  ListX,
  Lock,
  type LucideIcon,
  MapPinOff,
  MessageSquareText,
  Palette,
  Percent,
  Pipette,
  QrCode,
  Ratio,
  Regex,
  Replace,
  RotateCcw,
  Ruler,
  Scaling,
  ScanLine,
  Search,
  SearchX,
  Sheet as SheetIcon,
  ShieldAlert,
  ShieldCheck,
  Shrink,
  Smartphone,
  Star,
  Tag,
  Target,
  Timer,
  TrendingUp,
  Type,
  Users,
  X,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { IconButton } from '@/components/cp/IconButton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group';
import { Kbd } from '@/components/ui/kbd';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { cn } from '@/lib/utils';
import {
  type CategoryId,
  categoryLabel,
  FILTER_CHIPS,
  type FilterChip,
  formatCount,
  formatDay,
  isNew,
  searchText,
  TAG_LABEL,
  TOOL_CATEGORIES,
  type Tool,
  type ToolIconName,
  tools,
} from './tools-data';

type CategoryFilter = 'all' | 'favorites' | CategoryId;
type SortKey = 'popular' | 'name' | 'newest';
type View = 'grid' | 'list';

const STORAGE = {
  favorites: 'cp-tools-favorites',
  recent: 'cp-tools-recent',
  view: 'cp-tools-view',
} as const;

const RECENT_LIMIT = 6;

const SUGGESTIONS = ['contrast', 'JSON', 'date', 'image'];

const toolIcons: Record<ToolIconName, LucideIcon> = {
  Type,
  CaseSensitive,
  Gauge,
  MessageSquareText,
  Diff,
  ListX,
  Replace,
  Link2,
  Braces,
  Sheet: SheetIcon,
  FileCode,
  Regex,
  Binary,
  Link,
  KeyRound,
  Database,
  Contrast,
  Palette,
  Pipette,
  Eye,
  Blend,
  ScanLine,
  Focus,
  Heading,
  ImagePlus,
  Target,
  ListOrdered,
  Smartphone,
  AlignLeft,
  Tag,
  Accessibility,
  Shrink,
  Scaling,
  FileImage,
  Code,
  AppWindow,
  Film,
  QrCode,
  Crop,
  Landmark,
  Percent,
  TrendingUp,
  ArrowLeftRight,
  Ruler,
  Users,
  Calculator,
  Ratio,
  CalendarRange,
  Globe,
  Clock,
  Timer,
  CalendarDays,
  CalendarClock,
  CalendarCheck,
  Hourglass,
  Lock,
  ShieldCheck,
  Hash,
  Fingerprint,
  MapPinOff,
  FileLock2,
  ShieldAlert,
};

const categoryIcons: Record<CategoryFilter, LucideIcon> = {
  all: LayoutGrid,
  favorites: Star,
  text: Type,
  code: Braces,
  color: Palette,
  a11y: Accessibility,
  media: FileImage,
  math: Calculator,
  time: Clock,
  security: ShieldCheck,
};

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: 'popular', label: 'Most used this week' },
  { id: 'name', label: 'Name, A to Z' },
  { id: 'newest', label: 'Newest first' },
];

const toolById = new Map(tools.map((tool) => [tool.id, tool]));
const haystack = new Map(tools.map((tool) => [tool.id, searchText(tool)]));
const chipIds = new Set<string>(FILTER_CHIPS.map((chip) => chip.id));
const categoryIds = new Set<string>(TOOL_CATEGORIES.map((category) => category.id));

const isChip = (value: string): value is FilterChip => chipIds.has(value);
const isCategoryFilter = (value: string): value is CategoryFilter =>
  value === 'all' || value === 'favorites' || categoryIds.has(value);
const isSortKey = (value: string): value is SortKey => SORT_OPTIONS.some((option) => option.id === value);

const filterLabel = (filter: CategoryFilter): string =>
  filter === 'all' ? 'All tools' : filter === 'favorites' ? 'Favorites' : categoryLabel(filter);

const sorters: Record<SortKey, (a: Tool, b: Tool) => number> = {
  popular: (a, b) => b.weeklyUses - a.weeklyUses,
  name: (a, b) => a.name.localeCompare(b.name, 'en'),
  newest: (a, b) => b.added.localeCompare(a.added) || a.name.localeCompare(b.name, 'en'),
};

/** Reads a stored list of tool ids. Unknown ids and bad JSON are dropped. */
function readIds(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string' && toolById.has(id))
      : [];
  } catch (error) {
    console.warn(`ToolsDirectory: could not read ${key}`, error);
    return [];
  }
}

function readView(): View | null {
  try {
    const value = window.localStorage.getItem(STORAGE.view);
    return value === 'grid' || value === 'list' ? value : null;
  } catch (error) {
    console.warn('ToolsDirectory: could not read the saved view', error);
    return null;
  }
}

/** Storage can be blocked (private mode, site settings). The page still works for this visit. */
function store(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`ToolsDirectory: could not save ${key}`, error);
  }
}

/**
 * Runs the callback once no Astro island still waits to hydrate (Astro drops
 * the ssr attribute after hydration), or after about 4 seconds at most.
 * Returns a cancel function.
 */
function afterIslandsHydrate(callback: () => void): () => void {
  let timer = 0;
  let tries = 0;
  const check = () => {
    tries += 1;
    if (!document.querySelector('astro-island[ssr]') || tries > 40) callback();
    else timer = window.setTimeout(check, 100);
  };
  timer = window.setTimeout(check, 0);
  return () => window.clearTimeout(timer);
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

export function ToolsDirectory() {
  const [hydrated, setHydrated] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<CategoryFilter>('all');
  const [chips, setChips] = React.useState<FilterChip[]>([]);
  const [sort, setSort] = React.useState<SortKey>('popular');
  const [view, setView] = React.useState<View>('grid');
  const [favorites, setFavorites] = React.useState<string[]>([]);
  const [recent, setRecent] = React.useState<string[]>([]);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [shownId, setShownId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState('');
  const searchRef = React.useRef<HTMLInputElement>(null);

  // Load saved choices and the URL state once, after the server-rendered view hydrates.
  React.useEffect(() => {
    setFavorites(readIds(STORAGE.favorites));
    setRecent(readIds(STORAGE.recent));
    const savedView = readView();
    if (savedView) setView(savedView);

    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if (q) setQuery(q);
    const cat = params.get('category');
    if (cat && isCategoryFilter(cat)) setCategory(cat);
    const sortParam = params.get('sort');
    if (sortParam && isSortKey(sortParam)) setSort(sortParam);
    const toolParam = params.get('tool');
    let cancel = () => {};
    if (toolParam && toolById.has(toolParam)) {
      setShownId(toolParam);
      // The sheet hides the rest of the page from assistive tech. Opening it
      // before the header and other islands hydrate would change their server
      // HTML and cause a hydration mismatch, so wait for them first.
      cancel = afterIslandsHydrate(() => setSheetOpen(true));
    }
    setHydrated(true);
    return cancel;
  }, []);

  // Keep the URL in step so the current search, category and open tool can be shared.
  React.useEffect(() => {
    if (!hydrated) return;
    const url = new URL(window.location.href);
    const setParam = (key: string, value: string) => {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    };
    setParam('q', query.trim());
    setParam('category', category === 'all' ? '' : category);
    setParam('sort', sort === 'popular' ? '' : sort);
    setParam('tool', sheetOpen && shownId ? shownId : '');
    const next = `${url.pathname}${url.search}${url.hash}`;
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (next !== current) window.history.replaceState(window.history.state, '', next);
  }, [hydrated, query, category, sort, sheetOpen, shownId]);

  // Press "/" anywhere outside a field to jump to the search box.
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const words = React.useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);

  // Search and chips apply first. The category counts come from this set.
  const matched = React.useMemo(
    () =>
      tools.filter((tool) => {
        const text = haystack.get(tool.id) ?? '';
        if (!words.every((word) => text.includes(word))) return false;
        return chips.every((chip) => (chip === 'new' ? isNew(tool) : tool.tags.includes(chip)));
      }),
    [words, chips],
  );

  const favoriteSet = React.useMemo(() => new Set(favorites), [favorites]);

  const counts = React.useMemo(() => {
    const result: Record<CategoryFilter, number> = {
      all: matched.length,
      favorites: matched.filter((tool) => favoriteSet.has(tool.id)).length,
      text: 0,
      code: 0,
      color: 0,
      a11y: 0,
      media: 0,
      math: 0,
      time: 0,
      security: 0,
    };
    for (const tool of matched) result[tool.category] += 1;
    return result;
  }, [matched, favoriteSet]);

  const results = React.useMemo(() => {
    const inCategory = matched.filter((tool) =>
      category === 'all'
        ? true
        : category === 'favorites'
          ? favoriteSet.has(tool.id)
          : tool.category === category,
    );
    return [...inCategory].sort(sorters[sort]);
  }, [matched, category, favoriteSet, sort]);

  const recentTools = recent.flatMap((id) => {
    const tool = toolById.get(id);
    return tool ? [tool] : [];
  });
  const shownTool = shownId ? toolById.get(shownId) : undefined;
  const hasFilters = words.length > 0 || chips.length > 0 || category !== 'all';

  const toggleFavorite = (id: string) => {
    const tool = toolById.get(id);
    if (!tool) return;
    const adding = !favoriteSet.has(id);
    const next = adding ? [...favorites, id] : favorites.filter((item) => item !== id);
    setFavorites(next);
    store(STORAGE.favorites, JSON.stringify(next));
    setAnnouncement(
      adding
        ? `${tool.name} added to favorites. ${next.length} in favorites.`
        : `${tool.name} removed from favorites. ${next.length} in favorites.`,
    );
  };

  const openTool = (id: string) => {
    if (!toolById.has(id)) return;
    setShownId(id);
    setSheetOpen(true);
    const next = [id, ...recent.filter((item) => item !== id)].slice(0, RECENT_LIMIT);
    setRecent(next);
    store(STORAGE.recent, JSON.stringify(next));
  };

  const clearRecent = () => {
    setRecent([]);
    store(STORAGE.recent, '[]');
    setAnnouncement('Recently used list cleared.');
  };

  const changeView = (next: View) => {
    setView(next);
    store(STORAGE.view, next);
  };

  const clearSearch = () => {
    setQuery('');
    searchRef.current?.focus();
  };

  const resetAll = () => {
    setQuery('');
    setChips([]);
    setCategory('all');
    setAnnouncement('Search and filters cleared. Showing all tools.');
  };

  const copyLink = (tool: Tool) => {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set('tool', tool.id);
    const text = url.toString();
    if (!navigator.clipboard) {
      toast.error('Could not copy the link', {
        description: 'This browser has no clipboard access here. Copy the address bar instead.',
      });
      return;
    }
    navigator.clipboard.writeText(text).then(
      () => toast.success(`Link to ${tool.name} copied`, { description: text }),
      (error: unknown) => {
        console.error('ToolsDirectory: clipboard write failed', error);
        toast.error('Could not copy the link', {
          description: 'Your browser blocked the clipboard. Copy the address bar instead.',
        });
      },
    );
  };

  const resultsTitle = filterLabel(category);
  const statusText =
    results.length === tools.length
      ? `Showing all ${tools.length} tools`
      : `Showing ${results.length} of ${tools.length} tools`;

  return (
    <div className="flex flex-col gap-6">
      <search className="flex flex-col gap-1.5">
        <Label htmlFor="tool-search">Search tools</Label>
        <InputGroup className="h-10 bg-card">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id="tool-search"
            ref={searchRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                setQuery('');
              }
            }}
            placeholder="Try contrast, JSON or time zone"
            autoComplete="off"
            enterKeyHint="search"
            aria-describedby="tool-search-hint"
            className="h-full [&::-webkit-search-cancel-button]:appearance-none"
          />
          {query ? (
            <InputGroupAddon align="inline-end">
              <IconButton size="icon-sm" label="Clear search" icon={<X />} onClick={clearSearch} />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
        <p id="tool-search-hint" className="text-sm text-muted-foreground">
          Searches names, descriptions, inputs and outputs. Press <Kbd>/</Kbd> to jump here and <Kbd>Esc</Kbd>{' '}
          to clear.
        </p>
      </search>

      <div className="flex flex-col gap-2">
        <span id="tool-filters-label" className="text-sm font-medium">
          Show only tools that are
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            type="multiple"
            variant="outline"
            spacing={2}
            aria-labelledby="tool-filters-label"
            value={chips}
            onValueChange={(next: string[]) => setChips(next.filter(isChip))}
            className="flex-wrap"
          >
            {FILTER_CHIPS.map((chip) => {
              const on = chips.includes(chip.id);
              return (
                <ToggleGroupItem
                  key={chip.id}
                  value={chip.id}
                  className="rounded-full bg-card data-[state=on]:border-primary data-[state=on]:bg-accent data-[state=on]:font-semibold"
                >
                  {on ? <Check aria-hidden="true" /> : null}
                  {chip.label}
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
          {chips.length > 0 ? (
            <Button type="button" variant="link" size="sm" onClick={() => setChips([])}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </div>

      <section aria-labelledby="recent-heading" className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="recent-heading" className="flex items-center gap-2 text-base font-semibold">
            <History aria-hidden="true" className="size-4" />
            Recently used
          </h2>
          {recentTools.length > 0 ? (
            <Button type="button" variant="ghost" size="sm" onClick={clearRecent}>
              <RotateCcw aria-hidden="true" />
              Clear history
            </Button>
          ) : null}
        </div>
        {recentTools.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {recentTools.map((tool) => {
              const Icon = toolIcons[tool.icon];
              return (
                <li key={tool.id}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-input"
                    aria-haspopup="dialog"
                    onClick={() => openTool(tool.id)}
                  >
                    <Icon aria-hidden="true" />
                    {tool.name}
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            Tools you open show up here, newest first. The list stays in this browser only.
          </p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <h2 id="category-heading" className="mb-2 text-sm font-semibold">
            Categories
          </h2>
          <ul aria-labelledby="category-heading" className="flex flex-col gap-0.5">
            {(['all', 'favorites', ...TOOL_CATEGORIES.map((item) => item.id)] as CategoryFilter[]).map(
              (id) => {
                const Icon = categoryIcons[id];
                const active = category === id;
                return (
                  <li key={id} className={id === 'favorites' ? 'mb-2 border-b pb-2' : undefined}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(id)}
                      className={cn(
                        'flex w-full items-center gap-2 rounded-md border-l-4 border-transparent px-2 py-1.5 text-left text-sm hover:bg-accent',
                        active && 'border-l-primary bg-accent font-semibold',
                      )}
                    >
                      <Icon aria-hidden="true" className="size-4 shrink-0" />
                      <span className="min-w-0 flex-1">{filterLabel(id)}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {counts[id]}
                        <span className="sr-only"> tools</span>
                      </span>
                    </button>
                  </li>
                );
              },
            )}
          </ul>
        </div>

        <section aria-labelledby="results-heading" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="results-heading" className="text-xl font-semibold">
                {resultsTitle}
              </h2>
              <p aria-live="polite" className="text-sm text-muted-foreground">
                {statusText}
                {words.length > 0 ? ` for "${query.trim()}"` : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1.5 lg:hidden">
                <Label htmlFor="tool-category">Category</Label>
                <NativeSelect
                  id="tool-category"
                  value={category}
                  onChange={(event) => {
                    if (isCategoryFilter(event.target.value)) setCategory(event.target.value);
                  }}
                  className="bg-card"
                >
                  {(['all', 'favorites', ...TOOL_CATEGORIES.map((item) => item.id)] as CategoryFilter[]).map(
                    (id) => (
                      <NativeSelectOption key={id} value={id}>
                        {`${filterLabel(id)} (${counts[id]})`}
                      </NativeSelectOption>
                    ),
                  )}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="tool-sort">Sort by</Label>
                <NativeSelect
                  id="tool-sort"
                  value={sort}
                  onChange={(event) => {
                    if (isSortKey(event.target.value)) setSort(event.target.value);
                  }}
                  className="bg-card"
                >
                  {SORT_OPTIONS.map((option) => (
                    <NativeSelectOption key={option.id} value={option.id}>
                      {option.label}
                    </NativeSelectOption>
                  ))}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <span id="tool-view-label" className="text-sm leading-none font-medium">
                  View
                </span>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  spacing={0}
                  aria-labelledby="tool-view-label"
                  value={view}
                  onValueChange={(next: string) => {
                    if (next === 'grid' || next === 'list') changeView(next);
                  }}
                  className="bg-card"
                >
                  <ToggleGroupItem
                    value="grid"
                    className="data-[state=on]:bg-accent data-[state=on]:font-semibold"
                  >
                    <LayoutGrid aria-hidden="true" />
                    Grid
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="list"
                    className="data-[state=on]:bg-accent data-[state=on]:font-semibold"
                  >
                    <List aria-hidden="true" />
                    List
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>
          </div>

          {results.length > 0 ? (
            <ul
              aria-labelledby="results-heading"
              className={cn(
                view === 'grid' ? 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3' : 'flex flex-col gap-2',
              )}
            >
              {results.map((tool) => (
                <ToolItem
                  key={tool.id}
                  tool={tool}
                  view={view}
                  favorite={favoriteSet.has(tool.id)}
                  onToggleFavorite={toggleFavorite}
                  onOpen={openTool}
                />
              ))}
            </ul>
          ) : category === 'favorites' && favorites.length === 0 ? (
            <Empty className="border border-dashed border-input bg-card py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Star aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-base">No favorites yet</EmptyTitle>
                <EmptyDescription>
                  Select the star on any tool to keep it here. Favorites stay in this browser.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button type="button" onClick={() => setCategory('all')}>
                  Browse all tools
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <Empty className="border border-dashed border-input bg-card py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle className="text-base">
                  {words.length > 0 ? `No tools match "${query.trim()}"` : 'No tools match these filters'}
                </EmptyTitle>
                <EmptyDescription>
                  {`Looked in ${resultsTitle.toLowerCase()}`}
                  {chips.length > 0
                    ? ` with: ${chips.map((chip) => FILTER_CHIPS.find((item) => item.id === chip)?.label ?? chip).join(', ')}`
                    : ''}
                  . Check the spelling, use fewer words or remove a filter.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <div className="flex flex-wrap justify-center gap-2">
                  {words.length > 0 ? (
                    <Button type="button" variant="outline" className="border-input" onClick={clearSearch}>
                      Clear search
                    </Button>
                  ) : null}
                  {chips.length > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="border-input"
                      onClick={() => setChips([])}
                    >
                      Clear filters
                    </Button>
                  ) : null}
                  {category !== 'all' ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="border-input"
                      onClick={() => setCategory('all')}
                    >
                      Search all categories
                    </Button>
                  ) : null}
                  {hasFilters ? (
                    <Button type="button" onClick={resetAll}>
                      Reset everything
                    </Button>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">Or try one of these searches:</p>
                <ul className="flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((word) => (
                    <li key={word}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setQuery(word);
                          setChips([]);
                          setCategory('all');
                        }}
                      >
                        {word}
                      </Button>
                    </li>
                  ))}
                </ul>
              </EmptyContent>
            </Empty>
          )}
        </section>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <Sheet open={sheetOpen && shownTool !== undefined} onOpenChange={setSheetOpen}>
        {shownTool ? (
          <ToolSheet
            tool={shownTool}
            favorite={favoriteSet.has(shownTool.id)}
            onToggleFavorite={toggleFavorite}
            onCopyLink={copyLink}
          />
        ) : null}
      </Sheet>
    </div>
  );
}

interface ToolItemProps {
  tool: Tool;
  view: View;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onOpen: (id: string) => void;
}

function ToolItem({ tool, view, favorite, onToggleFavorite, onOpen }: ToolItemProps) {
  const Icon = toolIcons[tool.icon];
  const headingId = `tool-${tool.id}-name`;
  const fresh = isNew(tool);

  const favoriteButton = (
    <IconButton
      label={favorite ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
      icon={<Star className={cn('size-4', favorite && 'fill-current text-warning')} />}
      onClick={() => onToggleFavorite(tool.id)}
    />
  );

  const openButton = (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="border-input"
      aria-haspopup="dialog"
      onClick={() => onOpen(tool.id)}
    >
      Open<span className="sr-only"> {tool.name}</span>
      <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
    </Button>
  );

  if (view === 'list') {
    return (
      <li>
        <article
          aria-labelledby={headingId}
          className="flex flex-col gap-3 rounded-xl bg-card p-3 text-card-foreground ring-1 ring-foreground/10 sm:flex-row sm:items-center"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
            >
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 id={headingId} className="text-base leading-snug font-semibold">
                  {tool.name}
                </h3>
                {fresh ? <Badge className="h-auto">New</Badge> : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {categoryLabel(tool.category)},{' '}
                <span className="tabular-nums">{formatCount(tool.weeklyUses)}</span> uses this week
              </p>
              <p className="mt-1 text-sm">{tool.summary}</p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-1 sm:shrink-0">
            {favoriteButton}
            {openButton}
          </div>
        </article>
      </li>
    );
  }

  return (
    <li>
      <article
        aria-labelledby={headingId}
        className="flex h-full flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary"
          >
            <Icon className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 id={headingId} className="text-base leading-snug font-semibold">
              {tool.name}
            </h3>
            <p className="text-sm text-muted-foreground">{categoryLabel(tool.category)}</p>
          </div>
          {favoriteButton}
        </div>
        <p className="text-sm">{tool.summary}</p>
        <ul aria-label={`${tool.name} features`} className="flex flex-wrap gap-1.5">
          {fresh ? (
            <li>
              <Badge className="h-auto">New</Badge>
            </li>
          ) : null}
          {tool.tags.map((tag) => (
            <li key={tag}>
              <Badge variant="secondary" className="h-auto">
                {TAG_LABEL[tag]}
              </Badge>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">{formatCount(tool.weeklyUses)}</span>{' '}
            uses this week
          </p>
          {openButton}
        </div>
      </article>
    </li>
  );
}

interface ToolSheetProps {
  tool: Tool;
  favorite: boolean;
  onToggleFavorite: (id: string) => void;
  onCopyLink: (tool: Tool) => void;
}

function ToolSheet({ tool, favorite, onToggleFavorite, onCopyLink }: ToolSheetProps) {
  const Icon = toolIcons[tool.icon];
  const details: [string, string][] = [
    ['Category', categoryLabel(tool.category)],
    ['What you give it', tool.input],
    ['What you get back', tool.output],
    ['Uses this week', formatCount(tool.weeklyUses)],
    ['Added', `${formatDay(tool.added)}${isNew(tool) ? ' (new)' : ''}`],
    ['Works', tool.tags.map((tag) => TAG_LABEL[tag]).join(', ')],
  ];

  return (
    <SheetContent
      side="right"
      showCloseButton={false}
      className="overflow-y-auto data-[side=right]:w-full data-[side=right]:sm:max-w-md"
    >
      <SheetHeader className="pr-14">
        <span
          aria-hidden="true"
          className="mb-2 flex size-10 items-center justify-center rounded-lg bg-secondary text-primary"
        >
          <Icon className="size-5" />
        </span>
        <SheetTitle className="text-lg font-semibold">{tool.name}</SheetTitle>
        <SheetDescription>{tool.summary}</SheetDescription>
      </SheetHeader>

      <div className="flex flex-col gap-4 px-4">
        <dl className="grid gap-3 text-sm">
          {details.map(([term, value]) => (
            <div key={term} className="grid gap-0.5">
              <dt className="font-medium text-muted-foreground">{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="rounded-lg bg-secondary p-3 text-sm">
          Read the related guide: <a href={tool.guide.href}>{tool.guide.label}</a>
        </p>
      </div>

      <SheetFooter className="flex-row flex-wrap">
        <Button type="button" variant="outline" className="border-input" onClick={() => onCopyLink(tool)}>
          <Copy aria-hidden="true" />
          Copy link
        </Button>
        <Button
          type="button"
          variant="outline"
          className="border-input"
          aria-pressed={favorite}
          onClick={() => onToggleFavorite(tool.id)}
        >
          <Star aria-hidden="true" className={cn(favorite && 'fill-current text-warning')} />
          {favorite ? 'In favorites' : 'Add to favorites'}
        </Button>
        <SheetClose asChild>
          <Button type="button">Done</Button>
        </SheetClose>
      </SheetFooter>

      <SheetClose asChild>
        <IconButton label="Close" icon={<X />} tooltipSide="left" className="absolute top-3 right-3" />
      </SheetClose>
    </SheetContent>
  );
}

export default ToolsDirectory;
