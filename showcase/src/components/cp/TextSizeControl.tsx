// Text size control for the Clear Paper showcase.
//
// public/cp-init.js applies the saved size before first paint and exposes
// window.cpTextSize. This control reads and changes that size, stores it in
// localStorage key "cp-text-size" (through cp-init.js), keeps every instance
// on the page in sync and announces each change to screen readers.
import { ALargeSmall, CheckIcon } from 'lucide-react';
import { useCallback, useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { CpTextSize } from '@/types/cp-text-size';

const STORAGE_KEY = 'cp-text-size';
const CHANGE_EVENT = 'cp-text-size-change';

export const TEXT_SIZES: { value: CpTextSize; label: string }[] = [
  { value: '100', label: 'Default' },
  { value: '112.5', label: 'Large' },
  { value: '125', label: 'Larger' },
  { value: '137.5', label: 'Extra large' },
  { value: '150', label: 'Largest' },
];

const isTextSize = (value: unknown): value is CpTextSize => TEXT_SIZES.some((size) => size.value === value);

/** Reads the size that cp-init.js applied, or the html attribute as a fallback. */
const readSize = (): CpTextSize => {
  if (typeof window === 'undefined') return '100';
  const current = window.cpTextSize?.get() ?? document.documentElement.getAttribute('data-text-size');
  return isTextSize(current) ? current : '100';
};

/** Applies and stores a size. Works even if cp-init.js failed to load. */
const writeSize = (next: CpTextSize): CpTextSize => {
  if (window.cpTextSize) return window.cpTextSize.set(next);
  const root = document.documentElement;
  root.style.fontSize = `${next}%`;
  root.setAttribute('data-text-size', next);
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be blocked. The size still applies for this page.
  }
  return next;
};

const describe = (value: CpTextSize): string => {
  const label = TEXT_SIZES.find((size) => size.value === value)?.label ?? 'Default';
  return `${label}, ${value}%`;
};

export interface TextSizeControlProps {
  /**
   * "menu" (default) is a compact dropdown for the header.
   * "inline" is a toggle group for the mobile sheet and settings pages.
   */
  variant?: 'menu' | 'inline';
  className?: string;
}

export function TextSizeControl({ variant = 'menu', className }: TextSizeControlProps) {
  const [size, setSize] = useState<CpTextSize>('100');
  const [announcement, setAnnouncement] = useState('');
  const labelId = useId();

  // Read the real size after hydration, and follow changes made by other
  // instances on this page or in other tabs.
  useEffect(() => {
    setSize(readSize());
    const onLocalChange = () => setSize(readSize());
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = isTextSize(event.newValue) ? event.newValue : '100';
      setSize(writeSize(next));
    };
    window.addEventListener(CHANGE_EVENT, onLocalChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onLocalChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const change = useCallback((value: string) => {
    // A toggle group sends "" when the pressed item is pressed again.
    if (!isTextSize(value)) return;
    const applied = writeSize(value);
    setSize(applied);
    setAnnouncement(`Text size set to ${describe(applied)}.`);
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT, { detail: applied }));
  }, []);

  const status = (
    <span role="status" aria-live="polite" className="sr-only">
      {announcement}
    </span>
  );

  if (variant === 'inline') {
    return (
      <div className={className}>
        <p id={labelId} className="mb-2 flex items-center gap-2 text-sm font-medium">
          <ALargeSmall aria-hidden="true" className="size-4" />
          Text size
        </p>
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={size}
          onValueChange={change}
          aria-labelledby={labelId}
          className="flex-wrap"
        >
          {TEXT_SIZES.map((option) => (
            <ToggleGroupItem
              key={option.value}
              value={option.value}
              aria-label={describe(option.value)}
              className="data-[state=on]:bg-accent data-[state=on]:text-accent-foreground data-[state=on]:font-semibold"
            >
              {option.value}%
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {status}
      </div>
    );
  }

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" aria-label={`Text size: ${describe(size)}`}>
            <ALargeSmall aria-hidden="true" />
            <span aria-hidden="true">{size}%</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-auto min-w-48">
          <DropdownMenuLabel>Text size</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={size} onValueChange={change}>
            {TEXT_SIZES.map((option) => (
              <DropdownMenuRadioItem key={option.value} value={option.value}>
                <span className="flex-1">{option.label}</span>
                <span className="text-muted-foreground tabular-nums">{option.value}%</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <p className="flex items-start gap-1.5 px-1.5 py-1 text-xs text-muted-foreground">
            <CheckIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
            Saved on this device.
          </p>
        </DropdownMenuContent>
      </DropdownMenu>
      {status}
    </div>
  );
}

export default TextSizeControl;
