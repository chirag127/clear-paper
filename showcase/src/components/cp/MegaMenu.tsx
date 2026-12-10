// Mega menu for one top-level header item.
//
// Behaviour (Clear Paper contract):
// - The label is a link to the category page.
// - The chevron button next to it toggles the panel and pins it open.
// - With a mouse, the panel opens after a 150 ms hover delay and stays open
//   while the pointer is inside the item or the panel.
// - Enter or Space on the chevron toggles the panel. ArrowDown on the label or
//   the chevron opens it and moves focus to the first link. ArrowUp, ArrowDown,
//   Home and End move between links inside the panel.
// - Escape closes the panel and returns focus to the chevron. A click outside
//   or moving focus out of the item also closes it.
//
// The panel is positioned against the nearest positioned ancestor, which is
// the site header, so it spans the full header width.
import {
  AccessibilityIcon,
  AppWindowIcon,
  ArrowRightIcon,
  BookOpenIcon,
  ChevronDownIcon,
  FileCogIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  LayoutTemplateIcon,
  type LucideIcon,
  MegaphoneIcon,
  NewspaperIcon,
  PaletteIcon,
  ShapesIcon,
  TypeIcon,
} from 'lucide-react';
import {
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { IconButton } from '@/components/cp/IconButton';
import type { NavNode } from '@/data/nav';
import { cn } from '@/lib/utils';

/** Delay before a hovered menu opens, in milliseconds. */
export const MEGA_MENU_OPEN_DELAY = 150;
/** Delay before a menu closes after the pointer leaves, in milliseconds. */
export const MEGA_MENU_CLOSE_DELAY = 150;

/**
 * Focus ring for shadcn buttons. They ship `outline-none`, which beats the
 * global :focus-visible rule, so the ring is set again here. `outline-solid`
 * is needed because `outline-none` also sets the outline style variable.
 */
export const focusRingClass =
  'focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

const ICONS: Record<string, LucideIcon> = {
  Accessibility: AccessibilityIcon,
  AppWindow: AppWindowIcon,
  BookOpen: BookOpenIcon,
  FileCog: FileCogIcon,
  FileText: FileTextIcon,
  LayoutDashboard: LayoutDashboardIcon,
  LayoutTemplate: LayoutTemplateIcon,
  Megaphone: MegaphoneIcon,
  Newspaper: NewspaperIcon,
  Palette: PaletteIcon,
  Shapes: ShapesIcon,
  Type: TypeIcon,
};

/** Renders the lucide icon named in a NavNode, or nothing. Decorative only. */
export function NavIcon({ name, className }: { name?: string; className?: string }) {
  const Icon = name ? ICONS[name] : undefined;
  if (!Icon) return null;
  return <Icon aria-hidden="true" className={cn('size-4 shrink-0', className)} />;
}

/** Strips the hash and the trailing slash so hrefs compare with Astro paths. */
export const normalizePath = (href: string): string => href.split('#')[0].replace(/\/$/, '') || '/';

/** True when the current path is the href or a page below it. */
export const isActivePath = (currentPath: string | undefined, href: string): boolean => {
  if (!currentPath) return false;
  const path = normalizePath(currentPath);
  const target = normalizePath(href);
  if (target === '/') return path === '/';
  return path === target || path.startsWith(`${target}/`);
};

const COLUMN_CLASS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-2 xl:grid-cols-4',
  5: 'grid-cols-3 xl:grid-cols-5',
};

const panelLinkClass =
  'inline-flex rounded-sm px-1 py-0.5 text-foreground hover:bg-accent hover:text-accent-foreground aria-[current=page]:font-semibold aria-[current=page]:underline';

export interface MegaMenuProps {
  item: NavNode;
  /** Current page path, used for aria-current and the active style. */
  currentPath?: string;
  /** Controlled open state. Leave undefined to let the menu manage itself. */
  open?: boolean;
  /** Called when the menu wants to open or close. */
  onOpenChange?: (open: boolean) => void;
}

export function MegaMenu({ item, currentPath, open: openProp, onOpenChange }: MegaMenuProps) {
  const [innerOpen, setInnerOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = openProp ?? innerOpen;

  const rootRef = useRef<HTMLLIElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const chevronRef = useRef<HTMLButtonElement>(null);
  const openTimer = useRef<number | undefined>(undefined);
  const closeTimer = useRef<number | undefined>(undefined);
  const focusFirstOnOpen = useRef(false);
  const panelId = useId();

  const setOpen = useCallback(
    (next: boolean) => {
      if (openProp === undefined) setInnerOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  const clearTimers = useCallback(() => {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }, []);

  const close = useCallback(
    (returnFocus = false) => {
      clearTimers();
      setPinned(false);
      setOpen(false);
      if (returnFocus) chevronRef.current?.focus();
    },
    [clearTimers, setOpen],
  );

  // A closed menu is never pinned, also when the header closes it because
  // another menu opened.
  useEffect(() => {
    if (!open) setPinned(false);
  }, [open]);

  // Move focus into the panel after a keyboard open.
  useEffect(() => {
    if (!open || !focusFirstOnOpen.current) return;
    focusFirstOnOpen.current = false;
    panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
  }, [open]);

  // Escape and clicks outside close the open menu.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const inside = rootRef.current?.contains(document.activeElement) ?? false;
      close(inside);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      close(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, close]);

  useEffect(() => clearTimers, [clearTimers]);

  const onPointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(closeTimer.current);
    if (open) return;
    window.clearTimeout(openTimer.current);
    openTimer.current = window.setTimeout(() => setOpen(true), MEGA_MENU_OPEN_DELAY);
  };

  const onPointerLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    window.clearTimeout(openTimer.current);
    if (pinned) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      // Keep the menu open while a keyboard user is working inside it.
      if (
        rootRef.current?.contains(document.activeElement) &&
        document.activeElement !== chevronRef.current
      ) {
        return;
      }
      setOpen(false);
    }, MEGA_MENU_CLOSE_DELAY);
  };

  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (next instanceof Node && rootRef.current?.contains(next)) return;
    // Focus left the item (Tab past the panel, or a click elsewhere).
    if (open && next !== null) close(false);
  };

  const onChevronClick = () => {
    clearTimers();
    if (open && pinned) {
      close(false);
      return;
    }
    setPinned(true);
    setOpen(true);
  };

  const openWithFocus = () => {
    clearTimers();
    setPinned(true);
    if (open) {
      panelRef.current?.querySelector<HTMLElement>('a[href]')?.focus();
      return;
    }
    focusFirstOnOpen.current = true;
    setOpen(true);
  };

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openWithFocus();
    }
  };

  // Arrow keys, Home and End inside the open panel. The handler sits on the
  // list item, so it ignores keys that come from the label or the chevron.
  const onPanelKeyDown = (event: KeyboardEvent<HTMLLIElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || !panelRef.current) return;
    if (!(event.target instanceof Node) || !panelRef.current.contains(event.target)) return;
    const links = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href]'));
    if (links.length === 0) return;
    event.preventDefault();
    const index = links.indexOf(document.activeElement as HTMLElement);
    let next = 0;
    if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % links.length;
    if (event.key === 'ArrowUp') {
      if (index <= 0) {
        chevronRef.current?.focus();
        return;
      }
      next = index - 1;
    }
    if (event.key === 'End') next = links.length - 1;
    links[next]?.focus();
  };

  const children = item.children ?? [];
  const active = isActivePath(currentPath, item.href);
  const columns = COLUMN_CLASS[Math.min(Math.max(children.length, 1), 5)];

  return (
    <li
      ref={rootRef}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onBlur={onBlur}
      onKeyDown={onPanelKeyDown}
    >
      <div
        data-open={open ? '' : undefined}
        data-active={active ? '' : undefined}
        className="inline-flex items-center rounded-md data-active:bg-accent data-open:bg-accent"
      >
        <a
          href={item.href}
          aria-current={normalizePath(currentPath ?? '') === normalizePath(item.href) ? 'page' : undefined}
          onKeyDown={onTriggerKeyDown}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-md py-1 ps-2.5 pe-1 text-sm font-medium text-foreground hover:text-foreground data-active:font-semibold"
          data-active={active ? '' : undefined}
        >
          <NavIcon name={item.icon} />
          {item.label}
        </a>
        <IconButton
          ref={chevronRef}
          label={`${item.label} menu`}
          tooltipSide="top"
          size="icon-sm"
          icon={
            <ChevronDownIcon
              className={cn('size-4 motion-safe:transition-transform', open && 'rotate-180')}
            />
          }
          aria-expanded={open}
          aria-controls={panelId}
          data-pinned={pinned ? '' : undefined}
          onClick={onChevronClick}
          onKeyDown={onTriggerKeyDown}
          className={cn('hover:bg-transparent hover:text-foreground', focusRingClass)}
        />
      </div>

      <div
        ref={panelRef}
        id={panelId}
        hidden={!open}
        className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-5rem)] overflow-y-auto border-y border-border bg-popover text-popover-foreground shadow-lg motion-safe:animate-in motion-safe:fade-in-0"
      >
        <div className="mx-auto max-w-7xl px-4 py-6">
          <p className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <NavIcon name={item.icon} />
            <span>
              {item.label}: {children.length} sections. Use the arrow keys to move, Escape to close.
            </span>
          </p>
          <ul className={cn('grid gap-x-6 gap-y-6', columns)}>
            {children.map((column) => (
              <li key={column.href} className="min-w-0">
                <a
                  href={column.href}
                  aria-current={
                    normalizePath(currentPath ?? '') === normalizePath(column.href) ? 'page' : undefined
                  }
                  className={cn(panelLinkClass, 'items-center gap-2 text-base font-semibold')}
                >
                  <NavIcon name={column.icon} />
                  {column.label}
                </a>
                {column.children?.length ? (
                  <ul className="mt-2 space-y-2 border-s border-border ps-3">
                    {column.children.map((child) => (
                      <li key={child.href}>
                        <a
                          href={child.href}
                          aria-current={
                            normalizePath(currentPath ?? '') === normalizePath(child.href)
                              ? 'page'
                              : undefined
                          }
                          className={cn(panelLinkClass, 'text-sm font-medium')}
                        >
                          {child.label}
                        </a>
                        {child.children?.length ? (
                          <ul className="mt-1 space-y-0.5 ps-3">
                            {child.children.map((leaf) => (
                              <li key={leaf.href}>
                                <a
                                  href={leaf.href}
                                  aria-current={
                                    normalizePath(currentPath ?? '') === normalizePath(leaf.href)
                                      ? 'page'
                                      : undefined
                                  }
                                  className={cn(panelLinkClass, 'text-sm text-muted-foreground')}
                                >
                                  {leaf.label}
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-border pt-4">
            <a
              href={normalizePath(item.href)}
              className="inline-flex items-center gap-1.5 text-sm font-medium"
            >
              All of {item.label}
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </a>
          </p>
        </div>
      </div>
    </li>
  );
}

export default MegaMenu;
