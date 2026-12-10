// WCAG 2.x relative luminance and contrast ratio.
const HEX = /^#[0-9a-fA-F]{6}$/;

export type Hex = string;

export function assertHex(hex: unknown, label = 'colour'): Hex {
  if (typeof hex !== 'string' || !HEX.test(hex)) throw new Error(`${label} must be #RRGGBB, got ${JSON.stringify(hex)}`);
  return hex;
}

export function rgb(hex: Hex): [number, number, number] {
  assertHex(hex);
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return [r ?? 0, g ?? 0, b ?? 0];
}

export function luminance(hex: Hex): number {
  const [r, g, b] = rgb(hex).map(v => v / 255).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

export function ratio(a: Hex, b: Hex): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Blends `fg` at `alpha` (0..1) over an opaque `bg`, like a translucent fill on a page.
export function mix(fg: Hex, alpha: number, bg: Hex): Hex {
  const f = rgb(fg);
  const b = rgb(bg);
  return `#${f.map((v, i) => Math.round(v * alpha + (b[i] ?? 0) * (1 - alpha)).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

// Ratios are truncated, not rounded, so 6.996 never displays as 7.00.
export function formatRatio(r: number): string {
  return `${(Math.floor(r * 100) / 100).toFixed(2)}:1`;
}
