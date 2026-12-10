// Sample sales data for the dashboard template: Paper & Pine, a fictional
// online stationery shop. Rows come from a fixed seed, so the server and the
// browser build the same orders, and every figure on the page is computed
// from them. Dates are calendar days in UTC.

export const REGIONS = [
  'North America',
  'Europe',
  'United Kingdom',
  'Asia Pacific',
  'Latin America',
] as const;
export type Region = (typeof REGIONS)[number];

export const CHANNELS = ['Web store', 'Mobile app', 'Marketplace', 'Wholesale'] as const;
export type Channel = (typeof CHANNELS)[number];

export const CATEGORIES = [
  'Notebooks',
  'Pens and ink',
  'Planners',
  'Art supplies',
  'Desk accessories',
  'Gift sets',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATUSES = ['Processing', 'Shipped', 'Delivered', 'Refunded', 'Cancelled'] as const;
export type OrderStatus = (typeof STATUSES)[number];

export interface Order {
  id: string;
  /** ISO time in UTC, for example 2026-12-08T14:05:00Z. */
  placedAt: string;
  /** Days since the first day of data (0 to DATA_DAYS - 1). */
  dayIndex: number;
  /** 0 is Monday, 6 is Sunday. */
  weekday: number;
  /** Hour of the day in UTC, 0 to 23. */
  hour: number;
  customer: string;
  city: string;
  region: Region;
  channel: Channel;
  category: Category;
  product: string;
  items: number;
  /** Order total in US dollars. */
  total: number;
  status: OrderStatus;
  /** Days from order to delivery. Only set for delivered orders. */
  deliveryDays: number | null;
  newCustomer: boolean;
}

export const DAY_MS = 86_400_000;
export const DATA_DAYS = 180;
export const LAST_INDEX = DATA_DAYS - 1;
const END_UTC = Date.UTC(2026, 11, 8);
export const START_UTC = END_UTC - LAST_INDEX * DAY_MS;

/** Time of the last data sync shown in the page text. */
export const LAST_SYNC_TEXT = '8 Dec 2026, 18:00 UTC';

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/* Date helpers. Text is built by hand, so server and browser always match. */

function utcFromIndex(index: number): Date {
  return new Date(START_UTC + index * DAY_MS);
}

/** "8 Dec 2026" */
export function formatDayIndex(index: number): string {
  const date = utcFromIndex(index);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** "8 Dec" */
export function formatDayShort(index: number): string {
  const date = utcFromIndex(index);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

/** "8 Dec 2026, 14:05" from an ISO string. */
export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const hh = String(date.getUTCHours()).padStart(2, '0');
  const mm = String(date.getUTCMinutes()).padStart(2, '0');
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}, ${hh}:${mm}`;
}

/** Day index for a calendar day picked in the browser (local date parts). */
export function indexFromLocalDate(date: Date): number {
  return Math.round((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - START_UTC) / DAY_MS);
}

/** Local Date for a day index, for the date picker. */
export function localDateFromIndex(index: number): Date {
  const date = utcFromIndex(index);
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/* Seeded generator */

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rand: () => number, items: readonly T[]): T {
  return items[Math.floor(rand() * items.length) % items.length] as T;
}

function weighted<T>(rand: () => number, items: readonly (readonly [T, number])[]): T {
  const total = items.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = rand() * total;
  for (const [item, weight] of items) {
    roll -= weight;
    if (roll <= 0) return item;
  }
  return (items[items.length - 1] as readonly [T, number])[0];
}

const PRODUCTS: Record<Category, readonly (readonly [string, number])[]> = {
  Notebooks: [
    ['A5 dot grid notebook', 18],
    ['Lay-flat sketchbook', 24],
    ['Pocket field notes, 3 pack', 12],
  ],
  'Pens and ink': [
    ['Fountain pen, fine nib', 42],
    ['Bottled ink, 50 ml', 14],
    ['Gel pen set of 10', 16],
  ],
  Planners: [
    ['2027 weekly planner', 32],
    ['Undated daily planner', 28],
  ],
  'Art supplies': [
    ['Watercolour set of 24', 38],
    ['Graphite pencil set', 19],
  ],
  'Desk accessories': [
    ['Walnut pen tray', 35],
    ['Brass bookmark', 9],
    ['Felt desk pad', 29],
  ],
  'Gift sets': [
    ["Writer's gift box", 64],
    ['Calligraphy starter kit', 48],
  ],
};

const CITIES: Record<Region, readonly string[]> = {
  'North America': ['Toronto, Canada', 'Chicago, USA', 'Seattle, USA', 'Austin, USA', 'Montreal, Canada'],
  Europe: ['Lyon, France', 'Berlin, Germany', 'Utrecht, Netherlands', 'Milan, Italy', 'Valencia, Spain'],
  'United Kingdom': ['Leeds', 'Bristol', 'Edinburgh', 'Cardiff', 'London'],
  'Asia Pacific': [
    'Melbourne, Australia',
    'Osaka, Japan',
    'Auckland, New Zealand',
    'Singapore',
    'Pune, India',
  ],
  'Latin America': [
    'Mexico City, Mexico',
    'Bogotá, Colombia',
    'Santiago, Chile',
    'São Paulo, Brazil',
    'Lima, Peru',
  ],
};

/** Typical shipping days per region, before handling time. */
const SHIPPING_DAYS: Record<Region, number> = {
  'North America': 3,
  Europe: 4,
  'United Kingdom': 2,
  'Asia Pacific': 6,
  'Latin America': 7,
};

const FIRST_NAMES = [
  'Amara',
  'Ben',
  'Chloe',
  'Diego',
  'Elif',
  'Farah',
  'Gus',
  'Hana',
  'Ivan',
  'Jade',
  'Kofi',
  'Lena',
  'Mateo',
  'Nina',
  'Omar',
  'Priya',
  'Quinn',
  'Rosa',
  'Sam',
  'Tomas',
  'Uma',
  'Viktor',
  'Wen',
  'Yara',
  'Zoe',
] as const;
const LAST_INITIALS = 'ABCDEFGHJKLMNPRSTVWY'.split('');

const REGION_WEIGHTS = [
  ['North America', 34],
  ['Europe', 24],
  ['United Kingdom', 18],
  ['Asia Pacific', 16],
  ['Latin America', 8],
] as const satisfies readonly (readonly [Region, number])[];

const CHANNEL_WEIGHTS = [
  ['Web store', 48],
  ['Mobile app', 27],
  ['Marketplace', 18],
  ['Wholesale', 7],
] as const satisfies readonly (readonly [Channel, number])[];

/** Orders peak at lunch and in the evening (UTC, all regions mixed). */
const HOUR_WEIGHTS = [
  2, 1, 1, 1, 1, 2, 3, 5, 7, 8, 9, 10, 11, 10, 9, 9, 10, 11, 12, 13, 12, 9, 6, 4,
] as const;
const HOURS = HOUR_WEIGHTS.map((weight, hour) => [hour, weight] as const);

const WEEKDAY_FACTOR = [0.92, 0.95, 0.97, 1, 1.08, 1.18, 1.1] as const;

function categoryWeights(month: number): readonly (readonly [Category, number])[] {
  const holiday = month >= 10;
  return [
    ['Notebooks', 26],
    ['Pens and ink', 22],
    ['Planners', holiday ? 24 : 14],
    ['Art supplies', 14],
    ['Desk accessories', 12],
    ['Gift sets', holiday ? 20 : 8],
  ];
}

function seasonFactor(month: number, day: number): number {
  if (month === 10 && day === 27) return 3.1; // Black Friday
  if (month === 10 && day === 28) return 2;
  if (month === 10 && day === 29) return 1.7;
  if (month === 10 && day === 30) return 2.4; // Cyber Monday
  if (month === 11) return 1.35;
  if (month === 8 && day <= 14) return 1.25; // Back to school
  return 1;
}

function buildOrders(): Order[] {
  const rand = mulberry32(20261208);
  const result: Order[] = [];
  let serial = 10000;

  for (let dayIndex = 0; dayIndex < DATA_DAYS; dayIndex += 1) {
    const date = utcFromIndex(dayIndex);
    const weekday = (date.getUTCDay() + 6) % 7;
    const month = date.getUTCMonth();
    const growth = 1 + (dayIndex / DATA_DAYS) * 0.25;
    const volume = Math.round(
      24 *
        (WEEKDAY_FACTOR[weekday] ?? 1) *
        growth *
        seasonFactor(month, date.getUTCDate()) *
        (0.85 + rand() * 0.3),
    );
    const age = LAST_INDEX - dayIndex;

    const times = Array.from({ length: volume }, () => ({
      hour: weighted(rand, HOURS),
      minute: Math.floor(rand() * 60),
    })).sort((a, b) => a.hour - b.hour || a.minute - b.minute);

    for (const { hour, minute } of times) {
      serial += 1;
      const region = weighted(rand, REGION_WEIGHTS);
      const channel = weighted(rand, CHANNEL_WEIGHTS);
      const category = weighted(rand, categoryWeights(month));
      const [product, price] = pick(rand, PRODUCTS[category]);
      const wholesale = channel === 'Wholesale';
      const items = wholesale
        ? 6 + Math.floor(rand() * 19)
        : weighted(rand, [
            [1, 55],
            [2, 28],
            [3, 12],
            [4, 5],
          ] as const);
      const total = Math.round(price * items * (wholesale ? 0.7 : 1) * 100) / 100;
      const shipping = SHIPPING_DAYS[region] + Math.floor(rand() * 3) + (wholesale ? 1 : 0);

      let status: OrderStatus;
      const roll = rand();
      if (roll < 0.02) status = 'Cancelled';
      else if (age === 0) status = 'Processing';
      else if (age === 1) status = roll < 0.5 ? 'Processing' : 'Shipped';
      else if (shipping > age) status = 'Shipped';
      else if (roll < 0.06) status = 'Refunded';
      else status = 'Delivered';

      const placed = new Date(START_UTC + dayIndex * DAY_MS + hour * 3_600_000 + minute * 60_000);
      result.push({
        id: `PP-${serial}`,
        placedAt: placed.toISOString().replace('.000Z', 'Z'),
        dayIndex,
        weekday,
        hour,
        customer: `${pick(rand, FIRST_NAMES)} ${pick(rand, LAST_INITIALS)}.`,
        city: pick(rand, CITIES[region]),
        region,
        channel,
        category,
        product,
        items,
        total,
        status,
        deliveryDays: status === 'Delivered' ? shipping : null,
        newCustomer: rand() < (wholesale ? 0.1 : 0.32),
      });
    }
  }
  return result;
}

/** All orders, oldest first. */
export const orders: Order[] = buildOrders();
