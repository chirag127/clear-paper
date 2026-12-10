// Mobile navigation: a hamburger button that opens a full-width Sheet.
//
// The Sheet holds the whole site tree as nested Collapsibles, at any depth.
// Branches on the path to the current page start open. Each branch has a link
// to its own page and a separate chevron button that shows or hides its
// children. The Sheet also has a search button (opens the command palette)
// and the inline text size control. The hamburger is hidden at 64rem and up,
// where the header shows the mega menu instead.
import { ChevronRightIcon, HouseIcon, MenuIcon, SearchIcon, XIcon } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { openCommandPalette } from '@/components/cp/CommandPalette';
import { IconButton } from '@/components/cp/IconButton';
import { focusRingClass, isActivePath, NavIcon, normalizePath } from '@/components/cp/MegaMenu';
import { TextSizeControl } from '@/components/cp/TextSizeControl';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { NavNode } from '@/data/nav';
import { cn } from '@/lib/utils';

export interface MobileNavProps {
  nav: NavNode[];
  /** Current page path, used to open the matching branches. */
  currentPath?: string;
  className?: string;
}

/** True when the node or one of its descendants is the current page. */
const containsPath = (node: NavNode, path: string): boolean =>
  normalizePath(node.href) === path || (node.children ?? []).some((child) => containsPath(child, path));

const countNodes = (nodes: NavNode[]): number =>
  nodes.reduce((total, node) => total + 1 + countNodes(node.children ?? []), 0);

interface TreeProps {
  nodes: NavNode[];
  depth: number;
  path: string;
  currentPath?: string;
  onNavigate: () => void;
}

function Tree({ nodes, depth, path, currentPath, onNavigate }: TreeProps) {
  return (
    <ul className={cn('space-y-0.5', depth > 0 && 'ms-4 border-s border-border ps-2')}>
      {nodes.map((node) => (
        <TreeItem
          key={node.href}
          node={node}
          depth={depth}
          path={path}
          currentPath={currentPath}
          onNavigate={onNavigate}
        />
      ))}
    </ul>
  );
}

function TreeItem({
  node,
  depth,
  path,
  currentPath,
  onNavigate,
}: Omit<TreeProps, 'nodes'> & { node: NavNode }) {
  const children = node.children ?? [];
  const [open, setOpen] = useState(() => children.length > 0 && containsPath(node, path));
  const current = normalizePath(node.href) === path && !node.href.includes('#');
  const onTrail = !current && containsPath(node, path);

  const link = (
    <a
      href={node.href}
      aria-current={current ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(
        'flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-foreground hover:bg-accent hover:text-accent-foreground',
        depth === 0 ? 'text-base font-semibold' : 'text-sm',
        current && 'bg-accent font-semibold text-accent-foreground',
        onTrail && 'font-medium',
      )}
    >
      <NavIcon name={node.icon} />
      <span className="min-w-0 break-words">{node.label}</span>
    </a>
  );

  if (children.length === 0) {
    return <li>{link}</li>;
  }

  return (
    <li>
      <Collapsible open={open} onOpenChange={setOpen}>
        <div className="flex items-center gap-1">
          {link}
          <CollapsibleTrigger asChild>
            <IconButton
              label={`${open ? 'Hide' : 'Show'} ${node.label} pages`}
              tooltipSide="left"
              size="icon-lg"
              className={focusRingClass}
              icon={
                <ChevronRightIcon
                  className={cn('size-4 motion-safe:transition-transform', open && 'rotate-90')}
                />
              }
            />
          </CollapsibleTrigger>
        </div>
        <CollapsibleContent className="mt-0.5">
          <Tree
            nodes={children}
            depth={depth + 1}
            path={path}
            currentPath={currentPath}
            onNavigate={onNavigate}
          />
        </CollapsibleContent>
      </Collapsible>
    </li>
  );
}

export function MobileNav({ nav, currentPath, className }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const searchAfterClose = useRef(false);
  const path = normalizePath(currentPath ?? '/');
  const total = countNodes(nav);

  const closeSheet = useCallback(() => setOpen(false), []);

  const startSearch = () => {
    searchAfterClose.current = true;
    setOpen(false);
  };

  return (
    <div className={cn('lg:hidden', className)}>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <IconButton
            label="Open menu"
            tooltipSide="bottom"
            variant="outline"
            size="icon-lg"
            className={focusRingClass}
            icon={<MenuIcon className="size-5" />}
          />
        </SheetTrigger>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-full gap-0 overflow-y-auto data-[side=left]:w-full data-[side=left]:sm:max-w-none"
          onCloseAutoFocus={(event) => {
            if (!searchAfterClose.current) return;
            // Hand focus to the command palette instead of the menu button.
            searchAfterClose.current = false;
            event.preventDefault();
            openCommandPalette();
          }}
        >
          <SheetHeader className="flex-row items-start justify-between gap-4 border-b border-border">
            <div className="min-w-0">
              <SheetTitle className="text-lg font-semibold">Menu</SheetTitle>
              <SheetDescription>
                All {total} pages of the showcase. Use the arrow buttons to show sub pages.
              </SheetDescription>
            </div>
            <SheetClose asChild>
              <IconButton
                label="Close menu"
                tooltipSide="left"
                size="icon-lg"
                className={focusRingClass}
                icon={<XIcon className="size-5" />}
              />
            </SheetClose>
          </SheetHeader>

          <div className="flex flex-col gap-4 border-b border-border p-4">
            <Button
              variant="outline"
              size="lg"
              className={cn('justify-start', focusRingClass)}
              onClick={startSearch}
            >
              <SearchIcon aria-hidden="true" />
              Search pages and topics
            </Button>
            <TextSizeControl variant="inline" />
          </div>

          <nav aria-label="Mobile" className="p-4">
            <ul className="mb-0.5">
              <li>
                <a
                  href="/"
                  aria-current={path === '/' ? 'page' : undefined}
                  onClick={closeSheet}
                  className={cn(
                    'flex min-h-10 items-center gap-2 rounded-md px-2 py-1.5 text-base font-semibold text-foreground hover:bg-accent hover:text-accent-foreground',
                    isActivePath(path, '/') && 'bg-accent',
                  )}
                >
                  <HouseIcon aria-hidden="true" className="size-4 shrink-0" />
                  Home
                </a>
              </li>
            </ul>
            <Tree nodes={nav} depth={0} path={path} currentPath={currentPath} onNavigate={closeSheet} />
          </nav>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default MobileNav;
