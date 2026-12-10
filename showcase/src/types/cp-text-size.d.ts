// Global API set by public/cp-init.js before first paint.
export type CpTextSize = '100' | '112.5' | '125' | '137.5' | '150';

declare global {
  interface Window {
    cpTextSize?: {
      sizes: CpTextSize[];
      get: () => CpTextSize;
      set: (size: CpTextSize) => CpTextSize;
    };
  }
}
