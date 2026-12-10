import { apg, colorsDoc, govuk, type GuideMap, mdn, wai, wcag, webaim } from './sources';

const base = '/knowledge/accessibility';

export const accessibilityGuides: GuideMap = {
  [`${base}/perception/contrast/text-contrast`]: {
    summary:
      'Text must stand out from its background. Normal text needs a contrast ratio of at least 4.5:1, and large text needs 3:1.',
    rule: 'WCAG 1.4.3 Contrast (Minimum), level AA: 4.5:1 for normal text, 3:1 for large text.',
    points: [
      'Large text means at least 24px regular or about 18.7px bold. Most body text is not large.',
      'The ratio runs from 1:1 (same colour) to 21:1 (black on white). It depends on relative luminance, not on hue.',
      'Test every surface a text colour sits on, not only the page canvas. Cards, sidebars and hover states count.',
      'Level AAA asks for 7:1. Clear Paper body text and muted text pass it on the canvas.',
    ],
    apply: [
      'Body text `--foreground` reaches 16.69:1 on the canvas and muted text `--muted-foreground` reaches 8.56:1.',
      'Links `--link` reach 5.35:1 on the canvas but only 4.40:1 on `--accent`, so links on accent use `--link-hover` (6.52:1).',
      'Placeholders, disabled hints and captions use `--muted-foreground`, never a lighter grey.',
    ],
    sources: [
      wcag('contrast-minimum', 'Contrast (Minimum)'),
      webaim('articles/contrast', 'Contrast and Color'),
      colorsDoc,
    ],
  },
  [`${base}/perception/contrast/non-text-contrast`]: {
    summary:
      'Control borders, icons, focus rings and chart marks must be visible too. They need at least 3:1 against what is next to them.',
    rule: 'WCAG 1.4.11 Non-text Contrast, level AA: 3:1 for parts of controls and meaningful graphics.',
    points: [
      'It applies to the visual cue that identifies a control, such as the border of a text field or the box of a checkbox.',
      'Decorative lines, such as card dividers, have no minimum. A border that is the only sign of a field does.',
      'Each state that carries meaning, such as checked or selected, needs the same 3:1.',
    ],
    apply: [
      'Field borders use `--input` (#8C8373), which is 3.50:1 on the canvas and 3.68:1 on cards.',
      '`--border` (#CFC6B4, 1.58:1) is for decorative dividers only. Never use it as the only edge of a control.',
      '`--input` drops to 2.88:1 on `--accent`, so fields never sit on an accent background.',
    ],
    sources: [wcag('non-text-contrast', 'Non-text Contrast'), colorsDoc],
  },
  [`${base}/perception/contrast/contrast-tools`]: {
    summary:
      'Measure contrast with a tool instead of trusting your eyes. Screens, glare and fatigue all change how a pair looks.',
    rule: 'A pair passes only when a tool reports the ratio its criterion needs: 4.5:1, 3:1 or 7:1.',
    points: [
      'A contrast checker takes two hex colours and reports the WCAG ratio with pass or fail for each level.',
      'Browser developer tools show the ratio of the selected text in the colour picker.',
      'Automated scanners such as axe find low contrast on real pages, including text on hover states they can reach.',
      'Tools cannot judge text over images or gradients well. Check those by hand at the lightest spot.',
    ],
    apply: [
      'Run `npm test` in the Clear Paper repo. It checks every token pair against its required ratio.',
      'The showcase runs axe on every route at 390px and 1440px wide with `npm run test:a11y`.',
    ],
    sources: [
      { label: 'WebAIM: Contrast Checker', href: 'https://webaim.org/resources/contrastchecker/' },
      { label: 'Deque: axe-core on GitHub', href: 'https://github.com/dequelabs/axe-core' },
      wcag('contrast-minimum', 'Contrast (Minimum)'),
    ],
  },
  [`${base}/perception/text-resizing/zoom-and-reflow`]: {
    summary:
      'People with low vision zoom to 200%, 400% or more. The page must stay readable without scrolling in two directions.',
    rule: 'WCAG 1.4.4 Resize Text (AA): 200% with no loss. WCAG 1.4.10 Reflow (AA): no horizontal scroll at 320 CSS px wide.',
    points: [
      'A 1280px wide window at 400% zoom behaves like a 320px wide screen.',
      'Content should reflow into one column. Only content that needs two dimensions, such as maps and data tables, may scroll sideways.',
      'Fixed heights on text boxes cut off text when it grows. Let boxes grow with their content.',
    ],
    apply: [
      'Below 64rem the header stops being sticky and the mega menu becomes a full-width sheet.',
      'The sidebar only shows from the `lg` breakpoint. Smaller screens get child cards and breadcrumbs instead.',
      'No text container in Clear Paper has a fixed height.',
    ],
    sources: [wcag('reflow', 'Reflow'), wcag('resize-text', 'Resize Text')],
  },
  [`${base}/perception/text-resizing/text-spacing`]: {
    summary:
      'Some readers override line height and letter spacing with a browser extension. Nothing may be cut off or overlap when they do.',
    rule: 'WCAG 1.4.12 Text Spacing, level AA: content survives line height 1.5, paragraph spacing 2em, letter spacing 0.12em and word spacing 0.16em.',
    points: [
      'The rule does not ask you to use these values. It asks that the layout does not break when a user applies them.',
      'Fixed heights and `overflow: hidden` on text are the usual causes of failure.',
      'Buttons and badges with a fixed width can clip their labels.',
    ],
    apply: [
      'Buttons and badges size to their label. Their height comes from padding, not a fixed `height` on wrapping text.',
      'The Clear Paper audit script applies the four spacing values and looks for clipped text.',
    ],
    sources: [wcag('text-spacing', 'Text Spacing'), wcag('visual-presentation', 'Visual Presentation')],
  },
  [`${base}/perception/text-resizing/relative-units`]: {
    summary:
      'Sizes in rem follow the reader’s default font size. Sizes in px ignore it, so text can stay small when the user asked for large.',
    rule: 'Set font sizes and text containers in rem or em, so a larger browser font size scales the whole layout.',
    points: [
      '`1rem` equals the root font size, which is 16px unless the reader changed it.',
      'Media queries in rem or em move with the font size, so a large font gets the small-screen layout sooner.',
      'Borders and hairlines may stay in px. Text, spacing around text and breakpoints should not.',
    ],
    apply: [
      'The text size control sets `html` to 100, 112.5, 125, 137.5 or 150 percent. Every rem size follows.',
      'The choice is saved in `localStorage` as `cp-text-size` and applied by `cp-init.js` before the first paint.',
    ],
    sources: [mdn('Web/CSS/length', 'CSS length units'), webaim('techniques/fonts', 'Typefaces and Fonts')],
  },
  [`${base}/operation/keyboard/focus-order`]: {
    summary:
      'Tab must move through the page in an order that matches its meaning. Usually that is the reading order of the source.',
    rule: 'WCAG 2.4.3 Focus Order, level A: focus moves in an order that keeps meaning and operation.',
    points: [
      'Positive `tabindex` values jump ahead of the source order and confuse readers. Use 0 or -1 only.',
      'CSS that reorders content visually, such as `order` or `flex-direction: row-reverse`, can make focus jump around.',
      'When a dialog closes, focus returns to the control that opened it.',
    ],
    apply: [
      'Every Clear Paper page starts with a skip link, then the header, the sidebar, the main content and the footer.',
      'The main region has `tabindex="-1"` so the skip link can move focus into it.',
    ],
    sources: [wcag('focus-order', 'Focus Order'), webaim('techniques/keyboard', 'Keyboard Accessibility')],
  },
  [`${base}/operation/keyboard/focus-visible`]: {
    summary:
      'Keyboard users must always see where focus is. Removing the outline without a replacement leaves them lost.',
    rule: 'WCAG 2.4.7 Focus Visible (AA). WCAG 2.4.11 Focus Not Obscured (AA) adds that sticky parts may not hide it.',
    points: [
      '`:focus-visible` shows the ring for keyboard focus and hides it for most mouse clicks.',
      'WCAG 2.4.13 Focus Appearance (AAA) asks for an indicator at least 2 CSS px thick with 3:1 contrast.',
      'A sticky header can cover the focused element when the page scrolls. That fails 2.4.11.',
    ],
    apply: [
      'Every focusable element gets a 2px solid `--ring` outline with a 2px offset. `--ring` is 7.93:1 on the canvas.',
      'The header is sticky only from 64rem wide, where it covers a small part of a tall window.',
    ],
    sources: [
      wcag('focus-visible', 'Focus Visible'),
      wcag('focus-not-obscured-minimum', 'Focus Not Obscured (Minimum)'),
      mdn('Web/CSS/:focus-visible', ':focus-visible'),
    ],
  },
  [`${base}/operation/keyboard/keyboard-traps`]: {
    summary:
      'Focus must never get stuck. If a widget takes focus, the keyboard must also be able to leave it.',
    rule: 'WCAG 2.1.2 No Keyboard Trap, level A: focus can always move away using the keyboard.',
    points: [
      'Embedded players, editors and maps often capture Tab. They must offer a documented way out.',
      'A modal dialog keeps focus inside on purpose. That is allowed because Escape and the close button let you leave.',
      'Test by tabbing through the whole page, then backwards with Shift and Tab.',
    ],
    apply: [
      'Dialogs, sheets and the command palette close on Escape and return focus to their trigger.',
      'The sidebar filter clears on the first Escape so it never swallows the key that closes an overlay.',
    ],
    sources: [
      wcag('no-keyboard-trap', 'No Keyboard Trap'),
      apg('patterns/dialog-modal', 'Dialog (Modal) pattern'),
    ],
  },
  [`${base}/operation/pointer/target-size`]: {
    summary:
      'Small targets are hard to hit with a tremor, a thumb or a magnified pointer. Give every control enough room.',
    rule: 'WCAG 2.5.8 Target Size (Minimum), level AA: at least 24 by 24 CSS px, or enough space around it. Level AAA 2.5.5 asks for 44 by 44.',
    points: [
      'The spacing exception passes a small target if a 24px circle on it does not overlap the next target.',
      'Links inside a sentence are exempt, because the line of text sets their size.',
      'Icon-only buttons are where targets most often get too small.',
    ],
    apply: [
      'Clear Paper keeps shadcn compact sizes: default buttons are 32px high and icon buttons 32px square.',
      'Links in lists get `min-height: 1.5rem` so each row is at least 24px high.',
    ],
    sources: [
      wcag('target-size-minimum', 'Target Size (Minimum)'),
      wcag('target-size-enhanced', 'Target Size (Enhanced)'),
    ],
  },
  [`${base}/operation/pointer/pointer-cancellation`]: {
    summary:
      'An action should run when the pointer is released, not when it goes down. Then a slip can be undone by moving away.',
    rule: 'WCAG 2.5.2 Pointer Cancellation, level A: no action on the down event, or a way to abort or undo it.',
    points: [
      'Native buttons and links already fire on release. Custom `pointerdown` handlers often break this.',
      'Dragging off a button before release should cancel the click.',
      'Press-and-hold actions, such as push to talk, are allowed when the hold is the point.',
    ],
    apply: [
      'Every Clear Paper control is a native `button` or `a`, or a Radix primitive built on them.',
      'For destructive actions, use the shadcn alert dialog, which needs a second, explicit choice.',
    ],
    sources: [wcag('pointer-cancellation', 'Pointer Cancellation')],
  },
  [`${base}/operation/pointer/dragging-alternatives`]: {
    summary:
      'Dragging needs steady fine motor control. Every drag must have a single-pointer alternative, such as buttons or a menu.',
    rule: 'WCAG 2.5.7 Dragging Movements, level AA: anything done by dragging can also be done with single taps or clicks.',
    points: [
      'Sortable lists can offer Move up and Move down buttons.',
      'A slider can accept clicks on its track and arrow keys as well as dragging the thumb.',
      'Keyboard support alone does not pass. The alternative must work with a single pointer.',
    ],
    apply: [
      'Data grid columns are hidden, pinned and grouped from a column menu, so no drag is needed.',
      'The sidebar folds to an icon rail with one click on its footer button.',
    ],
    sources: [wcag('dragging-movements', 'Dragging Movements')],
  },
  [`${base}/understanding/forms/visible-labels`]: {
    summary:
      'Every field needs a visible label above it. A placeholder is not a label, because it disappears once you type.',
    rule: 'WCAG 3.3.2 Labels or Instructions, level A: fields that need input have labels or instructions.',
    points: [
      'Link the label to the field with `for` and `id`, so clicking the label focuses the field and screen readers announce it.',
      'The visible label text should start the accessible name, so voice users can say what they see.',
      'Group related radios or checkboxes in a `fieldset` with a `legend`.',
    ],
    apply: [
      'Clear Paper fields put the label above the input and help text between them.',
      'Placeholders show an example only, such as "For example, contrast", never the field name.',
    ],
    sources: [
      wcag('labels-or-instructions', 'Labels or Instructions'),
      wai('forms/labels', 'Labeling Controls'),
      govuk('components/text-input', 'Text input'),
    ],
  },
  [`${base}/understanding/forms/error-messages`]: {
    summary:
      'When input is wrong, say what is wrong and how to fix it, next to the field. Colour alone is not enough.',
    rule: 'WCAG 3.3.1 Error Identification (A) and 3.3.3 Error Suggestion (AA): describe the error in text and suggest a fix.',
    points: [
      'Write the fix, not the fault: "Enter a date like 9 December 2026", not "Invalid date".',
      'Show an error summary at the top of a long form, with links to each field.',
      'Mark the field with `aria-invalid="true"` and connect the message with `aria-describedby`.',
    ],
    apply: [
      'Error text uses `--destructive` (7.25:1 on the canvas) with an alert icon and the word "Error".',
      'The StatusAlert component pairs every status colour with an icon and a text label.',
    ],
    sources: [
      wcag('error-identification', 'Error Identification'),
      wcag('error-suggestion', 'Error Suggestion'),
      govuk('components/error-message', 'Error message'),
    ],
  },
  [`${base}/understanding/forms/autocomplete`]: {
    summary:
      'The `autocomplete` attribute tells the browser what a field is for. Then it can fill in names, emails and addresses.',
    rule: 'WCAG 1.3.5 Identify Input Purpose, level AA: fields about the user carry their purpose in code.',
    points: [
      'Use tokens such as `name`, `email`, `tel`, `street-address` and `postal-code`.',
      'Autofill saves typing for people with motor or memory difficulties.',
      'Use `autocomplete="off"` only for fields such as search filters, where saved values do not help.',
    ],
    apply: [
      'The sign-in template uses `autocomplete="email"` and `autocomplete="current-password"`.',
      'The sidebar filter uses `autocomplete="off"`, because it is a filter, not personal data.',
    ],
    sources: [
      wcag('identify-input-purpose', 'Identify Input Purpose'),
      mdn('Web/HTML/Attributes/autocomplete', 'HTML autocomplete attribute'),
    ],
  },
  [`${base}/understanding/language/plain-language`]: {
    summary:
      'Short sentences and everyday words help everyone, and most of all readers with low vision, dyslexia or a second language.',
    rule: 'Write for the reader: one idea per sentence, common words, and the action first.',
    points: [
      'Put the most important point first, in the heading and the first sentence.',
      'Use active voice: "Enter your email", not "Your email should be entered".',
      'Explain or replace jargon and abbreviations the first time they appear.',
    ],
    apply: [
      'Clear Paper docs use short sentences, plain headings and lists instead of long paragraphs.',
      'Error and empty states say what happened and what to do next.',
    ],
    sources: [
      {
        label: 'GOV.UK: Writing for GOV.UK',
        href: 'https://www.gov.uk/guidance/content-design/writing-for-gov-uk',
      },
      webaim('techniques/writing', 'Writing Clearly and Simply'),
    ],
  },
  [`${base}/understanding/language/page-language`]: {
    summary:
      'Screen readers pick their voice and pronunciation from the page language. A missing `lang` makes text sound wrong.',
    rule: 'WCAG 3.1.1 Language of Page (A) and 3.1.2 Language of Parts (AA): set `lang` on the page and on passages in another language.',
    points: [
      'Set `lang="en"` on the `html` element. Use region codes such as `en-GB` only when they matter.',
      'Mark a passage in Hindi with `lang="hi"` and in Odia with `lang="or"`.',
      'The language also picks the right font fallback and hyphenation rules.',
    ],
    apply: [
      'Every showcase page sets `lang="en"` in BaseLayout.',
      'Hindi and Odia text falls back to Noto Sans Devanagari and Noto Sans Oriya in the font stack.',
    ],
    sources: [
      wcag('language-of-page', 'Language of Page'),
      mdn('Web/HTML/Global_attributes/lang', 'lang attribute'),
    ],
  },
  [`${base}/understanding/language/reading-level`]: {
    summary:
      'Hard text shuts readers out. When text needs more than lower secondary reading ability, offer a simpler version or a summary.',
    rule: 'WCAG 3.1.5 Reading Level, level AAA: provide simpler content when text is harder than lower secondary level.',
    points: [
      'Reading level tracks sentence length and word length. Short sentences are the biggest win.',
      'A summary at the top lets readers decide whether to read on.',
      'Lists, headings and examples lower the effort even when the topic is complex.',
    ],
    apply: [
      'Each knowledge guide opens with a two-sentence summary and a one-sentence rule.',
      'Details go into lists, so readers can scan them at high zoom.',
    ],
    sources: [
      wcag('reading-level', 'Reading Level'),
      webaim('techniques/writing', 'Writing Clearly and Simply'),
    ],
  },
};
