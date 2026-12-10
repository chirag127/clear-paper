// Sales dashboard island for /templates/dashboard.
// Filter bar (DateRangePicker, two MultiSelects), 8 StatCards, 4 ECharts
// (line, bar, donut, heatmap), a DataGrid of the latest 200 matching orders and
// an activity feed. Tabs preview the data, loading, empty and error states.
// All figures are computed from the seeded orders in dashboard-data.ts.
import type { EChartsOption } from 'echarts';
import {
  Ban,
  CircleDollarSign,
  Clock,
  FilterX,
  Inbox,
  type LucideIcon,
  Package,
  PackageCheck,
  Receipt,
  RotateCcw,
  ShoppingBag,
  Truck,
  Undo2,
  Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { toast } from 'sonner';
import { DataGrid, type DataGridColumn } from '@/components/cp/DataGrid';
import { DateRangePicker, type DateRangePreset, formatDateRange } from '@/components/cp/DateRangePicker';
import { EChart } from '@/components/cp/EChart';
import { MultiSelect, type MultiSelectOption } from '@/components/cp/MultiSelect';
import { StatCard, type StatTrend } from '@/components/cp/StatCard';
import { StatusAlert } from '@/components/cp/StatusAlert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import {
  CATEGORIES,
  CHANNELS,
  DATA_DAYS,
  formatDateTime,
  formatDayShort,
  LAST_INDEX,
  LAST_SYNC_TEXT,
  localDateFromIndex,
  indexFromLocalDate,
  type Order,
  type OrderStatus,
  orders,
  REGIONS,
  WEEKDAYS,
} from './dashboard-data';

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

// Fixed locale, so the server and the browser render the same text.
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const moneyWhole = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
const moneyCompact = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const count = new Intl.NumberFormat('en-US');
const oneDecimal = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

const plural = (n: number, one: string, many: string) => `${count.format(n)} ${n === 1 ? one : many}`;

/* ------------------------------------------------------------------ */
/* Filters                                                             */
/* ------------------------------------------------------------------ */

const MIN_DATE = localDateFromIndex(0);
const MAX_DATE = localDateFromIndex(LAST_INDEX);

const rangeOf = (from: number, to: number): DateRange => ({
  from: localDateFromIndex(Math.max(0, from)),
  to: localDateFromIndex(to),
});

// Presets count back from the last day with data, not from today.
const presets: DateRangePreset[] = [
  { label: 'Last 7 days', range: () => rangeOf(LAST_INDEX - 6, LAST_INDEX) },
  { label: 'Last 30 days', range: () => rangeOf(LAST_INDEX - 29, LAST_INDEX) },
  { label: 'Last 90 days', range: () => rangeOf(LAST_INDEX - 89, LAST_INDEX) },
  { label: 'Holiday season', range: () => ({ from: new Date(2026, 10, 1), to: MAX_DATE }) },
  { label: `All ${DATA_DAYS} days`, range: () => rangeOf(0, LAST_INDEX) },
];

const DEFAULT_RANGE = rangeOf(LAST_INDEX - 29, LAST_INDEX);

const regionOptions: MultiSelectOption[] = REGIONS.map((region) => ({ value: region, label: region }));
const categoryOptions: MultiSelectOption[] = CATEGORIES.map((category) => ({
  value: category,
  label: category,
}));

interface Filters {
  from: number;
  to: number;
  regions: string[];
  categories: string[];
}

function rangeToIndexes(range: DateRange | undefined): { from: number; to: number } {
  if (!range?.from) return { from: 0, to: LAST_INDEX };
  const from = Math.max(0, indexFromLocalDate(range.from));
  const to = Math.min(LAST_INDEX, indexFromLocalDate(range.to ?? range.from));
  return from <= to ? { from, to } : { from: to, to: from };
}

function applyFilters(list: Order[], filters: Filters, from = filters.from, to = filters.to): Order[] {
  return list.filter(
    (order) =>
      order.dayIndex >= from &&
      order.dayIndex <= to &&
      (filters.regions.length === 0 || filters.regions.includes(order.region)) &&
      (filters.categories.length === 0 || filters.categories.includes(order.category)),
  );
}

/* ------------------------------------------------------------------ */
/* Key figures                                                         */
/* ------------------------------------------------------------------ */

interface Totals {
  revenue: number;
  orders: number;
  items: number;
  newCustomers: number;
  refunded: number;
  delivered: number;
  deliveryDaysSum: number;
  cancelled: number;
}

function totalsOf(list: Order[]): Totals {
  const totals: Totals = {
    revenue: 0,
    orders: 0,
    items: 0,
    newCustomers: 0,
    refunded: 0,
    delivered: 0,
    deliveryDaysSum: 0,
    cancelled: 0,
  };
  for (const order of list) {
    if (order.status === 'Cancelled') {
      totals.cancelled += 1;
      continue;
    }
    totals.orders += 1;
    if (order.newCustomer) totals.newCustomers += 1;
    if (order.status === 'Refunded') {
      totals.refunded += 1;
      continue;
    }
    totals.revenue += order.total;
    totals.items += order.items;
    if (order.status === 'Delivered' && order.deliveryDays !== null) {
      totals.delivered += 1;
      totals.deliveryDaysSum += order.deliveryDays;
    }
  }
  return totals;
}

const refundRate = (t: Totals) =>
  t.delivered + t.refunded > 0 ? (t.refunded / (t.delivered + t.refunded)) * 100 : 0;
const averageOrder = (t: Totals) => (t.orders - t.refunded > 0 ? t.revenue / (t.orders - t.refunded) : 0);
const averageDelivery = (t: Totals) => (t.delivered > 0 ? t.deliveryDaysSum / t.delivered : 0);

/**
 * Builds a trend. `change` is the signed difference; `describe` gets its size.
 * With `lowerIsBetter`, a rise is shown as bad news.
 */
function makeTrend(
  change: number | undefined,
  describe: (size: string, sign: string) => string,
  period: string,
  threshold: number,
  lowerIsBetter = false,
): StatTrend | undefined {
  if (change === undefined || !Number.isFinite(change)) return undefined;
  if (Math.abs(change) < threshold) {
    return { direction: 'flat', text: `About the same as the ${period}`, tone: 'neutral' };
  }
  const direction = change > 0 ? 'up' : 'down';
  const good = direction === 'up' ? !lowerIsBetter : lowerIsBetter;
  return {
    direction,
    text: `${describe(oneDecimal.format(Math.abs(change)), change > 0 ? '+' : '-')} vs the ${period}`,
    tone: good ? 'positive' : 'negative',
  };
}

const percentChange = (current: number, previous: number | undefined) =>
  previous === undefined || previous === 0 ? undefined : ((current - previous) / previous) * 100;

/* ------------------------------------------------------------------ */
/* Series helpers                                                      */
/* ------------------------------------------------------------------ */

interface Bucket {
  label: string;
  revenue: number;
  orders: number;
}

/** Daily buckets for short ranges, weekly buckets for long ones. */
function bucketsOf(list: Order[], from: number, to: number, weeklyAfter: number): Bucket[] {
  const days = to - from + 1;
  const size = days > weeklyAfter ? 7 : 1;
  const buckets: Bucket[] = [];
  for (let start = from; start <= to; start += size) {
    buckets.push({
      label: size === 1 ? formatDayShort(start) : `Week of ${formatDayShort(start)}`,
      revenue: 0,
      orders: 0,
    });
  }
  for (const order of list) {
    if (order.status === 'Cancelled') continue;
    const bucket = buckets[Math.floor((order.dayIndex - from) / size)];
    if (!bucket) continue;
    bucket.orders += 1;
    if (order.status !== 'Refunded') bucket.revenue += order.total;
  }
  for (const bucket of buckets) bucket.revenue = Math.round(bucket.revenue);
  return buckets;
}

const asMoney = (value: unknown) => moneyWhole.format(Number(value));
const asMoneyCompact = (value: unknown) => moneyCompact.format(Number(value));

/* ------------------------------------------------------------------ */
/* Order status                                                        */
/* ------------------------------------------------------------------ */

const statusMeta: Record<OrderStatus, { icon: LucideIcon; tone: string; verb: string }> = {
  Processing: { icon: Clock, tone: 'text-foreground', verb: 'is being packed' },
  Shipped: { icon: Truck, tone: 'text-info', verb: 'is on its way' },
  Delivered: { icon: PackageCheck, tone: 'text-success', verb: 'was delivered' },
  Refunded: { icon: Undo2, tone: 'text-warning', verb: 'was refunded' },
  Cancelled: { icon: Ban, tone: 'text-destructive', verb: 'was cancelled' },
};

function StatusLabel({ status }: { status: OrderStatus }) {
  const { icon: Icon, tone } = statusMeta[status];
  return (
    <span className={cn('inline-flex items-center gap-1.5 font-medium', tone)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Data grid columns (module scope, so they stay stable)               */
/* ------------------------------------------------------------------ */

const orderColumns: DataGridColumn<Order>[] = [
  { id: 'id', header: 'Order', size: 140, pin: 'start', enableGrouping: false },
  {
    id: 'placedAt',
    header: 'Placed (UTC)',
    type: 'date',
    size: 168,
    format: formatDateTime,
    enableGrouping: false,
  },
  { id: 'customer', header: 'Customer', size: 160, enableGrouping: false },
  { id: 'city', header: 'City', size: 176, hidden: true },
  { id: 'region', header: 'Region', type: 'enum', size: 152, aggregation: 'count' },
  { id: 'channel', header: 'Channel', type: 'enum', size: 136 },
  { id: 'category', header: 'Category', type: 'enum', size: 160 },
  { id: 'product', header: 'Product', size: 216 },
  { id: 'items', header: 'Items', type: 'number', size: 96, aggregation: 'sum' },
  {
    id: 'total',
    header: 'Total',
    type: 'number',
    size: 128,
    format: (value) => money.format(value),
    aggregation: 'sum',
  },
  {
    id: 'status',
    header: 'Status',
    type: 'enum',
    size: 144,
    cell: (value) => <StatusLabel status={value} />,
  },
  {
    id: 'deliveryDays',
    header: 'Delivery time',
    type: 'number',
    size: 136,
    format: (value) => (value === null ? '' : `${oneDecimal.format(value).replace(/\.0$/, '')} days`),
    aggregation: 'mean',
  },
  {
    id: 'newCustomer',
    header: 'Customer type',
    type: 'enum',
    size: 144,
    format: (value) => (value ? 'New' : 'Returning'),
  },
];

const getOrderId = (order: Order) => order.id;
const getOrderLabel = (order: Order) => `order ${order.id}`;
const NO_ORDERS: Order[] = [];
const GRID_ROWS = 200;

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function SectionHeading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="text-xl font-semibold">
      {children}
    </h2>
  );
}

function NoOrders({ onReset, preview = false }: { onReset: () => void; preview?: boolean }) {
  return (
    <Empty className="border border-input bg-card py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Inbox aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle className="text-base font-semibold">No orders in this view</EmptyTitle>
        <EmptyDescription>
          {preview
            ? 'This is what the dashboard shows when no orders match the dates, regions and categories you chose.'
            : 'No orders match the dates, regions and categories you chose. Widen the date range or remove a filter.'}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" onClick={onReset}>
          <FilterX aria-hidden="true" />
          Reset filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}

function ActivityFeed({ list }: { list: Order[] }) {
  const latest = useMemo(() => list.slice(-10).reverse(), [list]);
  return (
    <section aria-labelledby="dash-activity" className="flex min-w-0 flex-col gap-3">
      <SectionHeading id="dash-activity">Latest activity</SectionHeading>
      {latest.length === 0 ? (
        <p className="rounded-lg border border-input bg-card p-4 text-sm text-muted-foreground">
          No activity yet. New orders show up here as they come in.
        </p>
      ) : (
        <>
          <ol className="flex flex-col divide-y divide-border rounded-lg border bg-card">
            {latest.map((order) => {
              const { icon: Icon, tone, verb } = statusMeta[order.status];
              return (
                <li key={order.id} className="flex gap-3 p-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted',
                      tone,
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5 text-sm">
                    <p>
                      <span className="font-semibold">{order.customer}</span> in {order.city} ordered{' '}
                      {order.items} × {order.product} for {money.format(order.total)}.
                    </p>
                    <p className="text-muted-foreground">
                      Order {order.id} {verb}. <span className="sr-only">Status: {order.status}. </span>
                      <time dateTime={order.placedAt}>{formatDateTime(order.placedAt)} UTC</time>
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="text-sm">
            <a href="#dash-orders">See every matching order in the table</a>
          </p>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ready view                                                          */
/* ------------------------------------------------------------------ */

function ReadyView({ filters, onReset }: { filters: Filters; onReset: () => void }) {
  const current = useMemo(() => applyFilters(orders, filters), [filters]);
  const days = filters.to - filters.from + 1;
  const previousFrom = filters.from - days;
  const previous = useMemo(
    () => (previousFrom >= 0 ? applyFilters(orders, filters, previousFrom, filters.from - 1) : null),
    [filters, previousFrom],
  );
  const gridRows = useMemo(() => current.slice(-GRID_ROWS), [current]);

  const now = useMemo(() => totalsOf(current), [current]);
  const before = useMemo(() => (previous ? totalsOf(previous) : undefined), [previous]);
  const period = `previous ${plural(days, 'day', 'days')}`;
  const rangeText = `${formatDayShort(filters.from)} to ${formatDayShort(filters.to)} 2026`;
  const compareNote = before ? rangeText : `${rangeText}. No earlier period to compare.`;

  const sparkBuckets = useMemo(() => bucketsOf(current, filters.from, filters.to, 31), [current, filters]);
  const lineBuckets = useMemo(() => bucketsOf(current, filters.from, filters.to, 92), [current, filters]);

  const charts = useMemo(() => {
    const live = current.filter((order) => order.status !== 'Cancelled');

    // Line: revenue over time, plus a 7-day average on daily data.
    const daily = lineBuckets.length === days;
    const average = daily
      ? lineBuckets.map((_, index) => {
          const window = lineBuckets.slice(Math.max(0, index - 6), index + 1);
          return Math.round(window.reduce((sum, b) => sum + b.revenue, 0) / window.length);
        })
      : [];
    const line: EChartsOption = {
      legend: { top: 0, left: 0 },
      tooltip: { trigger: 'axis', confine: true, valueFormatter: asMoney },
      xAxis: { type: 'category', data: lineBuckets.map((b) => b.label), boundaryGap: false },
      yAxis: { type: 'value', axisLabel: { formatter: asMoneyCompact } },
      series: [
        {
          name: daily ? 'Daily net revenue' : 'Weekly net revenue',
          type: 'line',
          data: lineBuckets.map((b) => b.revenue),
          symbol: daily && lineBuckets.length > 45 ? 'none' : 'circle',
          areaStyle: { opacity: 0.1 },
        },
        ...(daily
          ? [
              {
                name: '7-day average',
                type: 'line' as const,
                data: average,
                symbol: 'none',
                lineStyle: { type: 'dashed' as const, width: 2 },
              },
            ]
          : []),
      ],
    };

    // Bar: net revenue by category.
    const byCategory = CATEGORIES.map((category) => ({
      category,
      revenue: Math.round(
        live
          .filter((order) => order.category === category && order.status !== 'Refunded')
          .reduce((sum, order) => sum + order.total, 0),
      ),
    })).sort((a, b) => a.revenue - b.revenue);
    const bar: EChartsOption = {
      grid: { left: 8, right: 72, top: 8, bottom: 8, containLabel: true },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, confine: true, valueFormatter: asMoney },
      xAxis: { type: 'value', axisLabel: { formatter: asMoneyCompact } },
      yAxis: { type: 'category', data: byCategory.map((row) => row.category) },
      series: [
        {
          name: 'Net revenue',
          type: 'bar',
          data: byCategory.map((row) => row.revenue),
          barMaxWidth: 28,
          itemStyle: { borderRadius: [0, 4, 4, 0] },
          label: {
            show: true,
            position: 'right',
            formatter: (params: unknown) => asMoneyCompact((params as { value: number }).value),
          },
        },
      ],
    };

    // Donut: orders by channel.
    const byChannel = CHANNELS.map((channel) => ({
      name: channel,
      value: live.filter((order) => order.channel === channel).length,
    }));
    const channelTotal = byChannel.reduce((sum, row) => sum + row.value, 0);
    const donut: EChartsOption = {
      tooltip: { trigger: 'item', confine: true },
      legend: { bottom: 0, left: 'center' },
      series: [
        {
          name: 'Orders by channel',
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          label: { formatter: '{b}\n{d}%' },
          data: byChannel,
        },
      ],
    };

    // Heatmap: orders by weekday and hour.
    const grid = WEEKDAYS.map(() => Array.from({ length: 24 }, () => 0));
    for (const order of current) {
      const row = grid[order.weekday];
      if (row) row[order.hour] = (row[order.hour] ?? 0) + 1;
    }
    const cells = grid.flatMap((row, day) => row.map((value, hour) => [hour, day, value]));
    const peak = Math.max(1, ...cells.map((cell) => cell[2] ?? 0));
    const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));
    const heatmap: EChartsOption = {
      grid: { left: 8, right: 8, top: 8, bottom: 56, containLabel: true },
      tooltip: {
        confine: true,
        formatter: (params: unknown) => {
          const [hour, day, value] = (params as { value: [number, number, number] }).value;
          return `${WEEKDAYS[day]} ${hours[hour]}:00 to ${hours[hour]}:59<br/>${plural(value, 'order', 'orders')}`;
        },
      },
      xAxis: { type: 'category', data: hours, name: 'Hour (UTC)', nameLocation: 'middle', nameGap: 28 },
      yAxis: { type: 'category', data: [...WEEKDAYS], inverse: true },
      visualMap: {
        min: 0,
        max: peak,
        calculable: false,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        itemHeight: 160,
        text: ['More orders', 'Fewer'],
      },
      series: [{ name: 'Orders', type: 'heatmap', data: cells }],
    };

    const quarter = (row: number[], start: number) =>
      row.slice(start, start + 6).reduce((sum, v) => sum + v, 0);

    return {
      line,
      lineTable: {
        columns: daily ? ['Day', 'Net revenue (USD)', '7-day average (USD)'] : ['Week', 'Net revenue (USD)'],
        rows: lineBuckets.map((b, index) =>
          daily ? [b.label, b.revenue, average[index] ?? 0] : [b.label, b.revenue],
        ),
      },
      bar,
      barTable: {
        columns: ['Category', 'Net revenue (USD)'],
        rows: [...byCategory].reverse().map((row) => [row.category, row.revenue]),
      },
      donut,
      donutTable: {
        columns: ['Channel', 'Orders', 'Share'],
        rows: byChannel.map((row) => [
          row.name,
          row.value,
          channelTotal > 0 ? `${oneDecimal.format((row.value / channelTotal) * 100)}%` : '0%',
        ]),
      },
      heatmap,
      heatmapTable: {
        columns: ['Day', '00:00 to 05:59', '06:00 to 11:59', '12:00 to 17:59', '18:00 to 23:59'],
        rows: grid.map((row, day) => [
          WEEKDAYS[day] ?? '',
          quarter(row, 0),
          quarter(row, 6),
          quarter(row, 12),
          quarter(row, 18),
        ]),
      },
      busiest: [...byChannel].sort((a, b) => b.value - a.value)[0]?.name ?? 'none',
    };
  }, [current, lineBuckets, days]);

  if (current.length === 0) {
    return (
      <div className="flex flex-col gap-8">
        <NoOrders onReset={onReset} />
        <ActivityFeed list={NO_ORDERS} />
      </div>
    );
  }

  const sparkLabels = sparkBuckets.map((b) => b.label);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="dash-figures" className="flex flex-col gap-3">
        <SectionHeading id="dash-figures">Key figures</SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Net revenue"
            value={moneyWhole.format(now.revenue)}
            description={compareNote}
            icon={<CircleDollarSign className="size-4" />}
            trend={makeTrend(
              percentChange(now.revenue, before?.revenue),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
            )}
            sparkline={{
              data: sparkBuckets.map((b) => b.revenue),
              labels: sparkLabels,
              title: 'Net revenue trend',
            }}
          />
          <StatCard
            label="Orders"
            value={count.format(now.orders)}
            description={compareNote}
            icon={<ShoppingBag className="size-4" />}
            trend={makeTrend(
              percentChange(now.orders, before?.orders),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
            )}
            sparkline={{
              data: sparkBuckets.map((b) => b.orders),
              labels: sparkLabels,
              title: 'Orders trend',
            }}
          />
          <StatCard
            label="Average order value"
            value={money.format(averageOrder(now))}
            description="Net revenue per kept order"
            icon={<Receipt className="size-4" />}
            trend={makeTrend(
              percentChange(averageOrder(now), before ? averageOrder(before) : undefined),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
            )}
          />
          <StatCard
            label="Items sold"
            value={count.format(now.items)}
            description="Refunded and cancelled orders left out"
            icon={<Package className="size-4" />}
            trend={makeTrend(
              percentChange(now.items, before?.items),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
            )}
          />
          <StatCard
            label="New customers"
            value={count.format(now.newCustomers)}
            description={`${oneDecimal.format(now.orders > 0 ? (now.newCustomers / now.orders) * 100 : 0)}% of orders`}
            icon={<Users className="size-4" />}
            trend={makeTrend(
              percentChange(now.newCustomers, before?.newCustomers),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
            )}
          />
          <StatCard
            label="Refund rate"
            value={`${oneDecimal.format(refundRate(now))}%`}
            description={`${plural(now.refunded, 'refund', 'refunds')} on finished orders`}
            icon={<Undo2 className="size-4" />}
            trend={makeTrend(
              before ? refundRate(now) - refundRate(before) : undefined,
              (s, sign) => `${sign}${s} points`,
              period,
              0.1,
              true,
            )}
          />
          <StatCard
            label="Average delivery time"
            value={`${oneDecimal.format(averageDelivery(now))} days`}
            description={`From ${plural(now.delivered, 'delivered order', 'delivered orders')}`}
            icon={<Truck className="size-4" />}
            trend={makeTrend(
              before ? averageDelivery(now) - averageDelivery(before) : undefined,
              (s, sign) => `${sign}${s} days`,
              period,
              0.1,
              true,
            )}
          />
          <StatCard
            label="Cancelled orders"
            value={count.format(now.cancelled)}
            description="Cancelled before shipping"
            icon={<Ban className="size-4" />}
            trend={makeTrend(
              percentChange(now.cancelled, before?.cancelled),
              (s, sign) => `${sign}${s}%`,
              period,
              0.5,
              true,
            )}
          />
        </div>
      </section>

      <section aria-labelledby="dash-trends" className="flex flex-col gap-3">
        <SectionHeading id="dash-trends">Trends</SectionHeading>
        <div className="grid gap-4 lg:grid-cols-2">
          <EChart
            className="lg:col-span-2"
            title="Net revenue over time"
            description={`${lineBuckets.length === days ? 'Daily' : 'Weekly'} net revenue in US dollars, ${rangeText}.`}
            option={charts.line}
            height={300}
            table={charts.lineTable}
          />
          <EChart
            title="Net revenue by category"
            description="Kept orders only, in US dollars."
            option={charts.bar}
            height={300}
            table={charts.barTable}
          />
          <EChart
            title="Orders by channel"
            description={`Most orders came through the ${charts.busiest.toLowerCase()}.`}
            option={charts.donut}
            height={300}
            table={charts.donutTable}
          />
          <EChart
            className="lg:col-span-2"
            title="When orders are placed"
            description="Orders by day of the week and hour of the day, in UTC. Darker cells mean more orders."
            option={charts.heatmap}
            height={320}
            table={charts.heatmapTable}
          />
        </div>
      </section>

      <div className="grid gap-8 xl:grid-cols-3">
        <section aria-labelledby="dash-orders" className="flex min-w-0 flex-col gap-3 xl:col-span-2">
          <SectionHeading id="dash-orders">Recent orders</SectionHeading>
          <DataGrid
            caption={`Latest ${plural(gridRows.length, 'order', 'orders')}`}
            description={`Newest first. ${
              current.length > GRID_ROWS
                ? `The newest ${GRID_ROWS} of ${count.format(current.length)} matching orders.`
                : 'Every matching order.'
            } Group by region or status to see totals.`}
            data={gridRows}
            columns={orderColumns}
            getRowId={getOrderId}
            getRowLabel={getOrderLabel}
            initialSorting={[{ id: 'placedAt', desc: true }]}
            exportFileName="paper-and-pine-orders.csv"
            emptyTitle="No orders yet"
          />
        </section>
        <ActivityFeed list={current} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Preview views                                                       */
/* ------------------------------------------------------------------ */

const LOADING_CARDS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'];
const LOADING_CHARTS = [
  { key: 'line', label: 'Net revenue over time', wide: true },
  { key: 'bar', label: 'Net revenue by category', wide: false },
  { key: 'donut', label: 'Orders by channel', wide: false },
  { key: 'heat', label: 'When orders are placed', wide: true },
];

function LoadingView() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true">
      <p role="status" className="text-sm text-muted-foreground">
        Loading orders from the shop. This usually takes a few seconds.
      </p>
      <section aria-labelledby="dash-figures-loading" className="flex flex-col gap-3">
        <SectionHeading id="dash-figures-loading">Key figures</SectionHeading>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {LOADING_CARDS.map((key) => (
            <Card key={key} className="gap-3">
              <CardHeader className="gap-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-2/3" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="dash-trends-loading" className="flex flex-col gap-3">
        <SectionHeading id="dash-trends-loading">Trends</SectionHeading>
        <div className="grid gap-4 lg:grid-cols-2">
          {LOADING_CHARTS.map((chart) => (
            <div
              key={chart.key}
              className={cn(
                'flex flex-col gap-3 rounded-lg border bg-card p-4',
                chart.wide && 'lg:col-span-2',
              )}
            >
              <p className="text-base font-semibold">{chart.label}</p>
              <Skeleton className="h-72 w-full" />
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="dash-orders-loading" className="flex min-w-0 flex-col gap-3">
        <SectionHeading id="dash-orders-loading">Recent orders</SectionHeading>
        <DataGrid
          caption="Latest orders"
          data={NO_ORDERS}
          columns={orderColumns}
          getRowId={getOrderId}
          loading
        />
      </section>
    </div>
  );
}

function EmptyView({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col gap-8">
      <NoOrders onReset={onReset} preview />
      <section aria-labelledby="dash-orders-empty" className="flex min-w-0 flex-col gap-3">
        <SectionHeading id="dash-orders-empty">Recent orders</SectionHeading>
        <DataGrid
          caption="Latest orders"
          data={NO_ORDERS}
          columns={orderColumns}
          getRowId={getOrderId}
          emptyTitle="No orders yet"
          emptyDescription="Orders appear here as soon as customers check out."
        />
      </section>
      <ActivityFeed list={NO_ORDERS} />
    </div>
  );
}

function ErrorView({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col gap-8">
      <StatusAlert
        status="error"
        title="Could not sync orders"
        action={
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <RotateCcw aria-hidden="true" />
            Retry
          </Button>
        }
      >
        The order service did not answer within 30 seconds. Nothing was lost. Select Retry, or check the{' '}
        <a href="/templates/error">error page template</a> for a full-page version.
      </StatusAlert>
      <section aria-labelledby="dash-orders-error" className="flex min-w-0 flex-col gap-3">
        <SectionHeading id="dash-orders-error">Recent orders</SectionHeading>
        <DataGrid
          caption="Latest orders"
          data={NO_ORDERS}
          columns={orderColumns}
          getRowId={getOrderId}
          error="The order service timed out (HTTP 504). Try again in a minute."
          onRetry={onRetry}
        />
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

type View = 'data' | 'loading' | 'empty' | 'error';

const tabTriggerClass =
  'h-auto min-h-7 px-3 py-1 text-muted-foreground hover:text-foreground data-active:text-foreground';

export function DashboardApp() {
  const [range, setRange] = useState<DateRange | undefined>(DEFAULT_RANGE);
  const [regions, setRegions] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [view, setView] = useState<View>('data');

  const filters = useMemo<Filters>(
    () => ({ ...rangeToIndexes(range), regions, categories }),
    [range, regions, categories],
  );
  const matching = useMemo(() => applyFilters(orders, filters).length, [filters]);

  const resetFilters = () => {
    setRange(DEFAULT_RANGE);
    setRegions([]);
    setCategories([]);
    setView('data');
  };

  const retry = () => {
    setView('data');
    toast.success('Orders synced', {
      description: `${plural(matching, 'order', 'orders')} loaded. Last sync ${LAST_SYNC_TEXT}.`,
    });
  };

  const rangeLabel = formatDateRange(range) ?? `all ${DATA_DAYS} days`;
  const scope = [
    regions.length ? regions.join(', ') : 'all regions',
    categories.length ? categories.join(', ') : 'all categories',
  ].join('; ');

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby="dash-filters" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="dash-filters" className="text-xl font-semibold">
            Filters
          </h2>
          <p className="text-sm text-muted-foreground">Data last synced {LAST_SYNC_TEXT}</p>
        </div>
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <DateRangePicker
            label="Date range"
            value={range}
            onChange={setRange}
            presets={presets}
            minDate={MIN_DATE}
            maxDate={MAX_DATE}
            description={`Data covers ${formatDayShort(0)} to ${formatDayShort(LAST_INDEX)} 2026.`}
          />
          <MultiSelect
            label="Regions"
            options={regionOptions}
            value={regions}
            onChange={setRegions}
            description="Leave empty for all regions."
            placeholder="All regions"
            searchPlaceholder="Search regions"
          />
          <MultiSelect
            label="Categories"
            options={categoryOptions}
            value={categories}
            onChange={setCategories}
            description="Leave empty for all categories."
            placeholder="All categories"
            searchPlaceholder="Search categories"
          />
          <Button type="button" variant="outline" className="self-start xl:mt-11" onClick={resetFilters}>
            <FilterX aria-hidden="true" />
            Reset filters
          </Button>
        </div>
        <p aria-live="polite" className="text-sm">
          <span className="font-semibold">{plural(matching, 'order', 'orders')}</span> from {rangeLabel} in{' '}
          {scope}.
        </p>
      </section>

      <Tabs value={view} onValueChange={(next) => setView(next as View)} className="gap-6">
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground" id="dash-view-hint">
            Preview how the dashboard looks while data loads, when nothing matches and when the sync fails.
          </p>
          <TabsList
            aria-label="Dashboard state"
            aria-describedby="dash-view-hint"
            className="h-auto flex-wrap justify-start group-data-horizontal/tabs:h-auto"
          >
            <TabsTrigger value="data" className={tabTriggerClass}>
              Live data
            </TabsTrigger>
            <TabsTrigger value="loading" className={tabTriggerClass}>
              Loading
            </TabsTrigger>
            <TabsTrigger value="empty" className={tabTriggerClass}>
              Empty
            </TabsTrigger>
            <TabsTrigger value="error" className={tabTriggerClass}>
              Error
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="data" className="text-base">
          <ReadyView filters={filters} onReset={resetFilters} />
        </TabsContent>
        <TabsContent value="loading" className="text-base">
          <LoadingView />
        </TabsContent>
        <TabsContent value="empty" className="text-base">
          <EmptyView onReset={resetFilters} />
        </TabsContent>
        <TabsContent value="error" className="text-base">
          <ErrorView onRetry={retry} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default DashboardApp;
