// ECharts wrapper with the Clear Paper theme.
// - echarts loads lazily on the client, so pages stay light until a chart
//   mounts. The "clear-paper" theme is registered once.
// - A ResizeObserver keeps the chart sized to its container, which also
//   covers text-size changes and zoom.
// - prefers-reduced-motion turns all chart animation off, live.
// - The chart is a labelled image (role="img", aria-label from the title).
//   The same data can be shown as a real table in a Collapsible.
// - Loading shows a skeleton; a load failure shows an error with a retry.
import { ChevronDown, LoaderCircle, RotateCw, Table2, TriangleExclamationPoint } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { EChartsOption, EChartsType } from 'echarts';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CLEAR_PAPER_THEME_NAME, clearPaperEChartsTheme } from '@/lib/echarts-theme';
import { cn } from '@/lib/utils';

export interface EChartTable {
  columns: string[];
  rows: (string | number)[][];
}

export interface EChartProps {
  /** ECharts option. Colours come from the "clear-paper" theme. */
  option: EChartsOption;
  /** Visible caption and the accessible name of the chart. */
  title: string;
  /** Optional one-line summary shown under the title and read with the chart. */
  description?: string;
  /** Chart height. A number is pixels; a string is any CSS length. */
  height?: number | string;
  /** Data behind the chart, shown as a table in a Collapsible. */
  table?: EChartTable;
  /** Renderer. SVG is sharper when zoomed and printed; canvas is faster for large data. */
  renderer?: 'canvas' | 'svg';
  /** Open the data table by default. */
  tableOpen?: boolean;
  className?: string;
}

type EChartsModule = typeof import('echarts');
type Status = 'loading' | 'ready' | 'error';

const buttonFocus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

let echartsPromise: Promise<EChartsModule> | null = null;

function loadECharts(): Promise<EChartsModule> {
  if (!echartsPromise) {
    echartsPromise = import('echarts')
      .then((echarts) => {
        echarts.registerTheme(CLEAR_PAPER_THEME_NAME, clearPaperEChartsTheme);
        return echarts;
      })
      .catch((error: unknown) => {
        // Allow a retry to try the network again.
        echartsPromise = null;
        throw error;
      });
  }
  return echartsPromise;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

function withMotion(option: EChartsOption, reduced: boolean): EChartsOption {
  if (!reduced) return option;
  return { ...option, animation: false, stateAnimation: { duration: 0 } };
}

function cssLength(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

export function EChart({
  option,
  title,
  description,
  height = 320,
  table,
  renderer = 'canvas',
  tableOpen = false,
  className,
}: EChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<EChartsType | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [errorText, setErrorText] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(tableOpen);
  const reduced = usePrefersReducedMotion();
  const id = useId();
  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;

  // Load echarts, create the instance and keep it sized to its container.
  useEffect(() => {
    let disposed = false;
    let observer: ResizeObserver | undefined;
    setStatus('loading');
    if (attempt > 0) {
      echartsPromise = null;
    }

    loadECharts()
      .then((echarts) => {
        const element = containerRef.current;
        if (disposed || !element) return;
        const chart = echarts.init(element, CLEAR_PAPER_THEME_NAME, { renderer });
        chartRef.current = chart;
        observer = new ResizeObserver(() => {
          if (!chart.isDisposed()) chart.resize();
        });
        observer.observe(element);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (disposed) return;
        setErrorText(error instanceof Error ? error.message : String(error));
        setStatus('error');
        setOpen(true);
      });

    return () => {
      disposed = true;
      observer?.disconnect();
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, [renderer, attempt]);

  // Apply the option, and re-apply it when motion preference changes.
  useEffect(() => {
    const chart = chartRef.current;
    if (status !== 'ready' || !chart) return;
    chart.setOption(withMotion(option, reduced), { notMerge: true, lazyUpdate: true });
  }, [option, reduced, status]);

  return (
    <figure
      className={cn(
        'flex min-w-0 flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground',
        className,
      )}
      aria-labelledby={titleId}
    >
      <figcaption className="flex flex-col gap-1">
        <span id={titleId} className="text-base font-semibold text-card-foreground">
          {title}
        </span>
        {description ? (
          <span id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </span>
        ) : null}
      </figcaption>

      <div className="relative" style={{ minHeight: cssLength(height) }}>
        <div
          role="img"
          aria-label={title}
          aria-describedby={description ? descriptionId : undefined}
          aria-busy={status === 'loading'}
          className={cn('w-full', status === 'error' && 'invisible')}
          style={{ height: cssLength(height) }}
        >
          <div ref={containerRef} aria-hidden="true" className="size-full" />
        </div>

        {status === 'loading' ? (
          <div className="absolute inset-0 flex flex-col gap-2" aria-live="polite">
            <Skeleton className="flex-1" />
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
              Loading chart
            </span>
          </div>
        ) : null}

        {status === 'error' ? (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-start justify-center gap-3 rounded-lg border border-input bg-muted p-4"
          >
            <p className="inline-flex items-center gap-2 font-semibold text-destructive">
              <TriangleExclamationPoint aria-hidden="true" className="size-5" />
              Error: the chart could not load.
            </p>
            <p className="text-sm text-foreground">
              {table
                ? 'The data is still available in the table below.'
                : 'Check your connection and try again.'}
              {errorText ? <span className="block text-muted-foreground">Details: {errorText}</span> : null}
            </p>
            <Button
              type="button"
              variant="outline"
              className={buttonFocus}
              onClick={() => setAttempt((value) => value + 1)}
            >
              <RotateCw aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : null}
      </div>

      {table ? (
        <Collapsible open={open} onOpenChange={setOpen}>
          <CollapsibleTrigger asChild>
            <Button type="button" variant="outline" size="sm" className={cn('group self-start', buttonFocus)}>
              <Table2 aria-hidden="true" />
              {open ? 'Hide data table' : 'Show data table'}
              <ChevronDown
                aria-hidden="true"
                className="transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-3">
            {table.rows.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data for this chart yet.</p>
            ) : (
              <Table>
                <TableCaption className="text-muted-foreground">Data for: {title}</TableCaption>
                <TableHeader>
                  <TableRow>
                    {table.columns.map((column) => (
                      <TableHead key={column} scope="col" className="text-foreground">
                        {column}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {table.rows.map((row, rowIndex) => (
                    // Rows have no stable id; index keys are fine for static data.
                    // biome-ignore lint/suspicious/noArrayIndexKey: static data rows
                    <TableRow key={rowIndex}>
                      {row.map((cell, cellIndex) => (
                        <TableCell
                          // biome-ignore lint/suspicious/noArrayIndexKey: cells follow column order
                          key={cellIndex}
                          className={cn(typeof cell === 'number' && 'text-right tabular-nums')}
                        >
                          {typeof cell === 'number' ? cell.toLocaleString() : cell}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </figure>
  );
}

export default EChart;
