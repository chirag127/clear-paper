// Clear Paper ECharts theme, registered as "clear-paper".
// ECharts draws on canvas or SVG and cannot read CSS variables, so the
// palette is written out here. The values match the Clear Paper shadcn
// theme (web/shadcn-theme.css). When web/echarts-theme.js is generated from
// tokens, keep this module in sync with it.
//
// Contrast notes (on the #FAF7F0 background):
// - Text and axis labels use foreground (#1A1713) or muted-foreground
//   (#4E473D), both above 4.5:1.
// - Axis lines and ticks use the input colour (#8C8373), 3.5:1, so they pass
//   the 3:1 rule for graphics.
// - Split lines use the decorative border colour (#CFC6B4). They are
//   optional helpers; the axis labels carry the values.

export const CLEAR_PAPER_THEME_NAME = 'clear-paper';

export const clearPaperChartColors = {
  background: '#FAF7F0',
  foreground: '#1A1713',
  card: '#FFFDF8',
  muted: '#F1EBDD',
  mutedForeground: '#4E473D',
  accent: '#E9E1D0',
  border: '#CFC6B4',
  input: '#8C8373',
  ring: '#1F45A8',
  primary: '#2F5FD0',
  success: '#1E6B3A',
  warning: '#8A4A00',
  destructive: '#A11D1D',
  info: '#0B5D7A',
  series: ['#2F5FD0', '#C2410C', '#15803D', '#7E22CE', '#B45309', '#0E7490'],
} as const;

const c = clearPaperChartColors;

const fontFamily =
  '"Atkinson Hyperlegible Next Variable", "Atkinson Hyperlegible Next", system-ui, sans-serif';

const axisCommon = {
  axisLine: { show: true, lineStyle: { color: c.input, width: 1 } },
  axisTick: { show: true, lineStyle: { color: c.input } },
  axisLabel: { show: true, color: c.mutedForeground, fontSize: 13 },
  splitLine: { show: true, lineStyle: { color: [c.border], type: 'dashed' } },
  splitArea: { show: false },
  nameTextStyle: { color: c.mutedForeground, fontSize: 13 },
};

export const clearPaperEChartsTheme = {
  color: [...c.series],
  backgroundColor: 'transparent',
  textStyle: { color: c.foreground, fontFamily, fontSize: 14 },
  title: {
    textStyle: { color: c.foreground, fontSize: 16, fontWeight: 600 },
    subtextStyle: { color: c.mutedForeground, fontSize: 13 },
  },
  legend: {
    textStyle: { color: c.foreground, fontSize: 13 },
    inactiveColor: c.input,
    pageTextStyle: { color: c.mutedForeground },
    pageIconColor: c.primary,
    pageIconInactiveColor: c.input,
  },
  tooltip: {
    backgroundColor: c.card,
    borderColor: c.input,
    borderWidth: 1,
    padding: [8, 12],
    textStyle: { color: c.foreground, fontSize: 13 },
    extraCssText: 'border-radius: 0.5rem; box-shadow: 0 2px 8px rgba(26, 23, 19, 0.12);',
    axisPointer: {
      lineStyle: { color: c.input, width: 1 },
      crossStyle: { color: c.input, width: 1 },
      shadowStyle: { color: 'rgba(233, 225, 208, 0.6)' },
      label: { backgroundColor: c.foreground, color: c.card },
    },
  },
  grid: { left: 8, right: 16, top: 40, bottom: 8, containLabel: true },
  categoryAxis: { ...axisCommon, splitLine: { ...axisCommon.splitLine, show: false } },
  valueAxis: { ...axisCommon, axisLine: { ...axisCommon.axisLine, show: false }, axisTick: { show: false } },
  logAxis: { ...axisCommon, axisLine: { ...axisCommon.axisLine, show: false }, axisTick: { show: false } },
  timeAxis: { ...axisCommon, splitLine: { ...axisCommon.splitLine, show: false } },
  line: {
    lineStyle: { width: 2.5 },
    symbol: 'circle',
    symbolSize: 7,
    smooth: false,
    itemStyle: { borderWidth: 2, borderColor: c.card },
  },
  bar: {
    itemStyle: { borderRadius: [4, 4, 0, 0], borderColor: c.card, borderWidth: 0 },
  },
  pie: {
    itemStyle: { borderColor: c.card, borderWidth: 2 },
    label: { color: c.foreground },
    labelLine: { lineStyle: { color: c.input } },
  },
  scatter: { symbolSize: 9, itemStyle: { borderColor: c.card, borderWidth: 1 } },
  radar: {
    axisName: { color: c.mutedForeground },
    axisLine: { lineStyle: { color: c.input } },
    splitLine: { lineStyle: { color: c.border } },
    splitArea: { show: false },
  },
  gauge: {
    axisLine: { lineStyle: { color: [[1, c.muted]] } },
    axisLabel: { color: c.mutedForeground },
    detail: { color: c.foreground },
    title: { color: c.mutedForeground },
  },
  heatmap: { itemStyle: { borderColor: c.card, borderWidth: 1 } },
  candlestick: {
    itemStyle: {
      color: c.success,
      color0: c.destructive,
      borderColor: c.success,
      borderColor0: c.destructive,
    },
  },
  visualMap: {
    textStyle: { color: c.mutedForeground },
    inRange: { color: [c.muted, c.primary] },
  },
  dataZoom: {
    textStyle: { color: c.mutedForeground },
    borderColor: c.input,
    fillerColor: 'rgba(47, 95, 208, 0.15)',
    handleStyle: { color: c.card, borderColor: c.primary },
    moveHandleStyle: { color: c.input },
    dataBackground: { lineStyle: { color: c.input }, areaStyle: { color: c.muted } },
  },
  toolbox: {
    iconStyle: { borderColor: c.mutedForeground },
    emphasis: { iconStyle: { borderColor: c.ring } },
  },
  markPoint: { label: { color: c.card } },
  emphasis: { focus: 'series' },
};

export default clearPaperEChartsTheme;
