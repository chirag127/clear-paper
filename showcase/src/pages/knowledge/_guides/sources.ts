// Types and source-link helpers for the knowledge base guides.
// Files and folders that start with "_" are not routes in Astro.

export interface Source {
  label: string;
  href: string;
}

export interface Guide {
  /** Two short sentences. Also used as the page description and on cards. */
  summary: string;
  /** The rule in one sentence, with its WCAG level when there is one. */
  rule: string;
  /** What to know. Text in backticks renders as code. */
  points: string[];
  /** How Clear Paper applies it. Text in backticks renders as code. */
  apply: string[];
  sources: Source[];
}

/** Guides keyed by the node href, for example "/knowledge/color/palette/surfaces/canvas". */
export type GuideMap = Record<string, Guide>;

export const wcag = (slug: string, label: string): Source => ({
  label: `WCAG 2.2 Understanding: ${label}`,
  href: `https://www.w3.org/WAI/WCAG22/Understanding/${slug}.html`,
});

export const apg = (path: string, label: string): Source => ({
  label: `ARIA Authoring Practices Guide: ${label}`,
  href: `https://www.w3.org/WAI/ARIA/apg/${path}/`,
});

export const wai = (path: string, label: string): Source => ({
  label: `W3C WAI tutorial: ${label}`,
  href: `https://www.w3.org/WAI/tutorials/${path}/`,
});

export const mdn = (path: string, label: string): Source => ({
  label: `MDN: ${label}`,
  href: `https://developer.mozilla.org/en-US/docs/${path}`,
});

export const govuk = (path: string, label: string): Source => ({
  label: `GOV.UK Design System: ${label}`,
  href: `https://design-system.service.gov.uk/${path}/`,
});

export const nng = (slug: string, label: string): Source => ({
  label: `Nielsen Norman Group: ${label}`,
  href: `https://www.nngroup.com/articles/${slug}/`,
});

export const webaim = (path: string, label: string): Source => ({
  label: `WebAIM: ${label}`,
  href: `https://webaim.org/${path}/`,
});

export const radix = (slug: string, label: string): Source => ({
  label: `Radix Primitives: ${label}`,
  href: `https://www.radix-ui.com/primitives/docs/components/${slug}`,
});

export const butterick = (slug: string, label: string): Source => ({
  label: `Practical Typography: ${label}`,
  href: `https://practicaltypography.com/${slug}.html`,
});

export const echarts = (anchor: string, label: string): Source => ({
  label: `Apache ECharts option reference: ${label}`,
  href: `https://echarts.apache.org/en/option.html#${anchor}`,
});

export const colorsDoc: Source = { label: 'Clear Paper docs: Colors', href: '/docs/theme/colors/' };
export const installDoc: Source = {
  label: 'Clear Paper docs: Install',
  href: '/docs/getting-started/install/',
};
export const brailleFont: Source = {
  label: 'Braille Institute: Atkinson Hyperlegible font',
  href: 'https://www.brailleinstitute.org/freefont/',
};
export const okabeIto: Source = {
  label: 'Okabe and Ito: Color Universal Design',
  href: 'https://jfly.uni-koeln.de/color/',
};
export const colorBrewer: Source = {
  label: 'ColorBrewer: color advice for maps',
  href: 'https://colorbrewer2.org/',
};
