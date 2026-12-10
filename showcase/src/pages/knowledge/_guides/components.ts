import { apg, echarts, govuk, type GuideMap, mdn, radix, wai, wcag } from './sources';

const base = '/knowledge/components';

export const componentGuides: GuideMap = {
  [`${base}/inputs/text-fields/field-labels`]: {
    summary:
      'A field label says what to enter. It sits above the field and stays visible while the user types.',
    rule: 'Give every field a `label` linked with `for` and `id`. Never rely on a placeholder. WCAG 3.3.2.',
    points: [
      'Labels above fields work best at high zoom, because the field and label stay together.',
      'Mark optional fields with "(optional)" rather than marking every required one with an asterisk.',
      'Keep labels short. Put extra detail in help text.',
    ],
    apply: [
      'The shadcn Label and Field components link label and input by id.',
      'Field labels use `--foreground` and medium weight.',
    ],
    sources: [wai('forms/labels', 'Labeling Controls'), govuk('components/text-input', 'Text input')],
  },
  [`${base}/inputs/text-fields/help-text`]: {
    summary:
      'Help text explains the format or the reason for a field. It sits between the label and the input.',
    rule: 'Connect help text to its field with `aria-describedby`, so screen readers read it after the label.',
    points: [
      'Put help text before the field, so it is read before the user types.',
      'Give format examples: "For example, 9 December 2026".',
      'Do not hide help text in a tooltip only. Tooltips are hard to reach on touch screens.',
    ],
    apply: [
      'Help text uses `--muted-foreground` (8.56:1 on the canvas).',
      'The sidebar filter field links its match count with `aria-describedby`.',
    ],
    sources: [
      govuk('components/hint', 'Hint text'),
      mdn('Web/Accessibility/ARIA/Reference/Attributes/aria-describedby', 'aria-describedby'),
    ],
  },
  [`${base}/inputs/text-fields/validation`]: {
    summary:
      'Validation checks input and reports problems. When and how it reports decides whether the form feels helpful or hostile.',
    rule: 'Validate when the user leaves a field or submits, not on every key. Report errors in text next to the field.',
    points: [
      'Errors that appear while someone is still typing are distracting and often wrong.',
      'Set `aria-invalid="true"` on fields with errors and link the message with `aria-describedby`.',
      'Move focus to an error summary after a failed submit.',
    ],
    apply: [
      'Error messages use `--destructive` text with an alert icon and the word "Error".',
      'Field borders also switch to `--destructive`, so the change is not only in the text.',
    ],
    sources: [
      govuk('patterns/validation', 'Validation'),
      wcag('error-identification', 'Error Identification'),
    ],
  },
  [`${base}/inputs/choice-controls/checkbox`]: {
    summary:
      'A checkbox turns one option on or off. A group of checkboxes lets people choose any number of options.',
    rule: 'Use a native checkbox or a Radix checkbox, each with a visible label that is part of the click target.',
    points: [
      'Group related checkboxes in a `fieldset` with a `legend` that asks the question.',
      'The box border needs 3:1 contrast, and so does the check mark.',
      'Space toggles a focused checkbox.',
    ],
    apply: [
      'The shadcn checkbox has an `--input` border (3.50:1) and fills with `--primary` when checked.',
      'The check icon is white on primary, which is 5.72:1.',
    ],
    sources: [apg('patterns/checkbox', 'Checkbox pattern'), radix('checkbox', 'Checkbox')],
  },
  [`${base}/inputs/choice-controls/radio-group`]: {
    summary: 'A radio group asks for exactly one choice from a short list. All options are visible at once.',
    rule: 'Use one Tab stop for the group, and arrow keys to move between options. Label the group.',
    points: [
      'Use radios for two to about six options. Use a select for longer lists.',
      'Always preselect a safe default when one exists.',
      'The selected dot needs 3:1 contrast against the circle background.',
    ],
    apply: [
      'The shadcn radio group is built on Radix, which handles roving focus and arrow keys.',
      'The group is labelled by a visible legend or heading.',
    ],
    sources: [apg('patterns/radio', 'Radio Group pattern'), radix('radio-group', 'Radio Group')],
  },
  [`${base}/inputs/choice-controls/switch`]: {
    summary:
      'A switch turns a setting on or off at once, like a light switch. It does not wait for a Save button.',
    rule: 'Use `role="switch"` with a visible label, and show the state with more than colour.',
    points: [
      'If the change needs a Save button, use a checkbox instead.',
      'The label names the setting, not the state: "Email alerts", not "On".',
      'The thumb position shows the state, so colour is not the only cue.',
    ],
    apply: [
      'The shadcn switch uses Radix with `role="switch"` and `aria-checked`.',
      'The track uses `--primary` when on and `--input` when off.',
    ],
    sources: [apg('patterns/switch', 'Switch pattern'), radix('switch', 'Switch')],
  },
  [`${base}/overlays/dialogs/focus-trap`]: {
    summary:
      'A modal dialog keeps focus inside until it closes. Otherwise Tab would move into the page hidden behind it.',
    rule: 'Move focus into the dialog when it opens, keep it there, and return it to the trigger when it closes.',
    points: [
      'The page behind the dialog should be inert, so screen readers cannot wander into it.',
      'Focus the first useful control, or the dialog heading for long content.',
      'The native `dialog` element with `showModal()` traps focus for you.',
    ],
    apply: [
      'shadcn dialogs, sheets and alert dialogs are built on Radix, which traps and restores focus.',
      'The command palette is a dialog too, so it follows the same rules.',
    ],
    sources: [
      apg('patterns/dialog-modal', 'Dialog (Modal) pattern'),
      mdn('Web/HTML/Element/dialog', 'The dialog element'),
    ],
  },
  [`${base}/overlays/dialogs/close-actions`]: {
    summary:
      'People need an obvious way out of every dialog. Escape, a close button and a cancel action should all work.',
    rule: 'Close on Escape, offer a labelled close button, and name the actions by what they do.',
    points: [
      'An icon-only close button needs `aria-label="Close"` and a tooltip.',
      'Clicking outside may close a simple dialog, but not one with unsaved input.',
      'Put the main action last in reading order and give it a clear verb.',
    ],
    apply: [
      'shadcn dialogs include a close button with a screen-reader label.',
      'Icon-only buttons in Clear Paper use IconButton, which requires a `label` for the name and tooltip.',
    ],
    sources: [apg('patterns/dialog-modal', 'Dialog (Modal) pattern'), radix('dialog', 'Dialog')],
  },
  [`${base}/overlays/dialogs/alert-dialog`]: {
    summary:
      'An alert dialog interrupts to confirm an important choice, such as deleting data. It cannot be dismissed by clicking outside.',
    rule: 'Use `role="alertdialog"` for confirmations, and focus the least destructive action first.',
    points: [
      'Say what will happen in the title: "Delete 3 projects?"',
      'Name the buttons with verbs: "Delete projects" and "Keep projects", not "Yes" and "No".',
      'Use alert dialogs rarely, or people learn to click through them.',
    ],
    apply: [
      'The shadcn alert dialog uses Radix, which sets the role and blocks outside clicks.',
      'The destructive button uses `--destructive` with white text (7.75:1).',
    ],
    sources: [
      apg('patterns/alertdialog', 'Alert and Message Dialogs pattern'),
      radix('alert-dialog', 'Alert Dialog'),
    ],
  },
  [`${base}/overlays/menus/dropdown-menu`]: {
    summary:
      'A dropdown menu lists actions behind one button. It saves space but hides choices, so keep it for secondary actions.',
    rule: 'Open from a button, move with arrow keys, select with Enter, and close with Escape.',
    points: [
      'The trigger has `aria-haspopup="menu"` and `aria-expanded`.',
      'Typing a letter jumps to the item that starts with it.',
      'Menus are for actions. Use links in a list for navigation.',
    ],
    apply: [
      'The text size control in the header is a dropdown menu with radio items.',
      'Data grid column menus offer sort, pin, hide and group actions.',
    ],
    sources: [apg('patterns/menu-button', 'Menu Button pattern'), radix('dropdown-menu', 'Dropdown Menu')],
  },
  [`${base}/overlays/menus/context-menu`]: {
    summary:
      'A context menu opens on right click or long press. Many people never discover it, so it must never be the only way.',
    rule: 'Offer every context menu action somewhere else as well, such as a toolbar or a visible menu button.',
    points: [
      'Keyboard users open context menus with Shift+F10 or the Menu key.',
      'Touch users need a long press, which few people try.',
      'Keep the same action names in the context menu and the visible controls.',
    ],
    apply: [
      'The shadcn context menu is built on Radix and supports the keyboard shortcut.',
      'Put the same actions in a visible dropdown menu or toolbar next to the content.',
    ],
    sources: [apg('patterns/menubar', 'Menu and Menubar pattern'), radix('context-menu', 'Context Menu')],
  },
  [`${base}/overlays/menus/command-palette`]: {
    summary:
      'A command palette is a search box for pages and actions. Power users love it, but it must not replace visible navigation.',
    rule: 'Open on Ctrl+K or Cmd+K and from a visible button. Show results as a listbox with keyboard selection.',
    points: [
      'Announce the shortcut on the trigger with `aria-keyshortcuts`.',
      'Group results by type, such as Pages and Actions.',
      'Show an empty state when nothing matches, with a hint on what to try.',
    ],
    apply: [
      'The Clear Paper command palette opens on Ctrl+K or Cmd+K and from the search button in the header.',
      'It lists every page in `siteNav`, including all knowledge topics, and the text size options.',
    ],
    sources: [
      apg('patterns/combobox', 'Combobox pattern'),
      { label: 'cmdk on GitHub', href: 'https://github.com/pacocoursey/cmdk' },
    ],
  },
  [`${base}/data-display/tables/sorting`]: {
    summary:
      'Sorting lets people order rows by a column. The current sort must be clear both visually and to screen readers.',
    rule: 'Make each sortable header a button and set `aria-sort` on the sorted column header.',
    points: [
      '`aria-sort` takes `ascending`, `descending` or `none`.',
      'Show the direction with an arrow icon, not only with colour.',
      'Multi-column sort needs a hint, such as "Shift-click to add a column".',
    ],
    apply: [
      'The DataGrid sets `aria-sort` on headers and shows an arrow icon for the direction.',
      'Shift with a click adds a second sort column.',
    ],
    sources: [
      apg('patterns/table/examples/sortable-table', 'Sortable table example'),
      {
        label: 'TanStack Table: Sorting guide',
        href: 'https://tanstack.com/table/latest/docs/guide/sorting',
      },
    ],
  },
  [`${base}/data-display/tables/filtering`]: {
    summary:
      'Filters cut a long table down to the rows that matter. People need to know a filter is on and how many rows remain.',
    rule: 'Label every filter, show the active filters, and announce the result count in a live region.',
    points: [
      'A global search and per-column filters can work together.',
      'Show "Showing 42 of 600 rows" so the effect is clear.',
      'Offer one action to clear all filters, and an empty state when nothing matches.',
    ],
    apply: [
      'The DataGrid has a global search, column filters and a row count.',
      'The active search term is shown in words above the table, next to the row count.',
    ],
    sources: [
      wcag('status-messages', 'Status Messages'),
      {
        label: 'TanStack Table: Column filtering guide',
        href: 'https://tanstack.com/table/latest/docs/guide/column-filtering',
      },
    ],
  },
  [`${base}/data-display/tables/virtualization`]: {
    summary: 'Virtualization renders only the rows on screen, so tables with thousands of rows stay fast.',
    rule: 'Tell assistive technology the full size with `aria-rowcount` and the position with `aria-rowindex`.',
    points: [
      'Without these attributes a screen reader thinks the table has only the visible rows.',
      'Browser find (Ctrl+F) cannot see rows that are not rendered. Offer a search field.',
      'Below a few hundred rows, plain rendering is simpler and fully accessible.',
    ],
    apply: [
      'The DataGrid uses TanStack Virtual and sets `aria-rowcount` on the table.',
      'Its global search covers every row, not only the rendered ones.',
    ],
    sources: [
      mdn('Web/Accessibility/ARIA/Reference/Attributes/aria-rowcount', 'aria-rowcount'),
      { label: 'TanStack Virtual docs', href: 'https://tanstack.com/virtual/latest' },
    ],
  },
  [`${base}/data-display/charts/line-chart`]: {
    summary:
      'A line chart shows change over time. Each line needs a label and a style that does not depend on colour.',
    rule: 'Give the chart a title, label the axes with units, and use direct labels or markers per line.',
    points: [
      'Start the value axis at zero unless the change is the point and the axis is clearly marked.',
      'More than four or five lines become a tangle. Split them into small charts.',
      'Turn off animation when the user prefers reduced motion.',
    ],
    apply: [
      'The EChart component uses the "clear-paper" theme and turns animation off under `prefers-reduced-motion`.',
      'Each chart has a visible title that is also its accessible name.',
    ],
    sources: [echarts('series-line', 'series-line'), wcag('non-text-content', 'Non-text Content')],
  },
  [`${base}/data-display/charts/bar-chart`]: {
    summary: 'A bar chart compares amounts across categories. Length is the easiest visual measure to read.',
    rule: 'Start bars at zero, sort them by value when order has no meaning, and print the value on each bar.',
    points: [
      'Horizontal bars leave room for long category labels.',
      'Reference lines, such as a 4.5:1 threshold, need their own text label.',
      'Use one colour for one series. Colour each bar only when colour adds meaning.',
    ],
    apply: [
      'The article template shows a horizontal bar chart of ten contrast ratios with threshold lines.',
      'Each bar prints its value at the end, in `--foreground` on a card background.',
    ],
    sources: [echarts('series-bar', 'series-bar'), echarts('series-bar.markLine', 'series-bar.markLine')],
  },
  [`${base}/data-display/charts/table-fallback`]: {
    summary:
      'A chart is a picture of data. Some readers need the numbers themselves, so every chart should offer its data as a table.',
    rule: 'Provide a text alternative for every chart: a summary and the underlying data. WCAG 1.1.1.',
    points: [
      'A canvas chart is invisible to screen readers without a label and a data table.',
      'The table also helps readers with low vision who zoom in to read exact values.',
      'A collapsible table keeps the page short while the data stays one click away.',
    ],
    apply: [
      'The EChart component takes a `table` prop and renders it in a Collapsible under the chart.',
      'The chart itself is `role="img"` with its title as the accessible name.',
    ],
    sources: [wcag('non-text-content', 'Non-text Content'), wai('images/complex', 'Complex Images')],
  },
};
