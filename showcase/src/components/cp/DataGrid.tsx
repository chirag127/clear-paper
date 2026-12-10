// Data grid built on TanStack Table v9 and TanStack Virtual.
// Features: multi-column sorting, a global search, per-column filters
// (text, number range, value lists with counts), column visibility, column
// pinning (start and end), grouping with aggregation, row selection with
// Shift ranges, row virtualization, CSV export, and loading, error, empty and
// no-match states. Markup comes from the shadcn table, input, checkbox and
// dropdown-menu components. Colours come from theme tokens only.
//
// Keep `data` and `columns` stable (module scope, state or useMemo). A new
// array on every render rebuilds every row model.
import { type CSSProperties, type ReactNode, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  aggregationFn_count,
  aggregationFn_extent,
  aggregationFn_max,
  aggregationFn_mean,
  aggregationFn_median,
  aggregationFn_min,
  aggregationFn_sum,
  aggregationFn_uniqueCount,
  type Cell,
  type Column,
  type ColumnDef,
  columnFacetingFeature,
  columnFilteringFeature,
  columnGroupingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  constructAggregationFn,
  constructFilterFn,
  createExpandedRowModel,
  createFacetedMinMaxValues,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createGroupedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  filterFn_inNumberRange,
  globalFilteringFeature,
  type Header,
  type Row,
  type RowData,
  rowAggregationFeature,
  rowExpandingFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Columns3,
  Download,
  EllipsisVertical,
  Group,
  Inbox,
  ListFilter,
  RotateCcw,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { IconButton } from '@/components/cp/IconButton';
import { StatusAlert } from '@/components/cp/StatusAlert';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Public types                                                        */
/* ------------------------------------------------------------------ */

/** How a column filters, sorts and formats its values. */
export type DataGridColumnType = 'text' | 'number' | 'enum' | 'date';

/** Aggregation shown on group rows when the grid is grouped. */
export type DataGridAggregation =
  | 'sum'
  | 'mean'
  | 'median'
  | 'min'
  | 'max'
  | 'extent'
  | 'count'
  | 'uniqueCount';

type KeyOf<T> = Extract<keyof T, string>;

interface DataGridColumnFor<T, K extends KeyOf<T>> {
  /** Property of the row object this column reads. Also the column id. */
  id: K;
  /** Visible header text. Also used in menus, filters and the CSV header. */
  header: string;
  /** Defaults to "text". "enum" gets a value list filter with counts. */
  type?: DataGridColumnType;
  /** Turns a value into display text. Also used for group and filter labels. */
  format?: (value: T[K]) => string;
  /** Custom cell content. Receives the raw value and the whole row. */
  cell?: (value: T[K], row: T) => ReactNode;
  /** Width in CSS pixels at the default 16px root. Rendered in rem, so it scales with text size. */
  size?: number;
  /** Text alignment. Numbers default to "end". */
  align?: 'start' | 'end';
  /** Pin the column to the start or end edge from the first render. */
  pin?: 'start' | 'end';
  /** Hide the column from the first render. People can show it again. */
  hidden?: boolean;
  enableSorting?: boolean;
  enableFilter?: boolean;
  enableHiding?: boolean;
  /** Defaults to true for text, enum and date columns, false for numbers. */
  enableGrouping?: boolean;
  /** Value shown on group rows. Without it, group rows leave the cell empty. */
  aggregation?: DataGridAggregation;
}

/** One column. The `id` must be a key of the row type; `format` and `cell` get that key's value type. */
export type DataGridColumn<T> = { [K in KeyOf<T>]: DataGridColumnFor<T, K> }[KeyOf<T>];

export interface DataGridSort<T> {
  id: KeyOf<T>;
  desc?: boolean;
}

export interface DataGridProps<T extends RowData> {
  /** Name of the table. Shown above it and used as the table caption. */
  caption: string;
  /** Optional short description shown under the caption. */
  description?: string;
  data: T[];
  columns: DataGridColumn<T>[];
  /** Stable, unique id for each row. Selection is keyed on it. */
  getRowId: (row: T) => string;
  /** Short text that names a row for screen readers, for example an order number. Defaults to the row id. */
  getRowLabel?: (row: T) => string;
  loading?: boolean;
  /** Error message. When set, the grid shows an error alert instead of rows. */
  error?: string | null;
  /** Shows a Retry button in the error alert. */
  onRetry?: () => void;
  /** Row checkboxes, select all and Shift range selection. Defaults to true. */
  enableSelection?: boolean;
  onSelectionChange?: (rows: T[]) => void;
  initialSorting?: DataGridSort<T>[];
  initialGrouping?: KeyOf<T>[];
  /** Maximum height of the scrolling area. Defaults to 32rem. */
  maxHeight?: string;
  /** File name for CSV export. Defaults to a slug of the caption. */
  exportFileName?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/* Table features (module scope, so they stay stable)                  */
/* ------------------------------------------------------------------ */

/** Keeps rows whose value is in the selected list. */
const filterFn_inList = constructFilterFn({
  filter: (dataValue: unknown, filterValue: unknown) =>
    Array.isArray(filterValue) && filterValue.includes(dataValue),
  autoRemove: (filterValue: unknown) => !Array.isArray(filterValue) || filterValue.length === 0,
});

/** Explicit "no aggregation", so numeric columns do not fall back to an automatic sum. */
const aggregationFn_none = constructAggregationFn({ aggregate: () => undefined });

const gridFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnFacetingFeature,
  rowSortingFeature,
  columnGroupingFeature,
  rowAggregationFeature,
  rowExpandingFeature,
  columnVisibilityFeature,
  columnSizingFeature,
  columnPinningFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  groupedRowModel: createGroupedRowModel(),
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    inNumberRange: filterFn_inNumberRange,
    inList: filterFn_inList,
  },
  sortFns: { basic: sortFn_basic, text: sortFn_text },
  aggregationFns: {
    none: aggregationFn_none,
    sum: aggregationFn_sum,
    mean: aggregationFn_mean,
    median: aggregationFn_median,
    min: aggregationFn_min,
    max: aggregationFn_max,
    extent: aggregationFn_extent,
    count: aggregationFn_count,
    uniqueCount: aggregationFn_uniqueCount,
  },
});

type GridFeatures = typeof gridFeatures;
type GridColumn<T extends RowData> = Column<GridFeatures, T, unknown>;
type GridRow<T extends RowData> = Row<GridFeatures, T>;

/** Internal, key-erased view of a column definition. */
interface LooseColumn<T> {
  id: string;
  header: string;
  type?: DataGridColumnType;
  format?: (value: unknown) => string;
  cell?: (value: unknown, row: T) => ReactNode;
  size?: number;
  align?: 'start' | 'end';
  pin?: 'start' | 'end';
  hidden?: boolean;
  enableSorting?: boolean;
  enableFilter?: boolean;
  enableHiding?: boolean;
  enableGrouping?: boolean;
  aggregation?: DataGridAggregation;
}

const SELECT_ID = '__select';
const ROW_ESTIMATE_PX = 44;
const SKELETON_ROWS = ['s1', 's2', 's3', 's4', 's5', 's6'];

const aggregationLabel: Record<DataGridAggregation, string> = {
  sum: 'Total',
  mean: 'Average',
  median: 'Median',
  min: 'Lowest',
  max: 'Highest',
  extent: 'Range',
  count: 'Count',
  uniqueCount: 'Distinct',
};

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

// Fixed locale and time zone, so server and client render the same text.
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

function isBlank(value: unknown): boolean {
  return value === null || value === undefined || value === '';
}

function formatValue<T>(meta: LooseColumn<T> | undefined, value: unknown): string {
  if (isBlank(value)) return '';
  if (meta?.format) return meta.format(value);
  if (typeof value === 'number') return numberFormat.format(value);
  if (value instanceof Date) return dateFormat.format(value);
  if (meta?.type === 'date') {
    const date = new Date(String(value));
    if (!Number.isNaN(date.getTime())) return dateFormat.format(date);
  }
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
  return String(value);
}

function formatAggregate<T>(meta: LooseColumn<T>, value: unknown): string {
  if (isBlank(value)) return '';
  if (meta.aggregation === 'count' || meta.aggregation === 'uniqueCount') {
    return typeof value === 'number' ? numberFormat.format(value) : String(value);
  }
  if (Array.isArray(value)) {
    const [low, high] = value as unknown[];
    return `${formatValue(meta, low)} to ${formatValue(meta, high)}`;
  }
  return formatValue(meta, value);
}

function slugify(text: string): string {
  const slug = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'table';
}

function toCsvCell(value: unknown): string {
  let text: string;
  if (value === null || value === undefined) text = '';
  else if (value instanceof Date) text = value.toISOString();
  else if (Array.isArray(value)) text = value.map((item) => String(item)).join('; ');
  else text = String(value);
  // Stop spreadsheet apps from running text as a formula.
  if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function countLeafRows<T extends RowData>(rows: GridRow<T>[]): number {
  let count = 0;
  for (const row of rows) count += row.subRows.length ? countLeafRows(row.subRows) : 1;
  return count;
}

function pinStyle<T extends RowData>(column: GridColumn<T>): CSSProperties {
  const pinned = column.getIsPinned();
  const width = `${column.getSize() / 16}rem`;
  return {
    width,
    minWidth: width,
    maxWidth: width,
    position: pinned ? 'sticky' : undefined,
    insetInlineStart: pinned === 'start' ? `${column.getStart('start') / 16}rem` : undefined,
    insetInlineEnd: pinned === 'end' ? `${column.getAfter('end') / 16}rem` : undefined,
  };
}

function NoValue() {
  return (
    <>
      <span aria-hidden="true" className="text-muted-foreground">
        —
      </span>
      <span className="sr-only">No value</span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function DataGrid<T extends RowData>({
  caption,
  description,
  data,
  columns,
  getRowId,
  getRowLabel,
  loading = false,
  error = null,
  onRetry,
  enableSelection = true,
  onSelectionChange,
  initialSorting,
  initialGrouping,
  maxHeight = '32rem',
  exportFileName,
  emptyTitle = 'No records yet',
  emptyDescription = 'Rows appear here as soon as there is data to show.',
  className,
}: DataGridProps<T>) {
  const baseId = useId();
  const captionId = `${baseId}-caption`;
  const descriptionId = `${baseId}-description`;
  const searchId = `${baseId}-search`;
  const panelId = `${baseId}-filters`;
  const [filtersOpen, setFiltersOpen] = useState(false);

  const looseColumns = columns as unknown as LooseColumn<T>[];
  const metaById = useMemo(() => new Map(looseColumns.map((column) => [column.id, column])), [looseColumns]);

  // Callbacks can change identity between renders; read them through refs.
  const getRowIdRef = useRef(getRowId);
  getRowIdRef.current = getRowId;
  const getRowLabelRef = useRef(getRowLabel);
  getRowLabelRef.current = getRowLabel;
  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;

  const columnDefs = useMemo(() => {
    const defs: ColumnDef<GridFeatures, T, unknown>[] = [];
    if (enableSelection) {
      defs.push({
        id: SELECT_ID,
        header: 'Select',
        size: 48,
        enableSorting: false,
        enableHiding: false,
        enableGrouping: false,
        enableColumnFilter: false,
        enableGlobalFilter: false,
        enablePinning: false,
        aggregationFn: 'none',
      });
    }
    for (const meta of looseColumns) {
      const type = meta.type ?? 'text';
      defs.push({
        id: meta.id,
        accessorFn: (row: T) => row[meta.id as keyof T],
        header: meta.header,
        size: meta.size ?? (type === 'number' ? 128 : 176),
        minSize: 64,
        enableSorting: meta.enableSorting ?? true,
        enableHiding: meta.enableHiding ?? true,
        enableColumnFilter: meta.enableFilter ?? true,
        enableGrouping: meta.enableGrouping ?? type !== 'number',
        filterFn: type === 'number' ? 'inNumberRange' : type === 'enum' ? 'inList' : 'includesString',
        sortFn: type === 'number' ? 'basic' : 'text',
        sortUndefined: 'last',
        aggregationFn: meta.aggregation ?? 'none',
      });
    }
    return defs;
  }, [looseColumns, enableSelection]);

  // Read once: the table keeps its own copy and uses it for "Reset view".
  const [initialState] = useState(() => ({
    columnPinning: {
      start: [
        ...(enableSelection ? [SELECT_ID] : []),
        ...looseColumns.filter((column) => column.pin === 'start').map((column) => column.id),
      ],
      end: looseColumns.filter((column) => column.pin === 'end').map((column) => column.id),
    },
    columnVisibility: Object.fromEntries(
      looseColumns.filter((column) => column.hidden).map((column) => [column.id, false] as const),
    ),
    sorting: (initialSorting ?? []).map((sort) => ({ id: sort.id, desc: sort.desc ?? false })),
    grouping: [...(initialGrouping ?? [])],
  }));

  const table = useTable({
    features: gridFeatures,
    columns: columnDefs,
    data,
    getRowId: (row: T) => getRowIdRef.current(row),
    enableRowSelection: enableSelection,
    enableMultiSort: true,
    globalFilterFn: 'includesString',
    getColumnCanGlobalFilter: (column) => column.id !== SELECT_ID,
    groupedColumnMode: 'reorder',
    initialState,
  });

  const state = table.state;
  const rows = table.getRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const selectedModel = table.getSelectedRowModel();
  const selectedCount = selectedModel.flatRows.length;
  const isGrouped = state.grouping.length > 0;
  const activeFilterCount = state.columnFilters.length;
  const hasSearch = String(state.globalFilter ?? '').length > 0;

  // Keyed on the selection state slice and the data, not on the derived row
  // model object, so a parent that sets state in the callback cannot loop.
  const selectedKey = selectedModel.flatRows.map((row) => row.id).join('\u0000');
  const selectedRowsRef = useRef(selectedModel.flatRows);
  selectedRowsRef.current = selectedModel.flatRows;
  const lastSelectedKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (lastSelectedKeyRef.current === selectedKey) return;
    lastSelectedKeyRef.current = selectedKey;
    onSelectionChangeRef.current?.(selectedRowsRef.current.map((row) => row.original));
  }, [selectedKey]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLTableRowElement>({
    count: rows.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_ESTIMATE_PX,
    overscan: 8,
    getItemKey: (index) => rows[index]?.id ?? index,
    // Lets the server render the first rows before the browser measures.
    initialRect: { width: 1024, height: 640 },
  });
  const virtualItems = virtualizer.getVirtualItems();
  const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0 ? virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end : 0;

  const leafColumns = table.getVisibleLeafColumns();
  const columnCount = Math.max(leafColumns.length, 1);
  const lastStartPinnedId = table.getStartVisibleLeafColumns().at(-1)?.id;
  const firstEndPinnedId = table.getEndVisibleLeafColumns()[0]?.id;
  const dataColumns = table.getAllLeafColumns().filter((column) => column.id !== SELECT_ID);

  function clearFilters() {
    table.resetColumnFilters(true);
    table.resetGlobalFilter(true);
  }

  function exportCsv() {
    const exportColumns = table.getVisibleLeafColumns().filter((column) => column.id !== SELECT_ID);
    const sourceRows =
      selectedCount > 0
        ? selectedModel.flatRows
        : isGrouped
          ? table.getFilteredRowModel().rows
          : table.getSortedRowModel().rows;
    const lines = [
      exportColumns.map((column) => toCsvCell(metaById.get(column.id)?.header ?? column.id)).join(','),
      ...sourceRows.map((row) => exportColumns.map((column) => toCsvCell(row.getValue(column.id))).join(',')),
    ];
    const fileName = exportFileName ?? `${slugify(caption)}.csv`;
    try {
      const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      const noun = sourceRows.length === 1 ? 'row' : 'rows';
      toast.success(`Downloaded ${sourceRows.length} ${noun} as ${fileName}`);
    } catch (exportError) {
      const reason = exportError instanceof Error ? exportError.message : String(exportError);
      toast.error(`Could not create ${fileName}: ${reason}`);
    }
  }

  function renderHeader(header: Header<GridFeatures, T, unknown>) {
    const column = header.column;
    const pinned = column.getIsPinned();
    const pinClass = cn(
      pinned && 'z-30 bg-inherit',
      column.id === lastStartPinnedId && 'shadow-[inset_-1px_0_0_var(--border)]',
      column.id === firstEndPinnedId && 'shadow-[inset_1px_0_0_var(--border)]',
    );

    if (column.id === SELECT_ID) {
      const allSelected = table.getIsAllRowsSelected();
      const someSelected = table.getIsSomeRowsSelected();
      return (
        <TableHead
          key={header.id}
          scope="col"
          style={pinStyle(column)}
          className={cn('h-auto py-2', pinClass)}
        >
          <span className="sr-only">Select</span>
          <Checkbox
            aria-label="Select all rows"
            checked={allSelected ? true : someSelected ? 'indeterminate' : false}
            disabled={loading || rows.length === 0}
            onCheckedChange={(value) => table.toggleAllRowsSelected(value === true)}
            className={indeterminateClass}
          />
        </TableHead>
      );
    }

    const meta = metaById.get(column.id);
    const label = meta?.header ?? column.id;
    const sorted = column.getIsSorted();
    const sortIndex = column.getSortIndex();
    const sortHandler = column.getToggleSortingHandler();
    const alignEnd = (meta?.align ?? (meta?.type === 'number' ? 'end' : 'start')) === 'end';
    const SortIcon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown;

    return (
      <TableHead
        key={header.id}
        scope="col"
        aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none'}
        style={pinStyle(column)}
        className={cn('h-auto py-1.5 align-bottom whitespace-normal', pinClass)}
      >
        <div className={cn('flex items-end gap-1', alignEnd && 'flex-row-reverse')}>
          {sortHandler ? (
            <button
              type="button"
              onClick={sortHandler}
              title="Select to sort. Hold Shift to sort by more than one column."
              className={cn(
                'inline-flex min-h-8 min-w-0 flex-1 items-center gap-1 rounded-md px-1 font-semibold break-words hover:bg-muted',
                alignEnd ? 'flex-row-reverse text-end' : 'text-start',
              )}
            >
              <span className="min-w-0">{label}</span>
              <SortIcon
                aria-hidden="true"
                className={cn('size-4 shrink-0', sorted ? 'text-foreground' : 'text-muted-foreground')}
              />
              {sorted && state.sorting.length > 1 ? (
                <span className="text-xs text-muted-foreground">
                  <span className="sr-only">sort priority </span>
                  {sortIndex + 1}
                </span>
              ) : null}
            </button>
          ) : (
            <span className={cn('min-w-0 flex-1 px-1 font-semibold break-words', alignEnd && 'text-end')}>
              {label}
            </span>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <IconButton
                label={`Options for ${label}`}
                icon={<EllipsisVertical className="size-4" />}
                size="icon-sm"
                tooltipSide="bottom"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent align={alignEnd ? 'end' : 'start'} className="w-56">
              <DropdownMenuLabel>{label}</DropdownMenuLabel>
              {column.getCanSort() ? (
                <>
                  <DropdownMenuItem disabled={sorted === 'asc'} onSelect={() => column.toggleSorting(false)}>
                    <ArrowUp aria-hidden="true" />
                    Sort ascending
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={sorted === 'desc'} onSelect={() => column.toggleSorting(true)}>
                    <ArrowDown aria-hidden="true" />
                    Sort descending
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={!sorted} onSelect={() => column.clearSorting()}>
                    <ArrowUpDown aria-hidden="true" />
                    Clear sort
                  </DropdownMenuItem>
                </>
              ) : null}
              {column.getCanPin() ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem disabled={pinned === 'start'} onSelect={() => column.pin('start')}>
                    Pin to start
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={pinned === 'end'} onSelect={() => column.pin('end')}>
                    Pin to end
                  </DropdownMenuItem>
                  <DropdownMenuItem disabled={!pinned} onSelect={() => column.pin(false)}>
                    Unpin
                  </DropdownMenuItem>
                </>
              ) : null}
              {column.getCanGroup() || column.getCanHide() ? <DropdownMenuSeparator /> : null}
              {column.getCanGroup() ? (
                <DropdownMenuItem onSelect={() => column.toggleGrouping()}>
                  <Group aria-hidden="true" />
                  {column.getIsGrouped() ? 'Stop grouping' : 'Group by this column'}
                </DropdownMenuItem>
              ) : null}
              {column.getCanHide() ? (
                <DropdownMenuItem onSelect={() => column.toggleVisibility(false)}>
                  Hide column
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableHead>
    );
  }

  function renderCellContent(cell: Cell<GridFeatures, T, unknown>, row: GridRow<T>) {
    const column = cell.column;
    const rowLabel = getRowLabelRef.current?.(row.original) ?? row.id;

    if (column.id === SELECT_ID) {
      const groupLabel =
        row.getIsGrouped() && row.groupingColumnId
          ? `${metaById.get(row.groupingColumnId)?.header ?? row.groupingColumnId} ${formatValue(
              metaById.get(row.groupingColumnId),
              row.groupingValue,
            )}`
          : '';
      return (
        <Checkbox
          aria-label={row.getIsGrouped() ? `Select all rows in ${groupLabel}` : `Select ${rowLabel}`}
          checked={row.getIsSelected() ? true : row.getIsSomeSelected() ? 'indeterminate' : false}
          disabled={!row.getCanSelect()}
          className={indeterminateClass}
          onClick={(event) => {
            // The TanStack handler reads target.checked and shiftKey (Shift selects a range).
            row.getToggleSelectedHandler()({
              target: { checked: !row.getIsSelected() },
              shiftKey: event.shiftKey,
            });
          }}
        />
      );
    }

    const meta = metaById.get(column.id);
    const value = cell.getValue();

    if (cell.getIsGrouped()) {
      const expanded = row.getIsExpanded();
      const count = countLeafRows(row.subRows);
      return (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={row.getToggleExpandedHandler()}
          style={{ paddingInlineStart: `${0.25 + row.depth * 1.25}rem` }}
          className="inline-flex min-h-8 items-center gap-1 rounded-md pe-1 text-start font-semibold break-words hover:bg-muted"
        >
          {expanded ? (
            <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
          ) : (
            <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
          )}
          <span>{isBlank(value) ? 'No value' : formatValue(meta, value)}</span>
          <span className="font-normal text-muted-foreground">
            ({numberFormat.format(count)} {count === 1 ? 'row' : 'rows'})
          </span>
        </button>
      );
    }

    if (cell.getIsAggregated()) {
      if (!meta?.aggregation || isBlank(value)) return null;
      return (
        <span>
          <span className="me-1 text-xs text-muted-foreground">{aggregationLabel[meta.aggregation]}</span>
          <span className="font-semibold">{formatAggregate(meta, value)}</span>
        </span>
      );
    }

    if (cell.getIsPlaceholder()) return null;
    if (meta?.cell) return meta.cell(value, row.original);
    return isBlank(value) ? <NoValue /> : formatValue(meta, value);
  }

  function renderBody() {
    if (loading) {
      return SKELETON_ROWS.map((key) => (
        <TableRow key={key} className="hover:bg-transparent">
          {leafColumns.map((column) => (
            <TableCell key={column.id} style={pinStyle(column)}>
              <Skeleton className="h-4 w-3/4" />
            </TableCell>
          ))}
        </TableRow>
      ));
    }

    if (rows.length === 0) {
      const noData = data.length === 0;
      return (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={columnCount} className="p-0 whitespace-normal">
            <Empty className="py-10">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  {noData ? <Inbox aria-hidden="true" /> : <SearchX aria-hidden="true" />}
                </EmptyMedia>
                <EmptyTitle>{noData ? emptyTitle : 'No rows match your search and filters'}</EmptyTitle>
                <EmptyDescription>
                  {noData
                    ? emptyDescription
                    : `None of the ${numberFormat.format(data.length)} rows match. Change the search text or clear the filters.`}
                </EmptyDescription>
              </EmptyHeader>
              {noData ? null : (
                <EmptyContent>
                  <Button variant="outline" onClick={clearFilters}>
                    <X aria-hidden="true" />
                    Clear search and filters
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          </TableCell>
        </TableRow>
      );
    }

    return (
      <>
        {paddingTop > 0 ? (
          // biome-ignore lint/a11y/noAriaHiddenOnFocusable: virtualization spacer row with no focusable content; hidden so screen readers do not announce an empty row.
          <tr aria-hidden="true">
            <td colSpan={columnCount} style={{ height: `${paddingTop}px`, padding: 0, border: 0 }} />
          </tr>
        ) : null}
        {virtualItems.map((item) => {
          const row = rows[item.index];
          if (!row) return null;
          const grouped = row.getIsGrouped();
          return (
            <TableRow
              key={row.id}
              ref={virtualizer.measureElement}
              data-index={item.index}
              aria-rowindex={item.index + 2}
              data-state={row.getIsSelected() ? 'selected' : undefined}
              className={cn(
                'bg-card hover:bg-secondary data-[state=selected]:bg-accent',
                grouped && 'bg-secondary hover:bg-accent',
              )}
            >
              {row.getVisibleCells().map((cell) => {
                const column = cell.column;
                const meta = metaById.get(column.id);
                const alignEnd = (meta?.align ?? (meta?.type === 'number' ? 'end' : 'start')) === 'end';
                return (
                  <TableCell
                    key={cell.id}
                    style={pinStyle(column)}
                    className={cn(
                      'whitespace-normal break-words',
                      alignEnd && !cell.getIsGrouped() && 'text-end tabular-nums',
                      column.getIsPinned() && 'z-10 bg-inherit',
                      column.id === lastStartPinnedId && 'shadow-[inset_-1px_0_0_var(--border)]',
                      column.id === firstEndPinnedId && 'shadow-[inset_1px_0_0_var(--border)]',
                    )}
                  >
                    {renderCellContent(cell, row)}
                  </TableCell>
                );
              })}
            </TableRow>
          );
        })}
        {paddingBottom > 0 ? (
          // biome-ignore lint/a11y/noAriaHiddenOnFocusable: virtualization spacer row with no focusable content; hidden so screen readers do not announce an empty row.
          <tr aria-hidden="true">
            <td colSpan={columnCount} style={{ height: `${paddingBottom}px`, padding: 0, border: 0 }} />
          </tr>
        ) : null}
      </>
    );
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div>
        <p id={captionId} className="text-base font-semibold text-foreground">
          {caption}
        </p>
        {description ? (
          <p id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="flex min-w-48 flex-1 flex-col gap-1.5 sm:max-w-sm">
          <Label htmlFor={searchId}>Search all columns</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={searchId}
              type="search"
              value={String(state.globalFilter ?? '')}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              disabled={loading || Boolean(error)}
              className="ps-8"
              autoComplete="off"
            />
          </div>
        </div>

        <Button
          variant="outline"
          aria-expanded={filtersOpen}
          aria-controls={panelId}
          onClick={() => setFiltersOpen((open) => !open)}
          disabled={loading || Boolean(error)}
        >
          <ListFilter aria-hidden="true" />
          Filters
          {activeFilterCount > 0 ? <span>({activeFilterCount} active)</span> : null}
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Columns3 aria-hidden="true" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Show columns</DropdownMenuLabel>
            {dataColumns
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(value === true)}
                  onSelect={(event) => event.preventDefault()}
                >
                  {metaById.get(column.id)?.header ?? column.id}
                </DropdownMenuCheckboxItem>
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => table.toggleAllColumnsVisible(true)}>
              Show all columns
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              <Group aria-hidden="true" />
              Group
              {isGrouped ? <span>({state.grouping.length})</span> : null}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Group rows by</DropdownMenuLabel>
            {dataColumns
              .filter((column) => column.getCanGroup())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsGrouped()}
                  onCheckedChange={() => column.toggleGrouping()}
                  onSelect={(event) => event.preventDefault()}
                >
                  {metaById.get(column.id)?.header ?? column.id}
                </DropdownMenuCheckboxItem>
              ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!isGrouped} onSelect={() => table.resetGrouping(true)}>
              Stop grouping
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {isGrouped ? (
          <Button variant="outline" onClick={() => table.toggleAllRowsExpanded()}>
            {table.getIsAllRowsExpanded() ? (
              <ChevronsDownUp aria-hidden="true" />
            ) : (
              <ChevronsUpDown aria-hidden="true" />
            )}
            {table.getIsAllRowsExpanded() ? 'Collapse all groups' : 'Expand all groups'}
          </Button>
        ) : null}

        <Button
          variant="outline"
          onClick={exportCsv}
          disabled={loading || Boolean(error) || filteredCount === 0}
        >
          <Download aria-hidden="true" />
          {selectedCount > 0 ? `Download ${selectedCount} selected as CSV` : 'Download CSV'}
        </Button>

        <Button
          variant="ghost"
          onClick={() => {
            table.reset();
            setFiltersOpen(false);
          }}
        >
          <RotateCcw aria-hidden="true" />
          Reset view
        </Button>
      </div>

      {filtersOpen ? (
        <div id={panelId} className="flex flex-col gap-4 rounded-lg border bg-card p-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dataColumns
              .filter((column) => column.getCanFilter())
              .map((column) => (
                <ColumnFilter
                  key={column.id}
                  column={column}
                  meta={metaById.get(column.id)}
                  baseId={panelId}
                />
              ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => table.resetColumnFilters(true)}
              disabled={activeFilterCount === 0}
            >
              <X aria-hidden="true" />
              Clear all filters
            </Button>
            <Button variant="ghost" onClick={() => setFiltersOpen(false)}>
              Close filters
            </Button>
          </div>
        </div>
      ) : null}

      {activeFilterCount > 0 || hasSearch ? (
        <ul aria-label="Active filters" className="flex flex-wrap gap-2">
          {hasSearch ? (
            <li>
              <Button variant="secondary" size="sm" onClick={() => table.setGlobalFilter('')}>
                <span className="sr-only">Remove </span>
                Search: “{String(state.globalFilter)}”
                <X aria-hidden="true" />
              </Button>
            </li>
          ) : null}
          {state.columnFilters.map((filter) => {
            const meta = metaById.get(filter.id);
            return (
              <li key={filter.id}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => table.getColumn(filter.id)?.setFilterValue(undefined)}
                >
                  <span className="sr-only">Remove filter </span>
                  {meta?.header ?? filter.id}: {describeFilter(meta, filter.value)}
                  <X aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {error ? (
        <StatusAlert
          status="error"
          title="Could not load rows"
          action={
            onRetry ? (
              <Button variant="outline" size="sm" onClick={onRetry}>
                <RotateCcw aria-hidden="true" />
                Retry
              </Button>
            ) : undefined
          }
        >
          {error}
        </StatusAlert>
      ) : (
        <>
          <section
            ref={scrollRef}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be reachable by keyboard so people can scroll it.
            tabIndex={0}
            aria-labelledby={captionId}
            aria-describedby={description ? descriptionId : undefined}
            className="relative overflow-auto rounded-lg border bg-card"
            style={{ maxHeight }}
          >
            <table
              data-slot="table"
              aria-busy={loading || undefined}
              aria-rowcount={loading ? -1 : rows.length + 1}
              className="table-fixed caption-bottom text-sm"
              style={{ width: `${table.getTotalSize() / 16}rem` }}
            >
              <TableCaption className="sr-only">{caption}</TableCaption>
              <TableHeader className="sticky top-0 z-20 bg-card shadow-[inset_0_-1px_0_var(--border)]">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} aria-rowindex={1} className="bg-card hover:bg-card">
                    {headerGroup.headers.map((header) => renderHeader(header))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>{renderBody()}</TableBody>
            </table>
          </section>
          <p role="status" className="text-sm text-muted-foreground">
            {loading
              ? 'Loading rows…'
              : `Showing ${numberFormat.format(filteredCount)} of ${numberFormat.format(data.length)} ${
                  data.length === 1 ? 'row' : 'rows'
                }${selectedCount > 0 ? `, ${numberFormat.format(selectedCount)} selected` : ''}.`}
          </p>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Filters                                                             */
/* ------------------------------------------------------------------ */

// The shadcn checkbox shows a tick for both checked and mixed. Show a dash
// for "mixed" so a partly selected group never looks fully selected.
const indeterminateClass =
  'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:[&_svg]:hidden data-[state=indeterminate]:before:h-0.5 data-[state=indeterminate]:before:w-2.5 data-[state=indeterminate]:before:rounded-full data-[state=indeterminate]:before:bg-primary-foreground data-[state=indeterminate]:before:content-[""]';

type NumberRange = [number | undefined, number | undefined];

function describeFilter<T>(meta: LooseColumn<T> | undefined, value: unknown): string {
  if (meta?.type === 'number' && Array.isArray(value)) {
    const [min, max] = value as NumberRange;
    if (min !== undefined && max !== undefined)
      return `${formatValue(meta, min)} to ${formatValue(meta, max)}`;
    if (min !== undefined) return `at least ${formatValue(meta, min)}`;
    if (max !== undefined) return `at most ${formatValue(meta, max)}`;
    return 'any';
  }
  if (Array.isArray(value)) return value.map((item) => formatValue(meta, item) || 'No value').join(', ');
  return `contains “${String(value)}”`;
}

function parseNumber(text: string): number | undefined {
  if (text.trim() === '') return undefined;
  const parsed = Number(text);
  return Number.isNaN(parsed) ? undefined : parsed;
}

interface ColumnFilterProps<T extends RowData> {
  column: GridColumn<T>;
  meta: LooseColumn<T> | undefined;
  baseId: string;
}

function ColumnFilter<T extends RowData>({ column, meta, baseId }: ColumnFilterProps<T>) {
  const label = meta?.header ?? column.id;
  const type = meta?.type ?? 'text';
  const fieldId = `${baseId}-${column.id}`;
  const filterValue = column.getFilterValue();

  if (type === 'enum') {
    const selected = Array.isArray(filterValue) ? (filterValue as unknown[]) : [];
    const facets = Array.from(column.getFacetedUniqueValues().entries()).sort(([a], [b]) =>
      formatValue(meta, a).localeCompare(formatValue(meta, b)),
    );
    return (
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold">{label}</legend>
        {facets.length === 0 ? (
          <p className="text-sm text-muted-foreground">No values to choose from.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {facets.map(([value, count], index) => {
              const optionId = `${fieldId}-${index}`;
              const checked = selected.includes(value);
              return (
                <li key={String(value)} className="flex items-center gap-2">
                  <Checkbox
                    id={optionId}
                    checked={checked}
                    onCheckedChange={(next) => {
                      const values =
                        next === true ? [...selected, value] : selected.filter((item) => item !== value);
                      column.setFilterValue(values.length > 0 ? values : undefined);
                    }}
                  />
                  <Label htmlFor={optionId} className="leading-snug font-normal">
                    {formatValue(meta, value) || 'No value'}
                    <span className="text-muted-foreground">({numberFormat.format(count)})</span>
                  </Label>
                </li>
              );
            })}
          </ul>
        )}
      </fieldset>
    );
  }

  if (type === 'number') {
    const [min, max] = Array.isArray(filterValue) ? (filterValue as NumberRange) : [undefined, undefined];
    const bounds = column.getFacetedMinMaxValues();
    const update = (next: NumberRange) =>
      column.setFilterValue(next[0] === undefined && next[1] === undefined ? undefined : next);
    return (
      <fieldset className="min-w-0">
        <legend className="mb-2 text-sm font-semibold">{label}</legend>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${fieldId}-min`}>Minimum</Label>
            <Input
              id={`${fieldId}-min`}
              type="number"
              inputMode="decimal"
              value={min ?? ''}
              placeholder={bounds ? String(bounds[0]) : undefined}
              onChange={(event) => update([parseNumber(event.target.value), max])}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={`${fieldId}-max`}>Maximum</Label>
            <Input
              id={`${fieldId}-max`}
              type="number"
              inputMode="decimal"
              value={max ?? ''}
              placeholder={bounds ? String(bounds[1]) : undefined}
              onChange={(event) => update([min, parseNumber(event.target.value)])}
            />
          </div>
        </div>
        {bounds ? (
          <p className="mt-1.5 text-sm text-muted-foreground">
            Values run from {formatValue(meta, bounds[0])} to {formatValue(meta, bounds[1])}.
          </p>
        ) : null}
      </fieldset>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={fieldId}>{label} contains</Label>
      <Input
        id={fieldId}
        type="text"
        autoComplete="off"
        value={typeof filterValue === 'string' ? filterValue : ''}
        onChange={(event) =>
          column.setFilterValue(event.target.value === '' ? undefined : event.target.value)
        }
      />
    </div>
  );
}

export default DataGrid;
