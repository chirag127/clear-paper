// Site header: brand, main navigation with mega menus, search and text size.
//
// - At 64rem and wider the header is sticky and shows the mega menu.
//   Only one mega menu is open at a time.
// - Below 64rem the header scrolls away with the page and a hamburger button
//   opens the MobileNav sheet with the same tree. Breakpoints use rem, so the
//   header also scrolls away at high browser zoom.
// - The search button opens the global command palette (Ctrl+K or Cmd+K).
import { SearchIcon } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { openCommandPalette } from '@/components/cp/CommandPalette';
import { IconButton } from '@/components/cp/IconButton';
import { focusRingClass, isActivePath, MegaMenu, NavIcon, normalizePath } from '@/components/cp/MegaMenu';
import { MobileNav } from '@/components/cp/MobileNav';
import { TextSizeControl } from '@/components/cp/TextSizeControl';
import { Button } from '@/components/ui/button';
import { Kbd, KbdGroup } from '@/components/ui/kbd';
import type { NavNode } from '@/data/nav';
import { cn } from '@/lib/utils';

export interface SiteHeaderProps {
  nav: NavNode[];
  currentPath?: string;
}

function BrandMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7 shrink-0">
      <rect
        x="4"
        y="2"
        width="24"
        height="28"
        rx="3"
        className="fill-card stroke-foreground"
        strokeWidth="2"
      />
      <path
        d="M9 10h14M9 16h14M9 22h9"
        className="stroke-primary"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function SiteHeader({ nav, currentPath }: SiteHeaderProps) {
  const [openHref, setOpenHref] = useState<string | null>(null);
  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent));
  }, []);

  const onMenuChange = useCallback((href: string, next: boolean) => {
    setOpenHref((value) => {
      if (next) return href;
      return value === href ? null : value;
    });
  }, []);

  const shortcut = isMac ? 'Cmd+K' : 'Ctrl+K';
  const path = normalizePath(currentPath ?? '/');

  return (
    <header className="relative z-40 border-b border-border bg-background lg:sticky lg:top-0">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
        <a
          href="/"
          aria-current={path === '/' ? 'page' : undefined}
          className="inline-flex min-h-10 items-center gap-2 rounded-md text-lg font-bold text-foreground hover:text-foreground"
        >
          <BrandMark />
          Clear Paper
        </a>

        <nav aria-label="Main" className="hidden min-w-0 flex-1 lg:block">
          <ul className="flex flex-wrap items-center gap-1">
            {nav.map((item) =>
              item.children?.length ? (
                <MegaMenu
                  key={item.href}
                  item={item}
                  currentPath={currentPath}
                  open={openHref === item.href}
                  onOpenChange={(next) => onMenuChange(item.href, next)}
                />
              ) : (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={path === normalizePath(item.href) ? 'page' : undefined}
                    data-active={isActivePath(currentPath, item.href) ? '' : undefined}
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground data-active:bg-accent data-active:font-semibold"
                  >
                    <NavIcon name={item.icon} className="hidden xl:block" />
                    {item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => openCommandPalette()}
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
            className={cn('hidden h-auto min-h-8 gap-2 text-muted-foreground lg:inline-flex', focusRingClass)}
          >
            <SearchIcon aria-hidden="true" />
            <span>Search</span>
            <KbdGroup className="hidden xl:inline-flex" aria-hidden="true">
              <Kbd>{isMac ? 'Cmd' : 'Ctrl'}</Kbd>
              <Kbd>K</Kbd>
            </KbdGroup>
          </Button>
          <IconButton
            label="Search pages and topics"
            shortcut={shortcut}
            tooltipSide="bottom"
            variant="outline"
            size="icon-lg"
            onClick={() => openCommandPalette()}
            className={cn('lg:hidden', focusRingClass)}
            icon={<SearchIcon className="size-5" />}
          />
          <TextSizeControl className="hidden lg:block" />
          <MobileNav nav={nav} currentPath={currentPath} />
        </div>
      </div>
    </header>
  );
}

export default SiteHeader;
