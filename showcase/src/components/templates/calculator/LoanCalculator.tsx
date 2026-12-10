// Loan EMI calculator for the /templates/calculator page.
// - Labelled inputs with inline validation. Errors show once a field is edited.
// - Live results in StatCards, a yearly ECharts bar chart with a table
//   fallback, and a monthly amortization DataGrid grouped by year.
// - Share: the address bar always holds the current inputs, so a copied or
//   shared link opens the same scenario.
// - Save: up to 10 scenarios in this browser (localStorage), with load,
//   delete and undo. Blocked storage shows a warning instead of failing.
import type { EChartsOption } from 'echarts';
import {
  BookmarkPlus,
  CalendarCheck,
  Coins,
  Copy,
  FolderOpen,
  Landmark,
  Percent,
  RotateCcw,
  Share2,
  Trash,
  Wallet,
} from 'lucide-react';
import { type ChangeEvent, useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { DataGrid, type DataGridColumn } from '@/components/cp/DataGrid';
import { EChart } from '@/components/cp/EChart';
import { IconButton } from '@/components/cp/IconButton';
import { StatCard } from '@/components/cp/StatCard';
import { StatusAlert } from '@/components/cp/StatusAlert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from '@/components/ui/input-group';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { clearPaperChartColors } from '@/lib/echarts-theme';

/* ------------------------------------------------------------------ */
/* Types and constants                                                 */
/* ------------------------------------------------------------------ */

type Unit = 'years' | 'months';
type FieldName = 'amount' | 'rate' | 'tenure';

interface FormState {
  amount: string;
  rate: string;
  tenure: string;
  unit: Unit;
  /** 1 to 12. */
  startMonth: number;
  startYear: number;
}

interface Loan {
  principal: number;
  annualRate: number;
  months: number;
  startMonth: number;
  startYear: number;
}

// A type alias (not an interface), so it fits TanStack's RowData index type.
type ScheduleRow = {
  id: string;
  month: number;
  date: string;
  year: string;
  emi: number;
  principal: number;
  interest: number;
  balance: number;
};

interface YearTotal {
  year: string;
  principal: number;
  interest: number;
  balance: number;
}

interface Schedule {
  emi: number;
  totalInterest: number;
  totalPaid: number;
  firstDate: string;
  payoffDate: string;
  rows: ScheduleRow[];
  years: YearTotal[];
}

interface SavedScenario {
  id: string;
  name: string;
  form: FormState;
  savedAt: string;
}

type StorageState = 'loading' | 'ready' | 'unavailable';

const STORAGE_KEY = 'cp-loan-scenarios';
const MAX_SAVED = 10;
const AMOUNT_MIN = 10_000;
const AMOUNT_MAX = 100_000_000;
const RATE_MAX = 30;
const YEARS_MIN = 1;
const YEARS_MAX = 30;
const MONTHS_MIN = 6;
const MONTHS_MAX = 360;

// The start month is set from today's date after hydration. This fixed value
// keeps the server and the first client render identical.
const DEFAULT_FORM: FormState = {
  amount: '5000000',
  rate: '8.5',
  tenure: '20',
  unit: 'years',
  startMonth: 1,
  startYear: 2027,
};

const NO_TOUCH: Record<FieldName, boolean> = { amount: false, rate: false, tenure: false };
const ALL_TOUCHED: Record<FieldName, boolean> = { amount: true, rate: true, tenure: true };
const EMPTY_ROWS: ScheduleRow[] = [];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

interface Preset {
  label: string;
  detail: string;
  form: Pick<FormState, 'amount' | 'rate' | 'tenure' | 'unit'>;
}

// Example rates only. Real offers depend on the lender and the borrower.
const PRESETS: Preset[] = [
  {
    label: 'Home loan',
    detail: '₹50 lakh at 8.5% for 20 years',
    form: { amount: '5000000', rate: '8.5', tenure: '20', unit: 'years' },
  },
  {
    label: 'Car loan',
    detail: '₹8 lakh at 9.25% for 60 months',
    form: { amount: '800000', rate: '9.25', tenure: '60', unit: 'months' },
  },
  {
    label: 'Education loan',
    detail: '₹15 lakh at 10.5% for 7 years',
    form: { amount: '1500000', rate: '10.5', tenure: '7', unit: 'years' },
  },
  {
    label: 'Personal loan',
    detail: '₹3 lakh at 13% for 36 months',
    form: { amount: '300000', rate: '13', tenure: '36', unit: 'months' },
  },
];

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

// Fixed locale and time zone, so server and client render the same text.
const inrFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const inrCompactFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
});
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const savedAtFormat = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Whole rupees. `|| 0` turns -0 into 0 so tiny float errors never show "-₹0". */
function inr(value: number): string {
  return inrFormat.format(Math.round(value) || 0);
}

function inrCompact(value: number): string {
  return inrCompactFormat.format(value);
}

function trimNumber(value: number): string {
  return String(Number(value.toFixed(2)));
}

/** "₹50 lakh", "₹1.2 crore" or "₹75,000". */
function amountInWords(value: number): string {
  if (value >= 10_000_000) return `₹${trimNumber(value / 10_000_000)} crore`;
  if (value >= 100_000) return `₹${trimNumber(value / 100_000)} lakh`;
  return inr(value);
}

function monthLabel(isoDate: string): string {
  return monthFormat.format(new Date(`${isoDate}T00:00:00Z`));
}

function tenureText(months: number): string {
  if (months % 12 === 0) {
    const years = months / 12;
    return `${years} ${years === 1 ? 'year' : 'years'}`;
  }
  return `${months} months`;
}

function scenarioName(loan: Loan): string {
  return `${amountInWords(loan.principal)} at ${trimNumber(loan.annualRate)}% for ${tenureText(loan.months)}`;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

/** Accepts "50,00,000", "₹ 500000" or "8.5%". */
function parseDecimal(text: string): number | 'empty' | 'invalid' {
  const cleaned = text.replace(/[\s,₹%]/g, '');
  if (cleaned === '') return 'empty';
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return 'invalid';
  return Number(cleaned);
}

interface Validation {
  loan: Loan | null;
  errors: Partial<Record<FieldName, string>>;
}

function validate(form: FormState): Validation {
  const errors: Partial<Record<FieldName, string>> = {};

  const amount = parseDecimal(form.amount);
  if (amount === 'empty') errors.amount = 'Enter the loan amount.';
  else if (amount === 'invalid') errors.amount = 'Use digits only, for example 2500000 or 25,00,000.';
  else if (amount < AMOUNT_MIN || amount > AMOUNT_MAX)
    errors.amount = `Enter an amount from ${inr(AMOUNT_MIN)} to ${inr(AMOUNT_MAX)}.`;

  const rate = parseDecimal(form.rate);
  if (rate === 'empty') errors.rate = 'Enter the yearly interest rate.';
  else if (rate === 'invalid') errors.rate = 'Use a number, for example 8.5.';
  else if (rate > RATE_MAX) errors.rate = `Enter a rate from 0% to ${RATE_MAX}%.`;

  const tenure = parseDecimal(form.tenure);
  let months = 0;
  if (tenure === 'empty') errors.tenure = 'Enter how long you will repay the loan.';
  else if (tenure === 'invalid') errors.tenure = 'Use a number, for example 20.';
  else if (form.unit === 'years') {
    if (tenure < YEARS_MIN || tenure > YEARS_MAX) errors.tenure = `Enter ${YEARS_MIN} to ${YEARS_MAX} years.`;
    months = Math.round(tenure * 12);
  } else {
    if (!Number.isInteger(tenure)) errors.tenure = 'Enter whole months, for example 60.';
    else if (tenure < MONTHS_MIN || tenure > MONTHS_MAX)
      errors.tenure = `Enter ${MONTHS_MIN} to ${MONTHS_MAX} months.`;
    months = tenure;
  }

  if (Object.keys(errors).length > 0 || typeof amount !== 'number' || typeof rate !== 'number') {
    return { loan: null, errors };
  }
  return {
    loan: {
      principal: amount,
      annualRate: rate,
      months,
      startMonth: form.startMonth,
      startYear: form.startYear,
    },
    errors,
  };
}

/* ------------------------------------------------------------------ */
/* Loan maths                                                          */
/* ------------------------------------------------------------------ */

/** EMI = P x r x (1 + r)^n / ((1 + r)^n - 1), with r the monthly rate. */
function computeEmi(loan: Loan): number {
  const r = loan.annualRate / 12 / 100;
  if (r === 0) return loan.principal / loan.months;
  const growth = (1 + r) ** loan.months;
  return (loan.principal * r * growth) / (growth - 1);
}

function buildSchedule(loan: Loan): Schedule {
  const r = loan.annualRate / 12 / 100;
  const emi = computeEmi(loan);
  const rows: ScheduleRow[] = [];
  const years = new Map<string, YearTotal>();
  let balance = loan.principal;
  let totalInterest = 0;

  for (let index = 0; index < loan.months; index += 1) {
    const interest = balance * r;
    // The last payment clears whatever rounding left behind.
    const principal = index === loan.months - 1 ? balance : Math.min(emi - interest, balance);
    balance = Math.max(0, balance - principal);
    totalInterest += interest;

    const date = new Date(Date.UTC(loan.startYear, loan.startMonth - 1 + index, 1));
    const iso = date.toISOString().slice(0, 10);
    const year = String(date.getUTCFullYear());
    rows.push({
      id: `payment-${index + 1}`,
      month: index + 1,
      date: iso,
      year,
      emi: principal + interest,
      principal,
      interest,
      balance,
    });

    const total = years.get(year) ?? { year, principal: 0, interest: 0, balance: 0 };
    total.principal += principal;
    total.interest += interest;
    total.balance = balance;
    years.set(year, total);
  }

  return {
    emi,
    totalInterest,
    totalPaid: loan.principal + totalInterest,
    firstDate: rows[0]?.date ?? '',
    payoffDate: rows.at(-1)?.date ?? '',
    rows,
    years: [...years.values()],
  };
}

/* ------------------------------------------------------------------ */
/* URL and storage                                                     */
/* ------------------------------------------------------------------ */

function nextMonth(): Pick<FormState, 'startMonth' | 'startYear'> {
  const now = new Date();
  const month = now.getMonth() + 2;
  return month > 12
    ? { startMonth: 1, startYear: now.getFullYear() + 1 }
    : { startMonth: month, startYear: now.getFullYear() };
}

function startParam(form: FormState): string {
  return `${form.startYear}-${String(form.startMonth).padStart(2, '0')}`;
}

function shareUrl(form: FormState): string {
  const url = new URL(window.location.href);
  url.hash = '';
  url.search = new URLSearchParams({
    amount: form.amount.replace(/[\s,₹]/g, ''),
    rate: form.rate.replace(/[\s%]/g, ''),
    tenure: form.tenure.trim(),
    unit: form.unit,
    start: startParam(form),
  }).toString();
  return url.toString();
}

/** Reads the inputs from the query string. Missing values keep the fallback. */
function formFromSearch(search: string, fallback: FormState): FormState {
  const params = new URLSearchParams(search);
  const form = { ...fallback };
  const amount = params.get('amount');
  const rate = params.get('rate');
  const tenure = params.get('tenure');
  const unit = params.get('unit');
  const start = params.get('start')?.match(/^(\d{4})-(\d{2})$/);
  if (amount !== null) form.amount = amount.slice(0, 20);
  if (rate !== null) form.rate = rate.slice(0, 10);
  if (tenure !== null) form.tenure = tenure.slice(0, 10);
  if (unit === 'years' || unit === 'months') form.unit = unit;
  if (start) {
    const year = Number(start[1]);
    const month = Number(start[2]);
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12) {
      form.startYear = year;
      form.startMonth = month;
    }
  }
  return form;
}

function isFormState(value: unknown): value is FormState {
  if (typeof value !== 'object' || value === null) return false;
  const form = value as Record<string, unknown>;
  return (
    typeof form.amount === 'string' &&
    typeof form.rate === 'string' &&
    typeof form.tenure === 'string' &&
    (form.unit === 'years' || form.unit === 'months') &&
    typeof form.startMonth === 'number' &&
    typeof form.startYear === 'number'
  );
}

function isSavedScenario(value: unknown): value is SavedScenario {
  if (typeof value !== 'object' || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.name === 'string' &&
    typeof entry.savedAt === 'string' &&
    isFormState(entry.form)
  );
}

interface ReadResult {
  list: SavedScenario[];
  /** Set when stored data was unreadable and has been ignored. */
  notice: string | null;
}

/** Throws when the browser blocks storage. */
function readSaved(): ReadResult {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return { list: [], notice: null };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { list: [], notice: 'Earlier saved scenarios could not be read. Saving a new one replaces them.' };
  }
  if (!Array.isArray(parsed)) {
    return { list: [], notice: 'Earlier saved scenarios could not be read. Saving a new one replaces them.' };
  }
  return { list: parsed.filter(isSavedScenario).slice(0, MAX_SAVED), notice: null };
}

/** Throws when storage is blocked or full. */
function writeSaved(list: SavedScenario[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function errorReason(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ------------------------------------------------------------------ */
/* Grid and chart                                                      */
/* ------------------------------------------------------------------ */

// Module scope keeps the columns stable, as DataGrid asks.
const scheduleColumns: DataGridColumn<ScheduleRow>[] = [
  {
    id: 'month',
    header: 'Payment',
    type: 'number',
    size: 104,
    align: 'start',
    format: (value) => `No. ${value}`,
  },
  {
    id: 'date',
    header: 'Month',
    type: 'date',
    size: 120,
    pin: 'start',
    format: monthLabel,
    enableGrouping: false,
  },
  { id: 'year', header: 'Year', type: 'enum', size: 112 },
  { id: 'emi', header: 'EMI', type: 'number', size: 136, format: inr, aggregation: 'sum' },
  { id: 'principal', header: 'Principal', type: 'number', size: 136, format: inr, aggregation: 'sum' },
  { id: 'interest', header: 'Interest', type: 'number', size: 136, format: inr, aggregation: 'sum' },
  {
    id: 'balance',
    header: 'Balance after payment',
    type: 'number',
    size: 184,
    format: inr,
    aggregation: 'min',
  },
];

const chartColors = clearPaperChartColors;

function chartOption(years: YearTotal[]): EChartsOption {
  const valueFormatter = (value: unknown) => (typeof value === 'number' ? inr(value) : String(value));
  return {
    legend: { top: 0, left: 0 },
    grid: { left: 8, right: 8, top: 72, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis', confine: true, valueFormatter },
    xAxis: { type: 'category', data: years.map((year) => year.year) },
    yAxis: [
      {
        type: 'value',
        name: 'Paid in the year',
        nameGap: 16,
        axisLabel: { formatter: (value: number) => inrCompact(value) },
      },
      {
        type: 'value',
        name: 'Balance',
        nameGap: 16,
        splitLine: { show: false },
        axisLabel: { formatter: (value: number) => inrCompact(value) },
      },
    ],
    series: [
      {
        name: 'Principal',
        type: 'bar',
        stack: 'paid',
        itemStyle: { borderRadius: 0 },
        data: years.map((year) => Math.round(year.principal)),
      },
      {
        name: 'Interest',
        type: 'bar',
        stack: 'paid',
        // A stripe pattern, so the two bar parts differ by more than colour.
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          decal: {
            symbol: 'rect',
            dashArrayX: [1, 0],
            dashArrayY: [3, 5],
            rotation: -Math.PI / 4,
            color: 'rgba(255, 253, 248, 0.55)',
          },
        },
        data: years.map((year) => Math.round(year.interest)),
      },
      {
        name: 'Balance at year end',
        type: 'line',
        yAxisIndex: 1,
        color: chartColors.series[3],
        symbol: 'diamond',
        symbolSize: 8,
        data: years.map((year) => Math.round(year.balance)),
      },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function LoanCalculator() {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [touched, setTouched] = useState<Record<FieldName, boolean>>(NO_TOUCH);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<SavedScenario[]>([]);
  const [storage, setStorage] = useState<StorageState>('loading');
  const [storageNotice, setStorageNotice] = useState<string | null>(null);
  const savedRef = useRef(saved);
  savedRef.current = saved;
  const id = useId();

  // After hydration: read the shared link (if any) and the saved scenarios.
  useEffect(() => {
    const fallback = { ...DEFAULT_FORM, ...nextMonth() };
    setForm(formFromSearch(window.location.search, fallback));
    if (window.location.search) setTouched(ALL_TOUCHED);
    try {
      const result = readSaved();
      setSaved(result.list);
      setStorageNotice(result.notice);
      setStorage('ready');
    } catch {
      setStorage('unavailable');
    }
    setReady(true);
  }, []);

  const { loan, errors } = useMemo(() => validate(form), [form]);
  const deferredLoan = useDeferredValue(loan);
  const schedule = useMemo(() => (deferredLoan ? buildSchedule(deferredLoan) : null), [deferredLoan]);
  const option = useMemo(() => (schedule ? chartOption(schedule.years) : null), [schedule]);
  const chartTable = useMemo(
    () => ({
      columns: ['Year', 'Principal', 'Interest', 'Balance at year end'],
      rows: (schedule?.years ?? []).map((year) => [
        year.year,
        inr(year.principal),
        inr(year.interest),
        inr(year.balance),
      ]),
    }),
    [schedule],
  );

  // Keep the address bar in step with valid inputs, so it is always shareable.
  useEffect(() => {
    if (!ready || !loan) return;
    window.history.replaceState(window.history.state, '', shareUrl(form));
  }, [ready, loan, form]);

  const fieldIds = {
    amount: `${id}-amount`,
    rate: `${id}-rate`,
    tenure: `${id}-tenure`,
  };
  const showError = (field: FieldName) => touched[field] && Boolean(errors[field]);
  const describedBy = (field: FieldName) =>
    showError(field) ? `${fieldIds[field]}-hint ${fieldIds[field]}-error` : `${fieldIds[field]}-hint`;

  function updateField(field: FieldName) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target;
      setForm((previous) => ({ ...previous, [field]: value }));
      setTouched((previous) => (previous[field] ? previous : { ...previous, [field]: true }));
    };
  }

  function changeUnit(next: string) {
    if (next !== 'years' && next !== 'months') return;
    setForm((previous) => {
      if (previous.unit === next) return previous;
      const value = parseDecimal(previous.tenure);
      let tenure = previous.tenure;
      if (typeof value === 'number') {
        tenure = next === 'months' ? String(Math.round(value * 12)) : trimNumber(value / 12);
      }
      return { ...previous, unit: next, tenure };
    });
  }

  function applyPreset(preset: Preset) {
    setForm((previous) => ({ ...previous, ...preset.form }));
    setTouched(ALL_TOUCHED);
  }

  function resetForm() {
    setForm({ ...DEFAULT_FORM, ...nextMonth() });
    setTouched(NO_TOUCH);
    toast.info('Inputs reset to the home loan example');
  }

  async function copyLink() {
    if (!loan) return;
    const url = shareUrl(form);
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied', {
        description: 'The link opens this calculator with the same loan details.',
      });
    } catch {
      toast.error('Could not copy the link', {
        description: 'Copy it from the address bar instead. It already holds these loan details.',
      });
    }
  }

  async function shareLink() {
    if (!loan || !schedule) return;
    if (!('share' in navigator)) {
      await copyLink();
      return;
    }
    try {
      await navigator.share({
        title: 'Loan EMI estimate',
        text: `${scenarioName(loan)}: EMI of ${inr(schedule.emi)} a month.`,
        url: shareUrl(form),
      });
      toast.success('Shared');
    } catch (error) {
      // The person closed the share sheet; nothing went wrong.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      toast.error('Could not open the share sheet', { description: 'Use Copy link instead.' });
    }
  }

  function persist(next: SavedScenario[]): boolean {
    try {
      writeSaved(next);
      setSaved(next);
      setStorageNotice(null);
      return true;
    } catch (error) {
      toast.error('Could not save scenarios in this browser', { description: errorReason(error) });
      return false;
    }
  }

  function saveScenario() {
    if (!loan) return;
    const params = shareUrl(form);
    const existing = saved.find((entry) => shareUrl(entry.form) === params);
    if (existing) {
      toast.info('This scenario is already saved', { description: existing.name });
      return;
    }
    const entry: SavedScenario = {
      id: makeId(),
      name: scenarioName(loan),
      form,
      savedAt: new Date().toISOString(),
    };
    const next = [entry, ...saved].slice(0, MAX_SAVED);
    if (persist(next)) {
      const dropped = saved.length + 1 > MAX_SAVED ? ' The oldest one was removed to keep 10.' : '';
      toast.success('Scenario saved', { description: `${entry.name}.${dropped}` });
    }
  }

  function loadScenario(entry: SavedScenario) {
    setForm(entry.form);
    setTouched(ALL_TOUCHED);
    toast.success('Scenario loaded', { description: entry.name });
  }

  function deleteScenario(entry: SavedScenario) {
    const index = saved.findIndex((item) => item.id === entry.id);
    if (index === -1) return;
    if (!persist(saved.filter((item) => item.id !== entry.id))) return;
    toast('Scenario deleted', {
      description: entry.name,
      action: {
        label: 'Undo',
        onClick: () => {
          const current = savedRef.current;
          if (current.some((item) => item.id === entry.id)) return;
          const restored = [...current];
          restored.splice(Math.min(index, restored.length), 0, entry);
          if (persist(restored.slice(0, MAX_SAVED)))
            toast.success('Scenario restored', { description: entry.name });
        },
      },
    });
  }

  const amountValue = parseDecimal(form.amount);
  const amountHint =
    typeof amountValue === 'number' && !errors.amount
      ? `${inr(amountValue)} (${amountInWords(amountValue)}).`
      : `From ${amountInWords(AMOUNT_MIN)} to ${amountInWords(AMOUNT_MAX)}.`;
  const tenureHint =
    form.unit === 'years'
      ? `${YEARS_MIN} to ${YEARS_MAX} years.${loan ? ` That is ${loan.months} monthly payments.` : ''}`
      : `${MONTHS_MIN} to ${MONTHS_MAX} months.`;
  const yearOptions = Array.from({ length: 8 }, (_, offset) => form.startYear - 2 + offset);
  const errorList = (Object.keys(errors) as FieldName[]).map((field) => errors[field]);
  const interestShare = schedule ? Math.round((schedule.totalInterest / schedule.totalPaid) * 100) : 0;

  return (
    <div className="flex flex-col gap-10">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          {/* Inputs */}
          <Card>
            <CardHeader>
              <h2 id={`${id}-details`} className="font-heading text-lg font-semibold">
                Loan details
              </h2>
              <CardDescription>Results update as you type.</CardDescription>
            </CardHeader>
            <CardContent>
              <form
                aria-labelledby={`${id}-details`}
                noValidate
                className="flex flex-col gap-5"
                onSubmit={(event) => event.preventDefault()}
              >
                <FieldSet className="gap-2">
                  <FieldLegend variant="label" className="mb-0">
                    Start from an example
                  </FieldLegend>
                  <div className="flex flex-wrap gap-2">
                    {PRESETS.map((preset) => (
                      <Button
                        key={preset.label}
                        type="button"
                        variant="outline"
                        size="sm"
                        title={preset.detail}
                        onClick={() => applyPreset(preset)}
                      >
                        {preset.label}
                        <span className="sr-only">: {preset.detail}</span>
                      </Button>
                    ))}
                  </div>
                </FieldSet>

                <Field data-invalid={showError('amount') || undefined}>
                  <FieldLabel htmlFor={fieldIds.amount}>Loan amount (₹)</FieldLabel>
                  <InputGroup>
                    <InputGroupAddon aria-hidden="true">
                      <InputGroupText>₹</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      id={fieldIds.amount}
                      name="amount"
                      inputMode="decimal"
                      autoComplete="off"
                      value={form.amount}
                      onChange={updateField('amount')}
                      aria-invalid={showError('amount') || undefined}
                      aria-describedby={describedBy('amount')}
                    />
                  </InputGroup>
                  <FieldDescription id={`${fieldIds.amount}-hint`}>{amountHint}</FieldDescription>
                  {showError('amount') ? (
                    <FieldError id={`${fieldIds.amount}-error`}>{errors.amount}</FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={showError('rate') || undefined}>
                  <FieldLabel htmlFor={fieldIds.rate}>Interest rate (% a year)</FieldLabel>
                  <InputGroup>
                    <InputGroupInput
                      id={fieldIds.rate}
                      name="rate"
                      inputMode="decimal"
                      autoComplete="off"
                      value={form.rate}
                      onChange={updateField('rate')}
                      aria-invalid={showError('rate') || undefined}
                      aria-describedby={describedBy('rate')}
                    />
                    <InputGroupAddon align="inline-end" aria-hidden="true">
                      <InputGroupText>%</InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription id={`${fieldIds.rate}-hint`}>
                    0% to {RATE_MAX}%. Use the rate on your sanction letter.
                  </FieldDescription>
                  {showError('rate') ? (
                    <FieldError id={`${fieldIds.rate}-error`}>{errors.rate}</FieldError>
                  ) : null}
                </Field>

                <Field data-invalid={showError('tenure') || undefined}>
                  <FieldLabel htmlFor={fieldIds.tenure}>Loan tenure</FieldLabel>
                  <div className="flex flex-wrap items-center gap-2">
                    <InputGroup className="w-32">
                      <InputGroupInput
                        id={fieldIds.tenure}
                        name="tenure"
                        inputMode="decimal"
                        autoComplete="off"
                        value={form.tenure}
                        onChange={updateField('tenure')}
                        aria-invalid={showError('tenure') || undefined}
                        aria-describedby={describedBy('tenure')}
                      />
                    </InputGroup>
                    <ToggleGroup
                      type="single"
                      variant="outline"
                      spacing={0}
                      value={form.unit}
                      onValueChange={changeUnit}
                      aria-label="Tenure unit"
                    >
                      <ToggleGroupItem value="years">Years</ToggleGroupItem>
                      <ToggleGroupItem value="months">Months</ToggleGroupItem>
                    </ToggleGroup>
                  </div>
                  <FieldDescription id={`${fieldIds.tenure}-hint`}>{tenureHint}</FieldDescription>
                  {showError('tenure') ? (
                    <FieldError id={`${fieldIds.tenure}-error`}>{errors.tenure}</FieldError>
                  ) : null}
                </Field>

                <FieldSet className="gap-2">
                  <FieldLegend variant="label">First EMI month</FieldLegend>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex min-w-36 flex-1 flex-col gap-1.5">
                      <FieldLabel htmlFor={`${id}-start-month`} className="text-sm font-normal">
                        Month
                      </FieldLabel>
                      <NativeSelect
                        id={`${id}-start-month`}
                        className="w-full"
                        value={form.startMonth}
                        onChange={(event) =>
                          setForm((previous) => ({ ...previous, startMonth: Number(event.target.value) }))
                        }
                      >
                        {MONTH_NAMES.map((name, index) => (
                          <NativeSelectOption key={name} value={index + 1}>
                            {name}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </div>
                    <div className="flex min-w-28 flex-col gap-1.5">
                      <FieldLabel htmlFor={`${id}-start-year`} className="text-sm font-normal">
                        Year
                      </FieldLabel>
                      <NativeSelect
                        id={`${id}-start-year`}
                        className="w-full"
                        value={form.startYear}
                        onChange={(event) =>
                          setForm((previous) => ({ ...previous, startYear: Number(event.target.value) }))
                        }
                      >
                        {yearOptions.map((year) => (
                          <NativeSelectOption key={year} value={year}>
                            {year}
                          </NativeSelectOption>
                        ))}
                      </NativeSelect>
                    </div>
                  </div>
                </FieldSet>
              </form>
            </CardContent>
          </Card>

          {/* Saved scenarios */}
          <Card>
            <CardHeader>
              <h2 className="font-heading text-lg font-semibold">Saved scenarios</h2>
              <CardDescription>Kept in this browser only, up to {MAX_SAVED}.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {storageNotice ? <StatusAlert status="warning" title={storageNotice} /> : null}
              {storage === 'loading' ? (
                <div className="flex flex-col gap-2">
                  <p className="sr-only" role="status">
                    Loading saved scenarios
                  </p>
                  <Skeleton className="h-12" />
                  <Skeleton className="h-12" />
                </div>
              ) : storage === 'unavailable' ? (
                <StatusAlert status="warning" title="Saving is off in this browser">
                  Private windows and blocked site data stop this page from saving. Use Copy link to keep a
                  scenario instead.
                </StatusAlert>
              ) : saved.length === 0 ? (
                <Empty className="border border-border p-4">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <BookmarkPlus aria-hidden="true" />
                    </EmptyMedia>
                    <EmptyTitle>No saved scenarios yet</EmptyTitle>
                    <EmptyDescription>
                      Press Save scenario to keep these figures and compare them with other offers later.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {saved.map((entry) => {
                    const entryLoan = validate(entry.form).loan;
                    return (
                      <li key={entry.id} className="flex flex-wrap items-center gap-2 py-2.5">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium break-words">{entry.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {entryLoan ? `EMI ${inr(computeEmi(entryLoan))}` : 'Needs fixing'} · saved{' '}
                            {savedAtFormat.format(new Date(entry.savedAt))}
                          </p>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={() => loadScenario(entry)}>
                          <FolderOpen aria-hidden="true" />
                          Load<span className="sr-only"> {entry.name}</span>
                        </Button>
                        <IconButton
                          label={`Delete ${entry.name}`}
                          icon={<Trash className="size-4" />}
                          onClick={() => deleteScenario(entry)}
                        />
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {/* Results */}
          <section aria-labelledby={`${id}-results`} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`${id}-results`} className="font-heading text-xl font-semibold">
                Results
              </h2>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" disabled={!loan} onClick={shareLink}>
                  <Share2 aria-hidden="true" />
                  Share
                </Button>
                <Button type="button" variant="outline" disabled={!loan} onClick={copyLink}>
                  <Copy aria-hidden="true" />
                  Copy link
                </Button>
                <Button type="button" disabled={!loan || storage !== 'ready'} onClick={saveScenario}>
                  <BookmarkPlus aria-hidden="true" />
                  Save scenario
                </Button>
                <Button type="button" variant="ghost" onClick={resetForm}>
                  <RotateCcw aria-hidden="true" />
                  Reset
                </Button>
              </div>
            </div>

            {!ready ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <p className="sr-only" role="status">
                  Loading results
                </p>
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
                <Skeleton className="h-32" />
              </div>
            ) : !loan || !schedule ? (
              <StatusAlert status="warning" title="Results are paused until the loan details are fixed">
                <ul className="mt-1 list-disc ps-5">
                  {errorList.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </StatusAlert>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2" aria-live="polite">
                  <StatCard
                    label="Monthly EMI"
                    value={inr(schedule.emi)}
                    icon={<Wallet className="size-4" />}
                    description={`${loan.months} payments from ${monthLabel(schedule.firstDate)}`}
                  />
                  <StatCard
                    label="Total interest"
                    value={inr(schedule.totalInterest)}
                    icon={<Percent className="size-4" />}
                    description={`${interestShare}% of everything you repay`}
                  />
                  <StatCard
                    label="Total amount paid"
                    value={inr(schedule.totalPaid)}
                    icon={<Coins className="size-4" />}
                    description={`${inr(loan.principal)} loan plus interest`}
                  />
                  <StatCard
                    label="Loan paid off"
                    value={monthLabel(schedule.payoffDate)}
                    icon={<CalendarCheck className="size-4" />}
                    description={`After ${tenureText(loan.months)}`}
                  />
                </div>
                <StatusAlert status="info" title="These figures are estimates">
                  Lenders round the EMI and may add processing fees, insurance and taxes. Ask your lender for
                  the final repayment schedule.
                </StatusAlert>
              </>
            )}
          </section>

          {/* Chart */}
          <section aria-labelledby={`${id}-chart`} className="flex flex-col gap-3">
            <h2 id={`${id}-chart`} className="font-heading text-xl font-semibold">
              Repayment by year
            </h2>
            {ready && option ? (
              <EChart
                title="Principal and interest paid each year"
                description="Bars show what each year's EMIs paid; the striped part is interest. The line shows the balance left at year end."
                height={340}
                option={option}
                table={chartTable}
              />
            ) : (
              <div className="flex min-h-48 items-center justify-center gap-2 rounded-lg border border-border bg-card p-4 text-muted-foreground">
                <Landmark aria-hidden="true" className="size-5" />
                <p>{ready ? 'The chart appears when the loan details are valid.' : 'Loading chart'}</p>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Amortization schedule */}
      <section aria-labelledby={`${id}-schedule`} className="flex flex-col gap-3">
        <h2 id={`${id}-schedule`} className="font-heading text-xl font-semibold">
          Amortization schedule
        </h2>
        <p className="max-w-prose text-muted-foreground">
          Every EMI splits into interest on the balance and principal that lowers it. Early payments are
          mostly interest. Open a year to see its months, or export the schedule as CSV.
        </p>
        <DataGrid
          caption="Monthly repayment schedule"
          description={
            schedule && loan
              ? `${schedule.rows.length} payments for ${scenarioName(loan)}, grouped by year.`
              : undefined
          }
          data={loan && schedule ? schedule.rows : EMPTY_ROWS}
          columns={scheduleColumns}
          getRowId={(row) => row.id}
          getRowLabel={(row) => `payment ${row.month}, ${monthLabel(row.date)}`}
          loading={!ready}
          initialGrouping={['year']}
          maxHeight="36rem"
          exportFileName="loan-amortization-schedule.csv"
          emptyTitle="No schedule yet"
          emptyDescription="Fix the loan details above and the monthly schedule appears here."
        />
      </section>
    </div>
  );
}

export default LoanCalculator;
