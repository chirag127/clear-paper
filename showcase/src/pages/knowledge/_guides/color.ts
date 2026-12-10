import { colorBrewer, colorsDoc, echarts, type GuideMap, mdn, okabeIto, wcag, webaim } from './sources';

const base = '/knowledge/color';

export const colorGuides: GuideMap = {
  [`${base}/palette/surfaces/canvas`]: {
    summary:
      'The canvas is the page background, a warm off-white (#FAF7F0). It cuts glare compared with pure white and keeps text crisp.',
    rule: 'Use `--background` for the page. Every text colour must reach 4.5:1 on it.',
    points: [
      'Pure white at full brightness causes glare for many readers with light sensitivity.',
      'A warm tint keeps contrast high: body text is still 16.69:1 on the canvas.',
      'Very dark or saturated backgrounds are avoided, because Clear Paper is light only.',
    ],
    apply: [
      'BaseLayout sets `bg-background text-foreground` on the body.',
      'The html element declares `color-scheme: light`, so form controls and scrollbars stay light too.',
    ],
    sources: [colorsDoc, wcag('contrast-minimum', 'Contrast (Minimum)')],
  },
  [`${base}/palette/surfaces/card`]: {
    summary:
      'Cards and popovers sit one step lighter than the canvas (#FFFDF8). The small lift groups content without heavy borders.',
    rule: 'Use `--card` for raised surfaces, and give them a visible edge when the edge has meaning.',
    points: [
      'The difference between canvas and card is too small to see alone, so cards add a ring or border.',
      'Text on cards is slightly higher in contrast than on the canvas: 17.57:1 for body text.',
      'Popovers and menus share the card colour so floating panels read as one family.',
    ],
    apply: [
      'The shadcn card has `bg-card` and a 1px ring. Popovers use `--popover`, the same value.',
      'Status alerts use the card surface with a coloured left bar, an icon and a text label.',
    ],
    sources: [colorsDoc],
  },
  [`${base}/palette/surfaces/sidebar-surface`]: {
    summary:
      'The sidebar uses a darker paper tone (#F1EBDD). It separates navigation from content without a strong line.',
    rule: 'Use the `--sidebar` set of tokens for navigation panels, and keep the active item marked by more than colour.',
    points: [
      'Body text on the sidebar is 15.02:1 and muted text is 7.71:1.',
      'Links on the sidebar are 4.82:1, still above the 4.5:1 text minimum.',
      'Hover uses `--sidebar-accent` (#E9E1D0). Links on that surface switch to the hover colour.',
    ],
    apply: [
      'The knowledge sidebar marks the current page with bold text, an inset bar and `aria-current="page"`.',
      'The focus ring in the sidebar is `--sidebar-ring`, the same blue as everywhere else.',
    ],
    sources: [colorsDoc, wcag('use-of-color', 'Use of Color')],
  },
  [`${base}/palette/text-colors/foreground`]: {
    summary:
      'Body text is a warm near-black (#1A1713). It reads as black but is softer than #000 on the off-white canvas.',
    rule: 'Use `--foreground` for all body text, headings and labels.',
    points: [
      'It reaches 16.69:1 on the canvas, far above the 7:1 AAA level.',
      'Pure black on off-white can cause halation for some readers. A softened black reduces it.',
      'Use one text colour for reading text. Hierarchy comes from size and weight.',
    ],
    apply: [
      '`--card-foreground`, `--popover-foreground` and the sidebar foreground all use the same value.',
      'Text on the yellow selection colour stays 13.54:1.',
    ],
    sources: [colorsDoc, wcag('contrast-enhanced', 'Contrast (Enhanced)')],
  },
  [`${base}/palette/text-colors/muted-text`]: {
    summary:
      'Muted text (#4E473D) is for captions, help text and metadata. It is the lightest text colour allowed.',
    rule: 'Use `--muted-foreground` for secondary text, and never go lighter than it.',
    points: [
      'It is 8.56:1 on the canvas, 7.71:1 on `--muted` and 7.04:1 on `--accent`.',
      'Many themes use a pale grey for placeholders that fails 4.5:1. Clear Paper does not.',
      'Muted is not disabled. Disabled controls also need a text or icon cue.',
    ],
    apply: [
      'Card descriptions, chart axis labels and the footer note all use `--muted-foreground`.',
      'Placeholders use the same token, so example text stays readable.',
    ],
    sources: [colorsDoc, wcag('contrast-minimum', 'Contrast (Minimum)')],
  },
  [`${base}/palette/text-colors/link-colors`]: {
    summary:
      'Links are blue (#2F5FD0) with no underline at rest. Because the underline is missing, the colour itself must stand out from body text.',
    rule: 'A link without an underline needs 3:1 against the body text around it and 4.5:1 against the background. WCAG 1.4.1.',
    points: [
      'The link blue is 3.12:1 against body text and 5.35:1 on the canvas.',
      'On hover and keyboard focus the link turns darker (#1F45A8) and shows an underline.',
      'On `--accent` the link is only 4.40:1, so links there use the hover colour (6.52:1).',
    ],
    apply: [
      'Global CSS sets `a { color: var(--link); text-decoration: none }` and adds the underline on `:hover` and `:focus-visible`.',
      'Links inside menus and cards on accent use `text-link-hover`.',
    ],
    sources: [
      wcag('use-of-color', 'Use of Color'),
      {
        label: 'W3C Technique G183: 3:1 contrast with surrounding text',
        href: 'https://www.w3.org/WAI/WCAG22/Techniques/general/G183',
      },
      colorsDoc,
    ],
  },
  [`${base}/status-colors/feedback/success`]: {
    summary: 'Success is a deep green (#1E6B3A). It confirms that something worked, such as a saved form.',
    rule: 'Pair the success colour with a check icon and the word "Success" or a clear message.',
    points: [
      'It is 6.10:1 on the canvas, so it works for text, not only for icons.',
      'Red and green look alike to many people with colour vision deficiency. The icon and text carry the meaning.',
      'Announce success messages politely with `role="status"`.',
    ],
    apply: [
      'StatusAlert with `status="success"` shows a circle check icon and the label "Success:".',
      'Toasts from sonner use the same icon and text pattern.',
    ],
    sources: [wcag('use-of-color', 'Use of Color'), wcag('status-messages', 'Status Messages')],
  },
  [`${base}/status-colors/feedback/warning`]: {
    summary:
      'Warning is a dark amber (#8A4A00). It flags something that needs attention but has not failed yet.',
    rule: 'Use `--warning` for warning text and icons, always with a triangle icon and the word "Warning".',
    points: [
      'Bright yellow warnings fail contrast on light backgrounds. This amber reaches 6.41:1.',
      'A warning should say what will happen and what to do, for example "Your session ends in 2 minutes".',
      'Do not use warnings for errors. Readers learn the difference.',
    ],
    apply: [
      'StatusAlert with `status="warning"` uses a triangle icon and a polite live region.',
      'The article template warns that links on accent need the hover colour.',
    ],
    sources: [wcag('use-of-color', 'Use of Color'), colorsDoc],
  },
  [`${base}/status-colors/feedback/destructive`]: {
    summary:
      'Destructive is a dark red (#A11D1D). It marks errors and actions that delete or cannot be undone.',
    rule: 'Use `--destructive` for error text and delete buttons, with an icon and a clear label.',
    points: [
      'It reaches 7.25:1 on the canvas. White text on it is 7.75:1.',
      'Name the action on a destructive button: "Delete project", not "OK".',
      'Ask for confirmation in an alert dialog before data is lost.',
    ],
    apply: [
      'StatusAlert with `status="error"` uses `role="alert"` and a circle alert icon.',
      'Destructive buttons use `bg-destructive text-destructive-foreground`.',
    ],
    sources: [wcag('error-identification', 'Error Identification'), colorsDoc],
  },
  [`${base}/status-colors/information/info`]: {
    summary: 'Info is a deep teal (#0B5D7A). It marks neutral notes and tips that are not warnings.',
    rule: 'Use `--info` with an info icon and text. Keep info notes short and optional to read.',
    points: [
      'It is 6.86:1 on the canvas and 7.22:1 on cards.',
      'Teal stays distinct from the link blue, so notes are not mistaken for links.',
      'Too many info boxes make readers skip them all. Use one or two per page.',
    ],
    apply: [
      'StatusAlert with `status="info"` uses a polite live region and an info icon.',
      'Each knowledge guide shows its rule in an info alert.',
    ],
    sources: [colorsDoc, wcag('use-of-color', 'Use of Color')],
  },
  [`${base}/status-colors/information/selection`]: {
    summary:
      'Selected text is highlighted in soft yellow (#F5E08C). Yellow keeps text dark and readable, unlike the default blue.',
    rule: 'Style `::selection` with a light background and dark text, so selected text keeps its contrast.',
    points: [
      'Body text on the selection yellow is 13.54:1.',
      'The same yellow marks search matches, so readers learn one meaning.',
      'Use the `mark` element for matches, so assistive technology can report them.',
    ],
    apply: [
      'Global CSS sets `::selection` to `--selection` with `--foreground` text.',
      'The sidebar filter highlights matches with `mark` on `bg-selection`.',
    ],
    sources: [mdn('Web/CSS/::selection', '::selection'), mdn('Web/HTML/Element/mark', 'The mark element')],
  },
  [`${base}/status-colors/information/focus-ring`]: {
    summary:
      'The focus ring is a dark blue (#1F45A8) outline. It shows keyboard users where they are on every page.',
    rule: 'Draw a 2px solid outline in `--ring` with a 2px offset on `:focus-visible`. Never remove it.',
    points: [
      '`--ring` is 7.93:1 on the canvas and 6.52:1 on accent, well above the 3:1 needed.',
      'The offset keeps a gap between the control and the ring, so the ring is visible on any fill.',
      'Use `outline`, not `box-shadow`. Outlines stay visible in Windows forced colours mode.',
    ],
    apply: [
      'Global CSS sets `:focus-visible { outline: 2px solid var(--ring); outline-offset: 2px }`.',
      'Components that ship their own ring are restyled to the same outline.',
    ],
    sources: [wcag('focus-appearance', 'Focus Appearance'), mdn('Web/CSS/outline', 'outline')],
  },
  [`${base}/chart-colors/categorical/six-color-order`]: {
    summary:
      'Charts use six colours in a fixed order: blue, orange, green, purple, amber and cyan. The order spreads hue and lightness apart.',
    rule: 'Assign `--chart-1` to the first series, `--chart-2` to the second, and so on. Use at most six.',
    points: [
      'Blue (#2F5FD0) and orange (#C2410C) come first, the pair most colour-blind readers can still tell apart.',
      'All six reach at least 4.69:1 on the canvas, so they also work for direct labels.',
      'More than six series is hard to read in any palette. Group the rest as "Other".',
    ],
    apply: [
      'The ECharts theme "clear-paper" lists the six colours in this order.',
      'Every series also gets a different line style or marker.',
    ],
    sources: [colorsDoc, echarts('color', 'color'), okabeIto],
  },
  [`${base}/chart-colors/categorical/color-blind-safety`]: {
    summary:
      'About 1 in 12 men and 1 in 200 women have a colour vision deficiency. A chart must still make sense to them.',
    rule: 'Never use colour alone to tell series apart. Add labels, markers, patterns or line styles.',
    points: [
      'Red and green are the most common confusion. Avoid using them as the only pair.',
      'Simulate deuteranopia and protanopia in browser developer tools before you ship.',
      'Lightness differences survive every type of colour blindness. Hue differences do not.',
    ],
    apply: [
      'The Clear Paper series order avoids a red and green pair in the first two slots.',
      'Status in charts is also written in the tooltip and the data table.',
    ],
    sources: [
      okabeIto,
      wcag('use-of-color', 'Use of Color'),
      webaim('articles/visual/colorblind', 'Color blindness'),
    ],
  },
  [`${base}/chart-colors/categorical/direct-labels`]: {
    summary:
      'A label next to each line or bar is faster to read than a legend. Readers do not have to match colours back and forth.',
    rule: 'Label series directly where there is room, and keep a legend only when labels would overlap.',
    points: [
      'Put line labels at the end of each line and bar values at the end of each bar.',
      'Direct labels must also reach 4.5:1, so use the foreground colour, not the series colour.',
      'Short labels work best. Move details to the tooltip.',
    ],
    apply: [
      'The contrast chart in the article template prints each value at the end of its bar.',
      'ECharts `label` and `endLabel` options place the text.',
    ],
    sources: [
      echarts('series-line.endLabel', 'series-line.endLabel'),
      echarts('series-bar.label', 'series-bar.label'),
    ],
  },
  [`${base}/chart-colors/sequential/color-ramps`]: {
    summary:
      'A sequential ramp shows amounts from low to high with one hue that gets darker. Lightness, not hue, carries the order.',
    rule: 'Use a single-hue ramp from light to dark for ordered data, with even steps in lightness.',
    points: [
      'Rainbow ramps have no natural order and create false edges.',
      'Five to seven steps are enough for most maps and heatmaps.',
      'The darkest step should still keep labels on it readable, or put labels outside the cells.',
    ],
    apply: [
      'Build ramps from `--chart-1` blue toward the canvas colour.',
      'Diverging data, such as change from zero, uses two ramps that meet at a neutral middle.',
    ],
    sources: [colorBrewer, echarts('visualMap', 'visualMap')],
  },
  [`${base}/chart-colors/sequential/heatmaps`]: {
    summary: 'A heatmap colours a grid of cells by value. It shows patterns quickly but hides exact numbers.',
    rule: 'Show the value in each cell or in a tooltip, and offer the data as a table.',
    points: [
      'Text on a dark cell needs a light colour, and on a light cell a dark one. Check both.',
      'Leave a small gap between cells so edges stay visible.',
      'Sort rows and columns by meaning, not alphabetically, when it reveals the pattern.',
    ],
    apply: [
      'The EChart component offers a table fallback in a collapsible below every chart.',
      'Heatmaps use a visual map with labelled ends, such as "0 errors" and "40 errors".',
    ],
    sources: [echarts('series-heatmap', 'series-heatmap'), wcag('non-text-content', 'Non-text Content')],
  },
  [`${base}/chart-colors/sequential/legends`]: {
    summary:
      'A legend explains what colours and shapes mean. It must be readable and placed where eyes look first.',
    rule: 'Place the legend above or beside the chart, use the same order as the series, and make its text 4.5:1.',
    points: [
      'A legend below a tall chart may scroll out of view at high zoom.',
      'Show the marker shape in the legend, not only a colour swatch.',
      'Clickable legend items that hide series must also work with the keyboard.',
    ],
    apply: [
      'The ECharts theme sets legend text to `--foreground` at 13px.',
      'Charts with one series hide the legend and use the chart title instead.',
    ],
    sources: [echarts('legend', 'legend'), wcag('use-of-color', 'Use of Color')],
  },
};
