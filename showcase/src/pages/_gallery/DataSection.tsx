// Charts and data: DataGrid (all features and states), EChart and StatCard.
import type { EChartsOption } from 'echarts';
import { GaugeIcon, ListChecksIcon, TimerIcon, TriangleAlertIcon } from 'lucide-react';
import { useState } from 'react';
import { DataGrid, type DataGridColumn } from '@/components/cp/DataGrid';
import { EChart } from '@/components/cp/EChart';
import { StatCard } from '@/components/cp/StatCard';
import { Button } from '@/components/ui/button';
import { ExampleGrid, GalleryExample } from './GalleryExample';

interface AuditRow {
  id: string;
  route: string;
  section: string;
  checks: number;
  issues: number;
  status: string;
  score: number;
  lastRun: string;
}

const sections = ['Gallery', 'Templates', 'Knowledge', 'Docs', 'Blog'] as const;
const topics = [
  'contrast',
  'focus-order',
  'target-size',
  'line-length',
  'headings',
  'forms',
  'tables',
  'charts',
  'dialogs',
  'menus',
  'carousels',
  'breadcrumbs',
];

// 600 deterministic rows, so the grid virtualizes and server and client match.
const auditRows: AuditRow[] = Array.from({ length: 600 }, (_, index) => {
  const section = sections[index % sections.length];
  const topic = topics[(index * 7) % topics.length];
  const issues = (index * 13) % 9 === 0 ? (index % 4) + 1 : (index * 5) % 17 === 0 ? 1 : 0;
  const status = issues === 0 ? 'Pass' : issues === 1 ? 'Warning' : 'Fail';
  const day = 1 + (index % 28);
  return {
    id: `run-${String(index + 1).padStart(4, '0')}`,
    route: `/${section.toLowerCase()}/${topic}-${Math.floor(index / 12) + 1}`,
    section,
    checks: 40 + ((index * 37) % 260),
    issues,
    status,
    score: Math.max(62, 100 - issues * 9 - (index % 3)),
    lastRun: `2026-11-${String(day).padStart(2, '0')}`,
  };
});

const columns: DataGridColumn<AuditRow>[] = [
  { id: 'route', header: 'Route', type: 'text', size: 260, pin: 'start', enableGrouping: false },
  { id: 'section', header: 'Section', type: 'enum', size: 140, aggregation: 'count' },
  { id: 'status', header: 'Status', type: 'enum', size: 130 },
  { id: 'checks', header: 'Checks', type: 'number', size: 110, align: 'end', aggregation: 'sum' },
  { id: 'issues', header: 'Issues', type: 'number', size: 100, align: 'end', aggregation: 'sum' },
  {
    id: 'score',
    header: 'Score',
    type: 'number',
    size: 100,
    align: 'end',
    aggregation: 'mean',
    format: (value) => `${Math.round(value)}%`,
  },
  { id: 'lastRun', header: 'Last run', type: 'date', size: 140 },
];

const smallRows = auditRows.slice(0, 8);

const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const passRate = [91, 93, 94, 96, 97, 98];
const issuesFound = [41, 33, 28, 19, 12, 7];

const lineOption: EChartsOption = {
  grid: { left: 48, right: 16, top: 40, bottom: 32 },
  tooltip: { trigger: 'axis' },
  legend: { top: 0 },
  xAxis: { type: 'category', data: months },
  yAxis: { type: 'value', min: 85, max: 100, axisLabel: { formatter: '{value}%' } },
  series: [
    {
      name: 'Pass rate',
      type: 'line',
      data: passRate,
      symbolSize: 8,
      label: { show: true, formatter: '{c}%' },
    },
  ],
};

const barOption: EChartsOption = {
  grid: { left: 48, right: 16, top: 40, bottom: 32 },
  tooltip: { trigger: 'axis' },
  legend: { top: 0 },
  xAxis: { type: 'category', data: sections as unknown as string[] },
  yAxis: { type: 'value' },
  series: [
    { name: 'Pages', type: 'bar', data: [96, 13, 140, 24, 18], label: { show: true, position: 'top' } },
    { name: 'Issues', type: 'bar', data: [0, 3, 4, 1, 0], label: { show: true, position: 'top' } },
  ],
};

const gridCode = `
const columns: DataGridColumn<AuditRow>[] = [
  { id: 'route', header: 'Route', type: 'text', pin: 'start' },
  { id: 'section', header: 'Section', type: 'enum', aggregation: 'count' },
  { id: 'checks', header: 'Checks', type: 'number', align: 'end', aggregation: 'sum' },
  { id: 'lastRun', header: 'Last run', type: 'date' },
];

<DataGrid
  caption="Accessibility audit runs"
  data={auditRows}          // 600 rows, virtualized
  columns={columns}
  getRowId={(row) => row.id}
  getRowLabel={(row) => row.route}
  initialSorting={[{ id: 'issues', desc: true }]}
  exportFileName="audit-runs"
/>
`;

const statesCode = `
<DataGrid caption="Loading" data={[]} columns={columns} getRowId={(r) => r.id} loading />
<DataGrid caption="Error" data={[]} columns={columns} getRowId={(r) => r.id}
  error="The audit service did not answer." onRetry={retry} />
<DataGrid caption="Empty" data={[]} columns={columns} getRowId={(r) => r.id}
  emptyTitle="No audit runs yet" emptyDescription="Runs appear after the first scheduled audit." />
<DataGrid caption="Grouped" data={rows} columns={columns} getRowId={(r) => r.id} initialGrouping={['section']} />
`;

const chartCode = `
<EChart
  title="Pass rate by month"
  description="Share of checks that passed, July to December 2026."
  option={{ xAxis: { type: 'category', data: months }, yAxis: { type: 'value' },
            series: [{ name: 'Pass rate', type: 'line', data: passRate }] }}
  height={280}
  table={{ columns: ['Month', 'Pass rate (%)'], rows: months.map((m, i) => [m, passRate[i]]) }}
/>
`;

const statCode = `
<StatCard
  label="Pass rate"
  value="98%"
  description="December 2026"
  icon={<GaugeIcon />}
  trend={{ direction: 'up', text: '+1 point vs November' }}
  sparkline={{ data: passRate, labels: months }}
/>
<StatCard label="Open issues" value="7" trend={{ direction: 'down', text: '-5 vs November', tone: 'positive' }} />
`;

export default function DataSection() {
  const [errorAttempt, setErrorAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);

  const retry = () => {
    setRetrying(true);
    window.setTimeout(() => {
      setRetrying(false);
      setErrorAttempt((value) => value + 1);
    }, 1200);
  };

  return (
    <ExampleGrid>
      <GalleryExample
        id="ex-data-grid"
        title="DataGrid"
        description="600 audit runs. Sort by any column (Shift for more columns), search, filter per column, hide and pin columns, group with totals, select rows with Shift ranges, and export CSV. Rows are virtualized."
        states={[
          'Sorting',
          'Filters',
          'Visibility',
          'Pinning',
          'Grouping',
          'Selection',
          'Virtualized',
          'CSV export',
        ]}
        code={gridCode}
        demoClassName="p-2 sm:p-4"
      >
        <DataGrid
          caption="Accessibility audit runs"
          description="Every route checked in November 2026."
          data={auditRows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.route}
          initialSorting={[{ id: 'issues', desc: true }]}
          exportFileName="audit-runs"
          maxHeight="28rem"
        />
      </GalleryExample>

      <GalleryExample
        id="ex-data-grid-states"
        title="DataGrid states"
        description="Loading, error with retry, empty and grouped states of the same grid."
        states={['Loading', 'Error', 'Empty', 'Grouped']}
        code={statesCode}
        demoClassName="p-2 sm:p-4"
      >
        <DataGrid
          caption="Audit runs (loading)"
          data={[] as AuditRow[]}
          columns={columns}
          getRowId={(row) => row.id}
          loading
          enableSelection={false}
          maxHeight="16rem"
        />
        <DataGrid
          caption="Audit runs (error)"
          data={[] as AuditRow[]}
          columns={columns}
          getRowId={(row) => row.id}
          loading={retrying}
          error={retrying ? null : `The audit service did not answer (attempt ${errorAttempt + 1}).`}
          onRetry={retry}
          enableSelection={false}
          maxHeight="16rem"
        />
        <DataGrid
          caption="Audit runs (empty)"
          data={[] as AuditRow[]}
          columns={columns}
          getRowId={(row) => row.id}
          emptyTitle="No audit runs yet"
          emptyDescription="Runs appear here after the first scheduled audit on Monday."
          enableSelection={false}
          maxHeight="16rem"
        />
        <DataGrid
          caption="Audit runs grouped by section"
          data={smallRows}
          columns={columns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => row.route}
          initialGrouping={['section']}
          maxHeight="24rem"
        />
      </GalleryExample>

      <GalleryExample
        id="ex-echart"
        title="EChart"
        description="ECharts with the clear-paper theme. Each chart has a visible title, a summary, and its data as a real table in a Collapsible. A skeleton shows while echarts loads; a load failure shows an error with Try again. Animation is off under reduced motion."
        states={['Loading', 'Line', 'Bar', 'Table fallback', 'Error with retry']}
        code={chartCode}
      >
        <div className="grid gap-4 xl:grid-cols-2">
          <EChart
            title="Pass rate by month"
            description="Share of checks that passed, July to December 2026. It rose from 91% to 98%."
            option={lineOption}
            height={280}
            table={{
              columns: ['Month', 'Pass rate (%)'],
              rows: months.map((month, i) => [month, passRate[i]]),
            }}
          />
          <EChart
            title="Pages and issues by section"
            description="Knowledge has the most pages and the most open issues."
            option={barOption}
            height={280}
            table={{
              columns: ['Section', 'Pages', 'Issues'],
              rows: [
                ['Gallery', 96, 0],
                ['Templates', 13, 3],
                ['Knowledge', 140, 4],
                ['Docs', 24, 1],
                ['Blog', 18, 0],
              ],
            }}
          />
          <EChart
            title="Issues found per month"
            description="Open issues fell from 41 to 7. The table is open by default here."
            option={{
              grid: { left: 48, right: 16, top: 24, bottom: 32 },
              tooltip: { trigger: 'axis' },
              xAxis: { type: 'category', data: months },
              yAxis: { type: 'value' },
              series: [
                { name: 'Issues', type: 'bar', data: issuesFound, label: { show: true, position: 'top' } },
              ],
            }}
            height={240}
            renderer="svg"
            tableOpen
            table={{ columns: ['Month', 'Issues'], rows: months.map((month, i) => [month, issuesFound[i]]) }}
          />
          <EChart
            title="Audit history (no data yet)"
            description="An empty table fallback for a new site."
            option={{ xAxis: { type: 'category', data: [] }, yAxis: { type: 'value' }, series: [] }}
            height={200}
            table={{ columns: ['Month', 'Checks'], rows: [] }}
          />
        </div>
      </GalleryExample>

      <GalleryExample
        id="ex-stat-card"
        title="StatCard"
        description="A key figure with a trend shown by an arrow icon and text, never colour alone, and an optional sparkline."
        states={['Up, positive', 'Down, positive', 'Down, negative', 'Flat', 'Sparkline']}
        code={statCode}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Pass rate"
            value="98%"
            description="December 2026"
            icon={<GaugeIcon className="size-4" />}
            trend={{ direction: 'up', text: '+1 point vs November' }}
            sparkline={{ data: passRate, labels: months }}
          />
          <StatCard
            label="Open issues"
            value="7"
            description="Across 140 routes"
            icon={<TriangleAlertIcon className="size-4" />}
            trend={{ direction: 'down', text: '-5 vs November', tone: 'positive' }}
            sparkline={{ data: issuesFound, labels: months }}
          />
          <StatCard
            label="Checks per run"
            value="2,318"
            description="Average of the last 4 runs"
            icon={<ListChecksIcon className="size-4" />}
            trend={{ direction: 'down', text: '-2% after removing duplicates' }}
          />
          <StatCard
            label="Audit time"
            value="3 min 12 s"
            description="Both widths, all routes"
            icon={<TimerIcon className="size-4" />}
            trend={{ direction: 'flat', text: 'Same as last week' }}
          />
        </div>
        <Button variant="link" asChild className="self-start px-0">
          <a href="/templates/dashboard">See stat cards in the dashboard template</a>
        </Button>
      </GalleryExample>
    </ExampleGrid>
  );
}
