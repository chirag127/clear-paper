// Section sidebar for desktop pages. It renders a NavNode tree of any depth
// with shadcn sidebar parts:
// - The current page is highlighted (aria-current, bold, inset bar) and its
//   ancestors start open.
// - Each branch has a chevron toggle; the label itself is a link.
// - The sidebar folds to an icon rail (Ctrl+B or Cmd+B, or the footer button).
//   Rail items show tooltips.
// - Collapsed state and open branches persist in localStorage.
// - A filter field narrows the tree and highlights matches.
// - Arrow keys move through visible links: Up, Down, Home, End; Right opens a
//   branch or enters it; Left closes it or moves to the parent.
import {
  Accessibility,
  AppWindow,
  BookOpen,
  ChevronRight,
  ChevronsDownUp,
  FileCog,
  FileText,
  Folder,
  LayoutDashboard,
  LayoutTemplate,
  type LucideIcon,
  Megaphone,
  Newspaper,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shapes,
  Type,
  X,
} from 'lucide-react';
import {
  type CSSProperties,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import IconButton from '@/components/cp/IconButton';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from '@/components/ui/sidebar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { findTrail, flattenTree, type NavNode } from '@/data/nav';
import { cn } from '@/lib/utils';

export interface AppSidebarProps {
  /** The section tree. Any depth works. */
  tree: NavNode[];
  /** Path of the current page, for example "/knowledge/color". */
  currentPath?: string;
  /** Visible heading of the sidebar and name of its navigation landmark. */
  label?: string;
}

const COLLAPSED_KEY = 'cp-sidebar-collapsed';
const OPEN_KEY = 'cp-sidebar-open';

/** Icons used by the showcase nav data. Unknown names fall back to Folder or FileText. */
const iconMap: Record<string, LucideIcon> = {
  Accessibility,
  AppWindow,
  BookOpen,
  FileCog,
  FileText,
  LayoutDashboard,
  LayoutTemplate,
  Megaphone,
  Newspaper,
  Palette,
  Shapes,
  Type,
};

const iconFor = (node: NavNode): LucideIcon =>
  (node.icon && iconMap[node.icon]) || (node.children?.length ? Folder : FileText);

/** Clear Paper focus: 2px solid ring colour, 2px offset, on keyboard focus only. */
const focusRing =
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring focus-visible:ring-0';

/** Non-colour cue for the current page: bold text plus an inset bar. */
const activeCue = 'data-active:font-semibold data-active:shadow-[inset_3px_0_0_var(--sidebar-primary)]';

const normalize = (path?: string): string => (path ?? '').replace(/\/$/, '') || '/';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    // Storage is blocked (private mode or policy). The sidebar still works for this page.
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is blocked. State then lasts only for this page view.
  }
}

interface FilterResult {
  nodes: NavNode[];
  /** Branches that contain a match and open while filtering. */
  open: Set<string>;
  matches: number;
}

/**
 * Keeps nodes whose label matches, plus the ancestors of matches.
 * A matching branch keeps all its children, so its context stays visible.
 */
function filterTree(tree: NavNode[], query: string): FilterResult {
  const open = new Set<string>();
  let matches = 0;
  const walk = (nodes: NavNode[]): NavNode[] =>
    nodes.flatMap((node) => {
      const kids = node.children ? walk(node.children) : [];
      const self = node.label.toLowerCase().includes(query);
      if (self) matches += 1;
      if (kids.length) open.add(node.href);
      if (self) return [node];
      if (kids.length) return [{ ...node, children: kids }];
      return [];
    });
  return { nodes: walk(tree), open, matches };
}

function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const start = query ? text.toLowerCase().indexOf(query) : -1;
  if (start < 0) return text;
  const end = start + query.length;
  return (
    <>
      {text.slice(0, start)}
      <mark className="rounded-sm bg-selection text-foreground">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

interface TreeState {
  current: string;
  trail: Set<string>;
  query: string;
  isOpen: (href: string) => boolean;
  setBranch: (href: string, open: boolean) => void;
}

const TreeContext = createContext<TreeState | null>(null);

function useTree(): TreeState {
  const value = useContext(TreeContext);
  if (!value) throw new Error('AppSidebar tree parts must render inside AppSidebar.');
  return value;
}

function ChevronToggle({ label, open, top }: { label: string; open: boolean; top: boolean }) {
  const action = `${open ? 'Collapse' : 'Expand'} ${label}`;
  const icon = (
    <ChevronRight
      aria-hidden="true"
      className={cn('transition-transform duration-200 motion-reduce:transition-none', open && 'rotate-90')}
    />
  );
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <CollapsibleTrigger asChild>
          {top ? (
            <SidebarMenuAction aria-label={action} className={cn('top-0.5! right-0.5 h-7 w-7', focusRing)}>
              {icon}
            </SidebarMenuAction>
          ) : (
            <button
              type="button"
              aria-label={action}
              className={cn(
                'absolute end-0 top-0 flex size-7 items-center justify-center rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&>svg]:size-4',
                focusRing,
              )}
            >
              {icon}
            </button>
          )}
        </CollapsibleTrigger>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={4}>
        {action}
      </TooltipContent>
    </Tooltip>
  );
}

function SubTree({ nodes, parent, depth }: { nodes: NavNode[]; parent: string; depth: number }) {
  return (
    <SidebarMenuSub className={cn('me-0 pe-0', depth > 1 && 'ms-2.5')}>
      {nodes.map((node) => (
        <SubItem key={node.href} node={node} parent={parent} depth={depth} />
      ))}
    </SidebarMenuSub>
  );
}

function SubItem({ node, parent, depth }: { node: NavNode; parent: string; depth: number }) {
  const tree = useTree();
  const kids = node.children ?? [];
  const active = node.href === tree.current;
  const link = (
    <SidebarMenuSubButton
      href={node.href}
      isActive={active}
      aria-current={active ? 'page' : undefined}
      data-cp-link={node.href}
      data-cp-parent={parent}
      className={cn(
        'h-auto min-h-7 py-1 text-sidebar-foreground',
        activeCue,
        kids.length > 0 && 'pe-8',
        tree.trail.has(node.href) && 'font-medium',
        focusRing,
      )}
    >
      <span className="whitespace-normal!">
        <Highlight text={node.label} query={tree.query} />
      </span>
    </SidebarMenuSubButton>
  );

  if (!kids.length) return <SidebarMenuSubItem>{link}</SidebarMenuSubItem>;

  const open = tree.isOpen(node.href);
  return (
    <Collapsible asChild open={open} onOpenChange={(value) => tree.setBranch(node.href, value)}>
      <SidebarMenuSubItem>
        {link}
        <ChevronToggle label={node.label} open={open} top={false} />
        <CollapsibleContent>
          <SubTree nodes={kids} parent={node.href} depth={depth + 1} />
        </CollapsibleContent>
      </SidebarMenuSubItem>
    </Collapsible>
  );
}

function TopItem({ node }: { node: NavNode }) {
  const tree = useTree();
  const kids = node.children ?? [];
  const active = node.href === tree.current;
  const Icon = iconFor(node);
  const link = (
    <SidebarMenuButton
      asChild
      isActive={active}
      tooltip={node.label}
      className={cn(
        'h-auto min-h-8 text-sidebar-foreground',
        activeCue,
        tree.trail.has(node.href) && 'font-medium',
        focusRing,
      )}
    >
      <a href={node.href} aria-current={active ? 'page' : undefined} data-cp-link={node.href}>
        <Icon aria-hidden="true" />
        <span className="whitespace-normal! group-data-[collapsible=icon]:sr-only">
          <Highlight text={node.label} query={tree.query} />
        </span>
      </a>
    </SidebarMenuButton>
  );

  if (!kids.length) return <SidebarMenuItem>{link}</SidebarMenuItem>;

  const open = tree.isOpen(node.href);
  return (
    <Collapsible asChild open={open} onOpenChange={(value) => tree.setBranch(node.href, value)}>
      <SidebarMenuItem>
        {link}
        <ChevronToggle label={node.label} open={open} top />
        <CollapsibleContent>
          <SubTree nodes={kids} parent={node.href} depth={1} />
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

/**
 * The aside in BaseLayout has a fixed width. This rule lets it shrink to the
 * icon rail. It only matches while this sidebar is collapsed.
 */
const railWidthRule = 'aside:has([data-cp-sidebar][data-state="collapsed"]){width:auto}';

export function AppSidebar({ tree, currentPath, label = 'In this section' }: AppSidebarProps) {
  const current = normalize(currentPath);
  const trailNodes = useMemo(() => findTrail(tree, current) ?? [], [tree, current]);
  const trail = useMemo(() => new Set(trailNodes.map((node) => node.href)), [trailNodes]);
  const { parentOf, branches } = useMemo(() => {
    const parents = new Map<string, string>();
    const withKids = new Set<string>();
    for (const { node, trail: path } of flattenTree(tree)) {
      const parent = path.at(-2);
      if (parent) parents.set(node.href, parent.href);
      if (node.children?.length) withKids.add(node.href);
    }
    return { parentOf: parents, branches: withKids };
  }, [tree]);

  const [collapsed, setCollapsed] = useState(false);
  const [openSet, setOpenSet] = useState<Set<string>>(() => new Set(trail));
  const [restored, setRestored] = useState(false);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => (q ? filterTree(tree, q) : null), [tree, q]);

  // Per-query branch overrides while filtering. Matching branches start open,
  // and the user can still toggle them without changing the saved tree state.
  const [searchOverrides, setSearchOverrides] = useState<{ q: string; map: Map<string, boolean> }>({
    q: '',
    map: new Map(),
  });

  const navRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const inputId = `${baseId}-filter`;
  const statusId = `${baseId}-status`;

  // Restore saved state after hydration, so server and client markup match.
  useEffect(() => {
    setCollapsed(readStorage(COLLAPSED_KEY) === 'true');
    const raw = readStorage(OPEN_KEY);
    if (raw) {
      try {
        const saved: unknown = JSON.parse(raw);
        if (Array.isArray(saved)) {
          const hrefs = saved.filter((item): item is string => typeof item === 'string');
          setOpenSet((prev) => new Set([...prev, ...hrefs]));
        }
      } catch {
        // A corrupt value is replaced on the next write.
      }
    }
    setRestored(true);
  }, []);

  // Keep ancestors of the current page open if currentPath changes on the client.
  useEffect(() => {
    if (trailNodes.length === 0) return;
    setOpenSet((prev) => {
      if (trailNodes.every((node) => prev.has(node.href))) return prev;
      const next = new Set(prev);
      for (const node of trailNodes) next.add(node.href);
      return next;
    });
  }, [trailNodes]);

  useEffect(() => {
    if (restored) writeStorage(OPEN_KEY, JSON.stringify([...openSet]));
  }, [openSet, restored]);

  // Bring the current page into view inside the sidebar, without scrolling the window.
  useEffect(() => {
    if (!current) return;
    const box = scrollRef.current;
    const link = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !link) return;
    const offset = link.getBoundingClientRect().top - box.getBoundingClientRect().top;
    if (offset < 0 || offset > box.clientHeight - link.offsetHeight) {
      box.scrollTop += offset - box.clientHeight / 2;
    }
  }, [current]);

  const setCollapsedSaved = useCallback((value: boolean) => {
    setCollapsed(value);
    if (value) setQuery('');
    writeStorage(COLLAPSED_KEY, String(value));
  }, []);

  const isOpen = useCallback(
    (href: string) => {
      if (!filtered) return openSet.has(href);
      if (searchOverrides.q === q) {
        const override = searchOverrides.map.get(href);
        if (override !== undefined) return override;
      }
      return filtered.open.has(href);
    },
    [filtered, q, searchOverrides, openSet],
  );

  const setBranch = useCallback(
    (href: string, open: boolean) => {
      if (filtered) {
        setSearchOverrides((prev) => {
          const next = prev.q === q ? new Map(prev.map) : new Map<string, boolean>();
          next.set(href, open);
          return { q, map: next };
        });
        return;
      }
      setOpenSet((prev) => {
        const next = new Set(prev);
        if (open) next.add(href);
        else next.delete(href);
        return next;
      });
    },
    [filtered, q],
  );

  const treeState = useMemo<TreeState>(
    () => ({ current, trail, query: q, isOpen, setBranch }),
    [current, trail, q, isOpen, setBranch],
  );

  const collapseAll = () => {
    if (filtered) setSearchOverrides({ q, map: new Map([...branches].map((href) => [href, false])) });
    else setOpenSet(new Set(trail));
  };

  const openFilter = () => {
    setCollapsedSaved(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const onTreeKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const root = navRef.current;
    const target = event.target as HTMLElement;
    const href = target.dataset.cpLink;
    if (!root || !href) return;
    const links = Array.from(root.querySelectorAll<HTMLElement>('[data-cp-link]')).filter(
      (link) => link.getClientRects().length > 0,
    );
    const index = links.indexOf(target);
    const focusLink = (selector: string) => root.querySelector<HTMLElement>(selector)?.focus();

    switch (event.key) {
      case 'ArrowDown':
        links[index + 1]?.focus();
        break;
      case 'ArrowUp':
        links[index - 1]?.focus();
        break;
      case 'Home':
        links[0]?.focus();
        break;
      case 'End':
        links.at(-1)?.focus();
        break;
      case 'ArrowRight':
        if (collapsed || !branches.has(href)) return;
        if (isOpen(href)) focusLink(`[data-cp-parent="${CSS.escape(href)}"]`);
        else setBranch(href, true);
        break;
      case 'ArrowLeft': {
        if (collapsed) return;
        const parent = parentOf.get(href);
        if (branches.has(href) && isOpen(href)) setBranch(href, false);
        else if (parent) focusLink(`[data-cp-link="${CSS.escape(parent)}"]`);
        else return;
        break;
      }
      default:
        return;
    }
    event.preventDefault();
  };

  const nodes = filtered ? filtered.nodes : tree;
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const matchText = filtered
    ? `${filtered.matches} ${filtered.matches === 1 ? 'topic matches' : 'topics match'} "${query.trim()}".`
    : '';

  return (
    <TooltipProvider delayDuration={200}>
      <SidebarProvider
        open={!collapsed}
        onOpenChange={(open) => setCollapsedSaved(!open)}
        data-cp-sidebar=""
        data-state={collapsed ? 'collapsed' : 'expanded'}
        className="sticky top-[calc(var(--cp-header-height,4rem)+1.5rem)] my-6 min-h-0 w-fit"
        style={{ '--sidebar-width': '18rem', '--sidebar-width-icon': '3rem' } as CSSProperties}
      >
        <style>{railWidthRule}</style>
        <Sidebar
          collapsible="none"
          data-collapsible={collapsed ? 'icon' : ''}
          data-state={collapsed ? 'collapsed' : 'expanded'}
          className={cn(
            'group h-auto max-h-[calc(100svh-var(--cp-header-height,4rem)-3rem)] rounded-lg border border-sidebar-border transition-[width] duration-200 ease-linear motion-reduce:transition-none',
            collapsed ? 'w-(--sidebar-width-icon)' : 'w-(--sidebar-width)',
          )}
        >
          <SidebarHeader className="gap-1.5 group-data-[collapsible=icon]:hidden">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={inputId} className="text-xs font-medium text-sidebar-foreground">
                Filter topics
              </label>
              <IconButton
                label="Collapse all"
                icon={<ChevronsDownUp />}
                size="icon-sm"
                tooltipSide="bottom"
                className={focusRing}
                onClick={collapseAll}
              />
            </div>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute start-2 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <SidebarInput
                ref={inputRef}
                id={inputId}
                type="search"
                value={query}
                autoComplete="off"
                spellCheck={false}
                placeholder="For example, contrast"
                aria-describedby={statusId}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && query) {
                    event.preventDefault();
                    event.stopPropagation();
                    setQuery('');
                  }
                }}
                className={cn('ps-8 pe-8 [&::-webkit-search-cancel-button]:appearance-none', focusRing)}
              />
              {query ? (
                <IconButton
                  label="Clear filter"
                  icon={<X />}
                  size="icon-xs"
                  className={cn('absolute end-1 top-1/2 -translate-y-1/2', focusRing)}
                  onClick={() => {
                    setQuery('');
                    inputRef.current?.focus();
                  }}
                />
              ) : null}
            </div>
            <p
              id={statusId}
              role="status"
              className={cn('text-xs text-muted-foreground', !filtered && 'sr-only')}
            >
              {matchText}
            </p>
          </SidebarHeader>

          <SidebarHeader className="hidden group-data-[collapsible=icon]:flex">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="Filter topics"
                  aria-label="Filter topics"
                  onClick={openFilter}
                  className={focusRing}
                >
                  <Search aria-hidden="true" />
                  <span className="group-data-[collapsible=icon]:sr-only">Filter topics</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <div
            ref={scrollRef}
            className="relative flex min-h-0 flex-1 flex-col overflow-y-auto group-data-[collapsible=icon]:overflow-hidden"
          >
            <SidebarGroup>
              <SidebarGroupLabel id={headingId} className="text-muted-foreground">
                {label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <TreeContext.Provider value={treeState}>
                  <nav ref={navRef} aria-labelledby={headingId} onKeyDown={onTreeKeyDown}>
                    {nodes.length > 0 ? (
                      <SidebarMenu className="gap-0.5">
                        {nodes.map((node) => (
                          <TopItem key={node.href} node={node} />
                        ))}
                      </SidebarMenu>
                    ) : filtered ? (
                      <div className="flex flex-col items-start gap-2 px-2 py-4 text-sm group-data-[collapsible=icon]:hidden">
                        <p>No topics match "{query.trim()}".</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className={focusRing}
                          onClick={() => {
                            setQuery('');
                            inputRef.current?.focus();
                          }}
                        >
                          Clear filter
                        </Button>
                      </div>
                    ) : (
                      <p className="px-2 py-4 text-sm text-muted-foreground group-data-[collapsible=icon]:hidden">
                        No pages in this section yet.
                      </p>
                    )}
                  </nav>
                </TreeContext.Provider>
              </SidebarGroupContent>
            </SidebarGroup>
          </div>

          <SidebarFooter className="border-t border-sidebar-border">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip={`${toggleLabel} (Ctrl+B)`}
                  aria-label={toggleLabel}
                  aria-keyshortcuts="Control+B Meta+B"
                  onClick={() => setCollapsedSaved(!collapsed)}
                  className={focusRing}
                >
                  {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
                  <span className="group-data-[collapsible=icon]:sr-only">{toggleLabel}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export default AppSidebar;
