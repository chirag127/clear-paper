import * as React from 'react';
import { AlertCircleIcon, CheckIcon, ChevronsUpDownIcon, Loader2Icon, XIcon } from 'lucide-react';
import { cn } from 'cn';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { IconButton } from './IconButton';

export interface MultiSelectOption {
  value: string;
  label: string;
  /** Optional group heading in the list. */
  group?: string;
  /** Extra words that should match a search. */
  keywords?: string[];
  disabled?: boolean;
}

export interface MultiSelectProps {
  /** Visible label above the field. Always shown. */
  label: string;
  /** Static options. With loadOptions these are shown before the first search. */
  options?: MultiSelectOption[];
  /** Controlled value. */
  value?: string[];
  /** Starting value when uncontrolled. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Async search. Called with the query after a short pause; abort with the signal. */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<MultiSelectOption[]>;
  /** Pause before an async search starts, in ms. */
  debounceMs?: number;
  /** Most items that can be chosen. */
  max?: number;
  description?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  error?: string;
  id?: string;
  className?: string;
}

type LoadState = 'idle' | 'loading' | 'error' | 'done';

function groupOptions(options: MultiSelectOption[]): [string, MultiSelectOption[]][] {
  const groups = new Map<string, MultiSelectOption[]>();
  for (const option of options) {
    const key = option.group ?? '';
    const list = groups.get(key);
    if (list) list.push(option);
    else groups.set(key, [option]);
  }
  return [...groups.entries()];
}

export function MultiSelect({
  label,
  options = [],
  value,
  defaultValue = [],
  onChange,
  loadOptions,
  debounceMs = 250,
  max,
  description,
  placeholder = 'Choose one or more',
  searchPlaceholder = 'Search',
  emptyText = 'No matches. Try a shorter word.',
  disabled = false,
  error,
  id,
  className,
}: MultiSelectProps) {
  const autoId = React.useId();
  const baseId = id ?? `ms-${autoId}`;
  const labelId = `${baseId}-label`;
  const descId = `${baseId}-desc`;
  const errorId = `${baseId}-error`;
  const chipsId = `${baseId}-chips`;

  const isControlled = value !== undefined;
  const [inner, setInner] = React.useState<string[]>(defaultValue);
  const selected = isControlled ? value : inner;

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [remote, setRemote] = React.useState<MultiSelectOption[] | null>(null);
  const [loadState, setLoadState] = React.useState<LoadState>('idle');
  const [retry, setRetry] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState('');

  // Remember labels of every option seen, so chips keep their text after an async search changes.
  const labels = React.useRef(new Map<string, string>());
  for (const option of options) labels.current.set(option.value, option.label);
  if (remote) for (const option of remote) labels.current.set(option.value, option.label);
  const labelFor = (v: string) => labels.current.get(v) ?? v;

  // biome-ignore lint/correctness/useExhaustiveDependencies: retry is a counter that re-runs the search after an error.
  React.useEffect(() => {
    if (!loadOptions || !open) return;
    const controller = new AbortController();
    setLoadState('loading');
    const timer = window.setTimeout(() => {
      loadOptions(query.trim(), controller.signal)
        .then((result) => {
          if (controller.signal.aborted) return;
          setRemote(result);
          setLoadState('done');
        })
        .catch((err: unknown) => {
          if (controller.signal.aborted) return;
          console.error('MultiSelect: loadOptions failed', err);
          setLoadState('error');
        });
    }, debounceMs);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadOptions, open, query, debounceMs, retry]);

  const listOptions = loadOptions ? (remote ?? options) : options;
  const atMax = max !== undefined && selected.length >= max;

  const commit = (next: string[]) => {
    if (!isControlled) setInner(next);
    onChange?.(next);
  };

  const toggle = (v: string) => {
    if (selected.includes(v)) {
      commit(selected.filter((item) => item !== v));
      setAnnouncement(`${labelFor(v)} removed. ${selected.length - 1} chosen.`);
    } else {
      if (atMax) {
        setAnnouncement(`You can choose up to ${max}. Remove one first.`);
        return;
      }
      commit([...selected, v]);
      setAnnouncement(`${labelFor(v)} added. ${selected.length + 1} chosen.`);
    }
  };

  const remove = (v: string) => {
    commit(selected.filter((item) => item !== v));
    setAnnouncement(`${labelFor(v)} removed. ${selected.length - 1} chosen.`);
  };

  const clearAll = () => {
    commit([]);
    setAnnouncement('All choices removed.');
  };

  const summary =
    selected.length === 0
      ? placeholder
      : selected.length <= 2
        ? selected.map(labelFor).join(', ')
        : `${selected.length} chosen`;

  const describedBy = [description ? descId : null, error ? errorId : null, chipsId]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span id={labelId} className="text-sm leading-none font-medium">
        {label}
      </span>
      {description ? (
        <p id={descId} className="text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}

      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery('');
        }}
      >
        <PopoverTrigger asChild>
          <Button
            id={baseId}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-labelledby={`${labelId} ${baseId}`}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            disabled={disabled}
            className={cn(
              'h-auto min-h-8 w-full justify-between border-input py-1.5 text-left font-normal whitespace-normal',
              selected.length === 0 && 'text-muted-foreground',
            )}
          >
            <span className="min-w-0 flex-1">{summary}</span>
            <ChevronsUpDownIcon aria-hidden="true" className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-(--radix-popover-trigger-width) min-w-64 max-w-[calc(100vw-2rem)] p-0"
        >
          <Command shouldFilter={!loadOptions} loop>
            <CommandInput
              value={query}
              onValueChange={setQuery}
              placeholder={searchPlaceholder}
              aria-label={`Search ${label.toLowerCase()}`}
              onKeyDown={(event) => {
                if (event.key === 'Backspace' && query === '' && selected.length > 0) {
                  remove(selected[selected.length - 1]);
                }
              }}
            />
            <CommandList aria-label={label}>
              {loadState === 'loading' ? (
                <div
                  className="flex items-center gap-2 px-3 py-4 text-sm text-muted-foreground"
                  role="status"
                >
                  <Loader2Icon aria-hidden="true" className="size-4 motion-safe:animate-spin" />
                  Searching{query ? ` for "${query.trim()}"` : ''}
                </div>
              ) : loadState === 'error' ? (
                <div className="flex flex-col items-start gap-2 px-3 py-4 text-sm" role="alert">
                  <p className="flex items-center gap-2 text-destructive">
                    <AlertCircleIcon aria-hidden="true" className="size-4" />
                    Search failed. Check your connection.
                  </p>
                  <Button type="button" size="sm" variant="outline" onClick={() => setRetry((n) => n + 1)}>
                    Try again
                  </Button>
                </div>
              ) : (
                <>
                  <CommandEmpty>{emptyText}</CommandEmpty>
                  {groupOptions(listOptions).map(([group, items]) => (
                    <CommandGroup key={group || 'all'} heading={group || undefined}>
                      {items.map((option) => {
                        const checked = selected.includes(option.value);
                        return (
                          <CommandItem
                            key={option.value}
                            value={option.value}
                            keywords={[option.label, ...(option.keywords ?? [])]}
                            disabled={option.disabled || (atMax && !checked)}
                            onSelect={() => toggle(option.value)}
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                'flex size-4 shrink-0 items-center justify-center rounded-sm border border-input',
                                checked && 'border-primary bg-primary text-primary-foreground',
                              )}
                            >
                              {checked ? <CheckIcon className="size-3" /> : null}
                            </span>
                            <span className="min-w-0 flex-1">{option.label}</span>
                            <span className="sr-only">{checked ? ', chosen' : ''}</span>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  ))}
                </>
              )}
            </CommandList>
            {selected.length > 0 || max !== undefined ? (
              <>
                <CommandSeparator />
                <div className="flex items-center justify-between gap-2 p-2 text-sm text-muted-foreground">
                  <span>
                    {selected.length} chosen{max !== undefined ? ` of ${max} allowed` : ''}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    disabled={selected.length === 0}
                    onClick={clearAll}
                  >
                    Clear all
                  </Button>
                </div>
              </>
            ) : null}
          </Command>
        </PopoverContent>
      </Popover>

      <div id={chipsId}>
        {selected.length > 0 ? (
          <ul aria-label={`${label}: chosen`} className="flex flex-wrap gap-1.5">
            {selected.map((v) => (
              <li key={v}>
                <Badge
                  variant="secondary"
                  className="h-auto gap-0.5 border-input py-0 pr-0 text-sm font-normal whitespace-normal"
                >
                  <span>{labelFor(v)}</span>
                  <IconButton
                    type="button"
                    size="icon-xs"
                    label={`Remove ${labelFor(v)}`}
                    icon={<XIcon aria-hidden="true" />}
                    disabled={disabled}
                    onClick={() => remove(v)}
                    className="rounded-full"
                  />
                </Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nothing chosen yet</p>
        )}
      </div>

      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}

export default MultiSelect;
