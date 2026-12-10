import { brailleFont, butterick, type GuideMap, installDoc, mdn, wcag, webaim } from './sources';

const base = '/knowledge/typography';

export const typographyGuides: GuideMap = {
  [`${base}/typefaces/atkinson-hyperlegible/next-for-text`]: {
    summary:
      'Atkinson Hyperlegible Next is the Clear Paper text font. It was drawn so that similar letters are easy to tell apart.',
    rule: 'Use one well-built text family for body, headings and controls, and load it from your own server.',
    points: [
      'The Braille Institute released Atkinson Hyperlegible for readers with low vision. Next is the 2025 update with more weights.',
      'It is free under the SIL Open Font License.',
      'Next is a variable font, so one file covers every weight from light to extra bold.',
    ],
    apply: [
      'The showcase imports `@fontsource-variable/atkinson-hyperlegible-next` and sets it as `--font-text`.',
      'Headings use the same family. Hierarchy comes from size and weight, not a second font.',
    ],
    sources: [
      brailleFont,
      installDoc,
      {
        label: 'Fontsource: Atkinson Hyperlegible Next',
        href: 'https://fontsource.org/fonts/atkinson-hyperlegible-next',
      },
    ],
  },
  [`${base}/typefaces/atkinson-hyperlegible/mono-for-code`]: {
    summary:
      'Atkinson Hyperlegible Mono sets code, keys and file paths. Every character has the same width, so columns line up.',
    rule: 'Use a monospace font for code, and make sure 0 and O, 1, l and I look clearly different.',
    points: [
      'Monospace text shows indentation and alignment in code as the author wrote it.',
      'A slashed or dotted zero and a serifed 1 prevent misreading values such as `l0O1`.',
      'Mono text looks larger than text at the same size, so code is often set a step smaller.',
    ],
    apply: [
      'The showcase imports `@fontsource-variable/atkinson-hyperlegible-mono` and sets it as `--font-code`.',
      '`code`, `kbd`, `pre` and `samp` get the mono family from the global stylesheet.',
    ],
    sources: [
      brailleFont,
      {
        label: 'Fontsource: Atkinson Hyperlegible Mono',
        href: 'https://fontsource.org/fonts/atkinson-hyperlegible-mono',
      },
    ],
  },
  [`${base}/typefaces/atkinson-hyperlegible/character-shapes`]: {
    summary:
      'Many fonts draw I, l and 1 almost the same way. Atkinson Hyperlegible exaggerates the differences on purpose.',
    rule: 'Pick a text font where look-alike characters have different shapes, not only different widths.',
    points: [
      'The capital I has serifs, the lowercase l has a tail, and the 1 has a flag and a base.',
      'Open counters in a, e and c stay readable when text is blurred or magnified.',
      'The b, d, p and q are not mirror images, which helps some readers with dyslexia.',
    ],
    apply: [
      'Test a font by typing `Il1 O0 rn m` at 200% zoom and checking each pair.',
      'Clear Paper keeps letter spacing at 0 for body text, because the shapes already separate well.',
    ],
    sources: [brailleFont, webaim('techniques/fonts', 'Typefaces and Fonts')],
  },
  [`${base}/typefaces/fallbacks/system-stacks`]: {
    summary:
      'A fallback stack lists fonts to use if the web font does not load. Without it, the browser picks its own default.',
    rule: 'End every `font-family` with fonts that exist on most systems, then a generic family such as `sans-serif`.',
    points: [
      '`system-ui` maps to Segoe UI on Windows, San Francisco on Apple systems and Roboto or Cantarell on Linux.',
      'Put the most specific fonts first and the generic family last.',
      'Match the fallback width to the web font to limit layout shift when the font swaps in.',
    ],
    apply: [
      'The text stack is Atkinson Hyperlegible Next, then Noto Sans Devanagari, Noto Sans Oriya, `system-ui` and `sans-serif`.',
      'The code stack ends with `ui-monospace`, Cascadia Mono, Consolas and `monospace`.',
    ],
    sources: [mdn('Web/CSS/font-family', 'font-family'), installDoc],
  },
  [`${base}/typefaces/fallbacks/devanagari-and-odia`]: {
    summary:
      'Atkinson Hyperlegible covers Latin scripts only. Hindi and Odia text needs fonts that draw those scripts well.',
    rule: 'Add a fallback font for each script your content uses, and mark the passage with its `lang` value.',
    points: [
      'Noto Sans Devanagari covers Hindi, Marathi and Nepali. Noto Sans Oriya covers Odia.',
      'Both are free under the SIL Open Font License.',
      'Indic scripts need more line height than Latin text, because marks sit above and below the line.',
    ],
    apply: [
      'Clear Paper lists both Noto fonts right after the main font in `--font-text`.',
      'Mark Hindi with `lang="hi"` and Odia with `lang="or"` so screen readers switch voice.',
    ],
    sources: [
      {
        label: 'Google Fonts: Noto Sans Devanagari',
        href: 'https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari',
      },
      {
        label: 'Google Fonts: Noto Sans Oriya',
        href: 'https://fonts.google.com/noto/specimen/Noto+Sans+Oriya',
      },
      wcag('language-of-parts', 'Language of Parts'),
    ],
  },
  [`${base}/typefaces/fallbacks/font-loading`]: {
    summary:
      'Web fonts arrive after the page starts to render. How the browser waits for them decides whether text flashes, hides or shifts.',
    rule: 'Use `font-display: swap`, self-host the files, and preload only the one file needed for the first view.',
    points: [
      '`swap` shows fallback text at once and swaps in the web font when it arrives. Text is never invisible.',
      'Self-hosting avoids a connection to another server and keeps reader data private.',
      'Variable fonts cut the number of files: one file holds every weight.',
    ],
    apply: [
      'Fontsource packages ship `@font-face` rules with `font-display: swap` and are served with the site.',
      'Google Fonts is a documented fallback for projects that cannot install packages.',
    ],
    sources: [mdn('Web/CSS/@font-face/font-display', 'font-display'), installDoc],
  },
  [`${base}/text-layout/measure/line-length`]: {
    summary:
      'Long lines make it hard to find the start of the next line. Short lines break the reading rhythm too often.',
    rule: 'Keep body text to about 45 to 75 characters per line. WCAG 1.4.8 (AAA) caps it at 80.',
    points: [
      'The `ch` unit is the width of the 0 character, so `max-width: 65ch` gives roughly 65 to 75 characters.',
      'Line length grows with zoom only if the width is in `ch`, `em` or `rem`.',
      'Tables and code blocks may run wider than the text column.',
    ],
    apply: [
      'Text blocks use Tailwind `max-w-prose`, which is `65ch`.',
      'Cards and lists can sit in wider grids, but each paragraph keeps its own measure.',
    ],
    sources: [wcag('visual-presentation', 'Visual Presentation'), butterick('line-length', 'Line length')],
  },
  [`${base}/text-layout/measure/line-height`]: {
    summary:
      'Line height is the space from one line of text to the next. Too little and lines blur together at high zoom.',
    rule: 'Use a unitless line height of at least 1.5 for body text, and a little less for large headings.',
    points: [
      'A unitless value such as `1.5` scales with each element’s own font size. A px value does not.',
      'WCAG 1.4.8 (AAA) asks for at least 1.5 within paragraphs.',
      'Headings look better at 1.2 to 1.3, because their lines are short.',
    ],
    apply: [
      'The showcase uses Tailwind defaults: `text-base` has a line height of 1.5 and `leading-relaxed` gives 1.625.',
      'Lead paragraphs use `leading-relaxed` for a calmer first read.',
    ],
    sources: [mdn('Web/CSS/line-height', 'line-height'), butterick('line-spacing', 'Line spacing')],
  },
  [`${base}/text-layout/measure/paragraph-spacing`]: {
    summary:
      'Space between paragraphs shows where one idea ends. Readers with low vision rely on it when they scan.',
    rule: 'Separate paragraphs with space of at least the line height, and never with first-line indents alone.',
    points: [
      'WCAG 1.4.8 (AAA) asks for paragraph spacing at least 1.5 times the line spacing.',
      'Use margin on the paragraph, not empty `br` elements.',
      'More space before a heading than after it ties the heading to its section.',
    ],
    apply: [
      'Knowledge pages put `mt-8` above each H2 and `mt-3` or `mt-4` below it.',
      'Lists of points use `space-y-2`, so each point reads as its own line.',
    ],
    sources: [
      wcag('visual-presentation', 'Visual Presentation'),
      butterick('space-between-paragraphs', 'Space between paragraphs'),
    ],
  },
  [`${base}/text-layout/hierarchy/heading-scale`]: {
    summary:
      'A clear step in size between heading levels shows the outline of a page. Too many levels make the steps too small.',
    rule: 'Use one H1 per page, do not skip levels, and make each level clearly larger than the next.',
    points: [
      'Screen reader users jump by heading, so the levels must match the structure, not the look.',
      'A scale ratio of about 1.2 to 1.33 per level stays readable at three or four levels.',
      'Do not pick a heading level for its size. Style the right level instead.',
    ],
    apply: [
      'Page H1 is `text-3xl`, H2 is `text-2xl`, H3 is `text-lg` with `font-semibold`.',
      'Card titles in lists are H3 elements under the section H2.',
    ],
    sources: [
      wcag('info-and-relationships', 'Info and Relationships'),
      {
        label: 'W3C WAI tutorial: Headings',
        href: 'https://www.w3.org/WAI/tutorials/page-structure/headings/',
      },
    ],
  },
  [`${base}/text-layout/hierarchy/font-weight`]: {
    summary:
      'Weight adds emphasis without changing size. Thin weights lose contrast, because the strokes cover fewer pixels.',
    rule: 'Use regular weight (400) or heavier for body text, and semibold (600) or bold for headings and labels.',
    points: [
      'Light weights under 400 look grey even in a dark colour. Avoid them for text people must read.',
      'Two or three weights are enough: regular, medium for controls, semibold for headings.',
      'Bold body text is harder to read in long runs. Keep it for short phrases.',
    ],
    apply: [
      'Body text is 400, buttons and labels 500, headings 600.',
      'The current page in the sidebar is semibold, so it does not depend on colour alone.',
    ],
    sources: [mdn('Web/CSS/font-weight', 'font-weight'), webaim('techniques/fonts', 'Typefaces and Fonts')],
  },
  [`${base}/text-layout/hierarchy/emphasis`]: {
    summary:
      'Emphasis should be easy to see and should mean something to assistive technology. Italics and all caps are both hard to read.',
    rule: 'Use `strong` for importance and `em` for stress, and style both with weight, not italics or capitals.',
    points: [
      'Long italic passages slow reading for many people with low vision or dyslexia.',
      'All caps removes the word shapes that fluent readers use. Screen readers may also spell words letter by letter.',
      'Underline means a link on the web. Do not use it for emphasis.',
    ],
    apply: [
      'Style `strong` with `font-semibold` and keep paragraph text upright.',
      'Labels and headings use sentence case, never `text-transform: uppercase`.',
    ],
    sources: [mdn('Web/HTML/Element/strong', 'The strong element'), butterick('all-caps', 'All caps')],
  },
  [`${base}/code-text/code-blocks/syntax-colors`]: {
    summary:
      'Syntax colours help readers scan code. Each token colour must still reach 4.5:1 against the code background.',
    rule: 'Check every syntax token colour for 4.5:1, and never use colour as the only way to show an error.',
    points: [
      'Popular editor themes often use pale comments that fail contrast. Comments are text too.',
      'Use the same theme in the docs and in the showcase, so readers learn one set of colours.',
      'Mark changed lines in a diff with `+` and `-`, not only green and red.',
    ],
    apply: [
      'Showcase code blocks are highlighted with Shiki and its `github-light` theme. Only the light theme is ever shown.',
      'Diff blocks keep the `+` and `-` signs visible, so changes never rely on colour.',
    ],
    sources: [
      { label: 'Shiki: syntax highlighter', href: 'https://shiki.style/' },
      wcag('contrast-minimum', 'Contrast (Minimum)'),
    ],
  },
  [`${base}/code-text/code-blocks/line-numbers`]: {
    summary:
      'Line numbers help when people discuss code. They must not be copied with the code or read aloud on every line.',
    rule: 'Add line numbers with CSS counters or `aria-hidden` elements, so they are visible but not part of the text.',
    points: [
      'CSS `counter-increment` on each line draws numbers that copying skips.',
      'Muted line numbers are fine, but they still need 4.5:1 if readers rely on them.',
      'For short snippets under about ten lines, numbers add noise. Leave them out.',
    ],
    apply: [
      'The shadcn code block draws numbers with a CSS counter in `--muted-foreground` (8.56:1 on the canvas).',
      'The numbers have `user-select: none`, so copying the code skips them.',
    ],
    sources: [mdn('Web/CSS/CSS_counter_styles/Using_CSS_counters', 'Using CSS counters')],
  },
  [`${base}/code-text/code-blocks/line-wrapping`]: {
    summary:
      'Code that scrolls sideways is hard to follow at high zoom. Wrapping keeps it in view but can hide indentation.',
    rule: 'Let code blocks scroll horizontally inside their own box, so the page itself never scrolls sideways.',
    points: [
      'WCAG 1.4.10 allows two-dimensional scrolling for code, because wrapping can change its meaning.',
      'A scrolling code block must be reachable by keyboard: give it `tabindex="0"` and a label.',
      'Offer a wrap toggle for long lines such as shell commands.',
    ],
    apply: [
      'The showcase code block has `tabindex="0"`, so keyboard users can scroll it with the arrow keys.',
      'Only the code box scrolls. The page itself never scrolls sideways.',
    ],
    sources: [
      wcag('reflow', 'Reflow'),
      {
        label: 'Deque: scrollable-region-focusable rule',
        href: 'https://dequeuniversity.com/rules/axe/4.10/scrollable-region-focusable',
      },
    ],
  },
  [`${base}/code-text/inline-code/keyboard-keys`]: {
    summary:
      'Keyboard shortcuts read best as key caps. The `kbd` element marks them as keys for browsers and screen readers.',
    rule: 'Wrap each key in `kbd` and join keys with a plus sign in plain text.',
    points: [
      'Write the key names people see on the keyboard: Ctrl, Shift, Enter, Esc.',
      'Give both platforms when they differ: Ctrl+K, or Cmd+K on a Mac.',
      'Expose shortcuts on controls with `aria-keyshortcuts`.',
    ],
    apply: [
      'The knowledge home shows Ctrl+K as two `kbd` elements with an `--input` border.',
      'The sidebar toggle button carries `aria-keyshortcuts="Control+B Meta+B"`.',
    ],
    sources: [
      mdn('Web/HTML/Element/kbd', 'The kbd element'),
      mdn('Web/Accessibility/ARIA/Reference/Attributes/aria-keyshortcuts', 'aria-keyshortcuts'),
    ],
  },
  [`${base}/code-text/inline-code/variable-names`]: {
    summary:
      'Names from code, such as tokens and props, should look like code inside a sentence. Then readers know to type them exactly.',
    rule: 'Wrap names from code in `code`, and keep their exact spelling and case.',
    points: [
      'Inline code needs a subtle background or border, so it stands out without colour alone.',
      'Do not let inline code break the line height. Keep its padding small.',
      'Long names may wrap. Allow `overflow-wrap: anywhere` so they never push the page wider.',
    ],
    apply: [
      'Token names such as `--muted-foreground` render in the mono font on the `--muted` surface on these pages.',
      'Inline code keeps body text colour, which is 15.02:1 on `--muted`.',
    ],
    sources: [
      mdn('Web/HTML/Element/code', 'The code element'),
      mdn('Web/CSS/overflow-wrap', 'overflow-wrap'),
    ],
  },
  [`${base}/code-text/inline-code/file-paths`]: {
    summary:
      'File paths are long and full of slashes. Set them as code so they wrap cleanly and copy without errors.',
    rule: 'Write paths relative to the project root, wrap them in `code`, and use forward slashes.',
    points: [
      'Relative paths such as `tokens/tokens.json` work on every machine. Absolute paths do not.',
      'Forward slashes work in Windows tools, macOS and Linux.',
      'Allow paths to wrap after slashes at high zoom, so they never cause sideways scroll.',
    ],
    apply: [
      'Docs refer to `web/shadcn-theme.css` and `tokens/tokens.json`, never to a home folder.',
      'The theme is changed only in `tokens/tokens.json`, then rebuilt with `npm run build`.',
    ],
    sources: [mdn('Web/CSS/overflow-wrap', 'overflow-wrap'), installDoc],
  },
};
