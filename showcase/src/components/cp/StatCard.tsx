// Key figure card: label, value, a trend shown with an icon and text (never
// colour alone) and an optional sparkline drawn with EChart.
import type { EChartsOption } from 'echarts';
import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { EChart } from './EChart';

export type TrendDirection = 'up' | 'down' | 'flat';
export type TrendTone = 'positive' | 'negative' | 'neutral';

export interface StatTrend {
  direction: TrendDirection;
  /** Visible trend text, for example "+12% vs last month". */
  text: string;
  /**
   * Whether the change is good or bad. Defaults: up is positive, down is
   * negative, flat is neutral. Set it for metrics where down is good, such as
   * error rate or page load time.
   */
  tone?: TrendTone;
}

export interface StatSparkline {
  /** Data points, oldest first. */
  data: number[];
  /** Category labels for each point, used in the table fallback and tooltip. */
  labels?: string[];
  /** Accessible chart title. Defaults to "<label> trend". */
  title?: string;
}

export interface StatCardProps {
  label: string;
  value: string;
  trend?: StatTrend;
  /** Short context line under the value, for example "Last 30 days". */
  description?: string;
  /** Optional decorative icon shown next to the label. */
  icon?: ReactNode;
  sparkline?: StatSparkline;
  className?: string;
}

const directionIcon: Record<TrendDirection, LucideIcon> = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: ArrowRight,
};

const directionWord: Record<TrendDirection, string> = {
  up: 'Up',
  down: 'Down',
  flat: 'No change',
};

const defaultTone: Record<TrendDirection, TrendTone> = {
  up: 'positive',
  down: 'negative',
  flat: 'neutral',
};

const toneClass: Record<TrendTone, string> = {
  positive: 'text-success',
  negative: 'text-destructive',
  neutral: 'text-muted-foreground',
};

function sparklineOption(data: number[], labels: string[]): EChartsOption {
  return {
    grid: { left: 2, right: 2, top: 4, bottom: 4 },
    tooltip: { trigger: 'axis', confine: true },
    xAxis: { type: 'category', data: labels, show: false, boundaryGap: false },
    yAxis: { type: 'value', show: false, scale: true },
    series: [
      {
        type: 'line',
        data,
        smooth: false,
        symbol: 'none',
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.12 },
      },
    ],
  };
}

export function StatCard({ label, value, trend, description, icon, sparkline, className }: StatCardProps) {
  const TrendIcon = trend ? directionIcon[trend.direction] : null;
  const tone = trend ? (trend.tone ?? defaultTone[trend.direction]) : 'neutral';
  const labels = sparkline
    ? (sparkline.labels ?? sparkline.data.map((_, index) => `Point ${index + 1}`))
    : [];

  return (
    <Card className={cn('gap-3', className)}>
      <CardHeader className="gap-1">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          {icon ? (
            <span aria-hidden="true" className="inline-flex text-foreground">
              {icon}
            </span>
          ) : null}
          <span>{label}</span>
        </CardTitle>
        <p className="font-heading text-3xl leading-tight font-semibold text-card-foreground tabular-nums">
          {value}
        </p>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      {trend || sparkline ? (
        <CardContent className="flex flex-col gap-2">
          {trend && TrendIcon ? (
            <p className={cn('flex items-center gap-1.5 text-sm font-medium', toneClass[tone])}>
              <TrendIcon aria-hidden="true" className="size-4 shrink-0" />
              <span className="sr-only">{directionWord[trend.direction]}: </span>
              <span>{trend.text}</span>
            </p>
          ) : null}
          {sparkline && sparkline.data.length > 1 ? (
            <EChart
              title={sparkline.title ?? `${label} trend`}
              height={64}
              option={sparklineOption(sparkline.data, labels)}
              table={{
                columns: ['Period', label],
                rows: sparkline.data.map((point, index) => [labels[index] ?? `Point ${index + 1}`, point]),
              }}
            />
          ) : null}
        </CardContent>
      ) : null}
    </Card>
  );
}

export default StatCard;
