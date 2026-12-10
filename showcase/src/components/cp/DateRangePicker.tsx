import * as React from 'react';
import {
  differenceInCalendarDays,
  endOfMonth,
  endOfYear,
  format,
  isSameDay,
  startOfDay,
  startOfMonth,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { CalendarDaysIcon, ChevronDownIcon, XIcon } from 'lucide-react';
import { cn } from 'cn';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { IconButton } from './IconButton';

export interface DateRangePreset {
  /** Visible name, for example "Last 7 days". */
  label: string;
  /** Builds the range from today's date. */
  range: (today: Date) => DateRange;
}

export interface DateRangePickerProps {
  /** Visible label above the trigger. Always shown. */
  label: string;
  /** Controlled value. */
  value?: DateRange;
  /** Starting value when uncontrolled. */
  defaultValue?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  /** Help text under the label. */
  description?: string;
  /** Text on the trigger when nothing is chosen. */
  placeholder?: string;
  /** Shortcut ranges. Pass [] to hide the list. */
  presets?: DateRangePreset[];
  /** Earliest day that can be picked. */
  minDate?: Date;
  /** Latest day that can be picked. */
  maxDate?: Date;
  /** Months shown side by side on wide screens. */
  numberOfMonths?: number;
  disabled?: boolean;
  /** Error text. Marks the trigger invalid. */
  error?: string;
  id?: string;
  className?: string;
}

export const defaultDateRangePresets: DateRangePreset[] = [
  { label: 'Today', range: (today) => ({ from: today, to: today }) },
  { label: 'Yesterday', range: (today) => ({ from: subDays(today, 1), to: subDays(today, 1) }) },
  { label: 'Last 7 days', range: (today) => ({ from: subDays(today, 6), to: today }) },
  { label: 'Last 30 days', range: (today) => ({ from: subDays(today, 29), to: today }) },
  { label: 'This month', range: (today) => ({ from: startOfMonth(today), to: today }) },
  {
    label: 'Last month',
    range: (today) => {
      const last = subMonths(today, 1);
      return { from: startOfMonth(last), to: endOfMonth(last) };
    },
  },
  { label: 'This year', range: (today) => ({ from: startOfYear(today), to: today }) },
  {
    label: 'Last year',
    range: (today) => {
      const last = new Date(today.getFullYear() - 1, 0, 1);
      return { from: startOfYear(last), to: endOfYear(last) };
    },
  },
];

const DATE_FORMAT = 'd MMM yyyy';

/** Plain-language text for a range, used on the trigger and for screen readers. */
export function formatDateRange(range: DateRange | undefined): string | null {
  if (!range?.from) return null;
  if (!range.to || isSameDay(range.from, range.to)) return format(range.from, DATE_FORMAT);
  return `${format(range.from, DATE_FORMAT)} to ${format(range.to, DATE_FORMAT)}`;
}

function sameRange(a: DateRange | undefined, b: DateRange | undefined): boolean {
  if (!a?.from || !b?.from || !a.to || !b.to) return false;
  return isSameDay(a.from, b.from) && isSameDay(a.to, b.to);
}

function clamp(range: DateRange, minDate?: Date, maxDate?: Date): DateRange {
  let { from, to } = range;
  if (minDate && from && from < minDate) from = minDate;
  if (maxDate && to && to > maxDate) to = maxDate;
  return { from, to };
}

export function DateRangePicker({
  label,
  value,
  defaultValue,
  onChange,
  description,
  placeholder = 'Pick a start and end date',
  presets = defaultDateRangePresets,
  minDate,
  maxDate,
  numberOfMonths = 2,
  disabled = false,
  error,
  id,
  className,
}: DateRangePickerProps) {
  const autoId = React.useId();
  const baseId = id ?? `drp-${autoId}`;
  const labelId = `${baseId}-label`;
  const descId = `${baseId}-desc`;
  const errorId = `${baseId}-error`;
  const statusId = `${baseId}-status`;

  const isControlled = value !== undefined;
  const [inner, setInner] = React.useState<DateRange | undefined>(defaultValue);
  const range = isControlled ? value : inner;

  const [open, setOpen] = React.useState(false);
  const [month, setMonth] = React.useState<Date>(() => range?.from ?? new Date());

  const commit = React.useCallback(
    (next: DateRange | undefined) => {
      if (!isControlled) setInner(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  const today = startOfDay(new Date());
  const text = formatDateRange(range);
  const dayCount = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) + 1 : null;

  const disabledDays = [...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])];

  const describedBy = [description ? descId : null, error ? errorId : null, statusId]
    .filter(Boolean)
    .join(' ');

  function applyPreset(preset: DateRangePreset) {
    const next = clamp(preset.range(today), minDate, maxDate);
    commit(next);
    if (next.from) setMonth(next.from);
    setOpen(false);
  }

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

      <div className="flex flex-wrap items-center gap-1.5">
        <Popover
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next && range?.from) setMonth(range.from);
          }}
        >
          <PopoverTrigger asChild>
            <Button
              id={baseId}
              type="button"
              variant="outline"
              disabled={disabled}
              aria-labelledby={`${labelId} ${baseId}`}
              aria-describedby={describedBy}
              aria-invalid={error ? true : undefined}
              className={cn(
                'h-auto min-h-8 min-w-0 max-w-full justify-start border-input py-1.5 text-left font-normal whitespace-normal',
                !text && 'text-muted-foreground',
              )}
            >
              <CalendarDaysIcon aria-hidden="true" />
              <span className="min-w-0 flex-1">{text ?? placeholder}</span>
              <ChevronDownIcon aria-hidden="true" className="text-muted-foreground" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="w-auto max-w-[calc(100vw-2rem)] p-0"
            aria-label={`${label}: choose dates`}
          >
            <div className="flex flex-col sm:flex-row">
              {presets.length > 0 ? (
                <fieldset className="m-0 flex min-w-0 flex-row flex-wrap gap-1 border-0 border-b border-border p-2 sm:w-40 sm:flex-col sm:flex-nowrap sm:border-r sm:border-b-0">
                  <legend className="sr-only">Quick ranges</legend>
                  {presets.map((preset) => {
                    const presetRange = clamp(preset.range(today), minDate, maxDate);
                    const active = sameRange(range, presetRange);
                    return (
                      <Button
                        key={preset.label}
                        type="button"
                        size="sm"
                        variant={active ? 'secondary' : 'ghost'}
                        aria-pressed={active}
                        className="justify-start"
                        onClick={() => applyPreset(preset)}
                      >
                        {preset.label}
                      </Button>
                    );
                  })}
                </fieldset>
              ) : null}

              <div className="flex flex-col">
                <Calendar
                  mode="range"
                  selected={range}
                  onSelect={(next) => commit(next)}
                  month={month}
                  onMonthChange={setMonth}
                  numberOfMonths={numberOfMonths}
                  disabled={disabledDays.length ? disabledDays : undefined}
                  startMonth={minDate}
                  endMonth={maxDate}
                  excludeDisabled
                  autoFocus
                />
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-2">
                  <p className="text-sm text-muted-foreground" aria-live="polite">
                    {dayCount
                      ? `${dayCount} ${dayCount === 1 ? 'day' : 'days'} chosen`
                      : range?.from
                        ? 'Now pick the end date'
                        : 'Pick the start date'}
                  </p>
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={!range?.from}
                      onClick={() => commit(undefined)}
                    >
                      Clear
                    </Button>
                    <Button type="button" size="sm" disabled={!range?.from} onClick={() => setOpen(false)}>
                      Done
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </PopoverContent>
        </Popover>

        {text && !disabled ? (
          <IconButton
            type="button"
            size="icon-sm"
            label={`Clear ${label.toLowerCase()}`}
            icon={<XIcon aria-hidden="true" />}
            onClick={() => commit(undefined)}
          />
        ) : null}
      </div>

      <p id={statusId} className="sr-only">
        {text ? `Chosen: ${text}${dayCount ? `, ${dayCount} days` : ''}` : 'No dates chosen'}
      </p>
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export default DateRangePicker;
