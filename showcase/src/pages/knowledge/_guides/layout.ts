import { apg, type GuideMap, mdn, nng, wai, wcag } from './sources';

const base = '/knowledge/layout';

export const layoutGuides: GuideMap = {
  [`${base}/navigation/header/mega-menu`]: {
    summary:
      'A mega menu shows a whole section of the site in one panel. It saves clicks, but only if it opens on purpose and stays open while you use it.',
    rule: 'Open on a short hover delay, a click or the keyboard. Keep it open while the pointer is inside. Close on Escape. WCAG 1.4.13.',
    points: [
      'Content that appears on hover must be dismissable, hoverable and persistent (WCAG 1.4.13).',
      'A delay of about 150ms stops panels from flashing open when the pointer only passes over the bar.',
      'The top-level label should still be a link to the category page, so the menu is a shortcut, not the only path.',
    ],
    apply: [
      'The Clear Paper mega menu opens after 150ms on hover, pins open on a chevron click and closes on Escape.',
      'Enter and the arrow keys open a panel. Clicking the label goes to the category page.',
    ],
    sources: [
      wcag('content-on-hover-or-focus', 'Content on Hover or Focus'),
      nng('mega-menus-work-well', 'Mega Menus Work Well for Site Navigation'),
      apg('patterns/disclosure/examples/disclosure-navigation', 'Disclosure navigation menu'),
    ],
  },
  [`${base}/navigation/header/sticky-rules`]: {
    summary:
      'A sticky header saves scrolling on large screens. At high zoom it can cover half the window and hide the focused element.',
    rule: 'Make the header sticky only when there is room, and never let it cover the element that has focus. WCAG 2.4.11.',
    points: [
      'At 400% zoom a 64px header takes the space of a 256px header on a normal screen.',
      'Use `scroll-padding-top` so in-page links and focus do not land under the header.',
      'Keep a sticky header short. One row of controls is enough.',
    ],
    apply: [
      'The header is `lg:sticky` only, which is 64rem and wider. Zooming in shrinks the CSS width, so it stops sticking.',
      'Below 64rem the header scrolls away with the page.',
    ],
    sources: [
      wcag('focus-not-obscured-minimum', 'Focus Not Obscured (Minimum)'),
      mdn('Web/CSS/scroll-padding-top', 'scroll-padding-top'),
    ],
  },
  [`${base}/navigation/header/mobile-sheet`]: {
    summary:
      'On small screens the full menu moves into a sheet that slides over the page. It shows the same tree as the desktop menu.',
    rule: 'Open the sheet from a labelled menu button, trap focus inside it, and return focus to the button when it closes.',
    points: [
      'The button needs a text name such as "Open menu", not only a hamburger icon.',
      'A full-width sheet leaves room for long labels at high zoom.',
      'Every page in the desktop menu must also be reachable from the sheet.',
    ],
    apply: [
      'Below 64rem a menu button opens the MobileNav sheet with the same `siteNav` tree as the mega menu.',
      'The sheet is a Radix dialog, so it traps focus and closes on Escape.',
    ],
    sources: [
      apg('patterns/dialog-modal', 'Dialog (Modal) pattern'),
      nng('hamburger-menus', 'Hamburger Menus'),
    ],
  },
  [`${base}/navigation/sidebar/nested-levels`]: {
    summary:
      'A section sidebar shows where a page sits in a deep tree. Each branch opens and closes on its own.',
    rule: 'Make each label a link and give each branch a separate toggle button with its own name.',
    points: [
      'If the label both opens a branch and navigates, users cannot do one without the other.',
      'Indent each level a little and keep lines aligned, so the tree reads at a glance.',
      'Open the ancestors of the current page by default.',
    ],
    apply: [
      'This sidebar renders any depth. Each chevron is a button named "Expand" or "Collapse" plus the topic.',
      'Arrow keys move through visible links. Right opens a branch and Left closes it or moves to the parent.',
      'A filter field narrows the tree and highlights matches.',
    ],
    sources: [
      apg('patterns/disclosure', 'Disclosure pattern'),
      apg('patterns/treeview', 'Tree View pattern'),
    ],
  },
  [`${base}/navigation/sidebar/icon-rail`]: {
    summary:
      'A sidebar can fold to a narrow rail of icons. That gives the content more room while keeping the sections one click away.',
    rule: 'Every rail icon needs an accessible name and a tooltip, and the fold state should persist.',
    points: [
      'Icons alone are ambiguous. A tooltip on hover and focus shows the label.',
      'The fold button should say what it will do: "Collapse sidebar" or "Expand sidebar".',
      'Remember the choice, so the sidebar does not spring open on every page.',
    ],
    apply: [
      'Ctrl+B or Cmd+B folds this sidebar. The footer button does the same.',
      'The state is saved in `localStorage` as `cp-sidebar-collapsed`. Open branches are saved too.',
    ],
    sources: [
      wcag('name-role-value', 'Name, Role, Value'),
      mdn('Web/API/Window/localStorage', 'localStorage'),
    ],
  },
  [`${base}/navigation/sidebar/active-state`]: {
    summary:
      'The current page must stand out in the sidebar. Colour alone is not enough, and screen readers need to hear it too.',
    rule: 'Mark the current link with `aria-current="page"` and a visual cue that is not only colour. WCAG 1.4.1.',
    points: [
      'Bold text, an inset bar or a background shape all work as non-colour cues.',
      'Ancestors of the current page can get a lighter cue, so the path is visible.',
      'Scroll the current item into view when the sidebar is long.',
    ],
    apply: [
      'The current page here is semibold with a 3px inset bar and `aria-current="page"`.',
      'Its ancestors are medium weight, and the sidebar scrolls the current link into view on load.',
    ],
    sources: [
      wcag('use-of-color', 'Use of Color'),
      mdn('Web/Accessibility/ARIA/Reference/Attributes/aria-current', 'aria-current'),
    ],
  },
  [`${base}/page-structure/landmarks/skip-link`]: {
    summary:
      'A skip link lets keyboard users jump past the header to the main content. It is the first stop when you press Tab.',
    rule: 'Put a "Skip to main content" link first in the page, visible on focus. WCAG 2.4.1 Bypass Blocks, level A.',
    points: [
      'The link can be hidden until it gets focus, but it must then appear on top of the page.',
      'The target should be the `main` element with `tabindex="-1"`, so focus really moves there.',
      'One skip link is usually enough when the page has good landmarks.',
    ],
    apply: [
      'BaseLayout starts with a skip link to `#main` that shows on focus with the canvas colour behind it.',
      'Press Tab on this page to see it.',
    ],
    sources: [
      wcag('bypass-blocks', 'Bypass Blocks'),
      { label: 'WebAIM: Skip Navigation Links', href: 'https://webaim.org/techniques/skipnav/' },
    ],
  },
  [`${base}/page-structure/landmarks/main-region`]: {
    summary:
      'The `main` element holds the unique content of the page. Screen readers offer a shortcut straight to it.',
    rule: 'Use exactly one `main` per page, and put the page H1 inside it.',
    points: [
      'Header, navigation and footer stay outside `main`.',
      'Landmarks let screen reader users list and jump between page regions.',
      'Name extra `nav` landmarks with `aria-label`, such as "Main" and "In this section".',
    ],
    apply: [
      'BaseLayout renders one `main id="main"` for every page.',
      'The header nav is named "Main" and the sidebar nav is named by its visible heading.',
    ],
    sources: [
      wai('page-structure/regions', 'Page Regions'),
      mdn('Web/HTML/Element/main', 'The main element'),
    ],
  },
  [`${base}/page-structure/landmarks/footer-region`]: {
    summary: 'The footer holds links people look for last: docs, source code, contact and legal notes.',
    rule: 'Use one page-level `footer` with headed groups of links.',
    points: [
      'A page-level `footer` becomes the `contentinfo` landmark.',
      'Headings inside the footer let screen reader users jump to each group.',
      'Keep footer links real. A footer full of dead links erodes trust.',
    ],
    apply: [
      'SiteFooter groups links under H2 headings and stacks the groups on small screens.',
      'External links in the footer open in the same tab.',
    ],
    sources: [
      wai('page-structure/regions', 'Page Regions'),
      mdn('Web/HTML/Element/footer', 'The footer element'),
    ],
  },
  [`${base}/page-structure/breadcrumbs/trail-order`]: {
    summary:
      'Breadcrumbs show the path from the home page to the current page. They help when people arrive from search.',
    rule: 'List ancestors in order from the top, inside a `nav` named "Breadcrumb", as an ordered list.',
    points: [
      'Breadcrumbs show the site hierarchy, not the browsing history.',
      'Separators are decoration. Hide them from screen readers.',
      'Place the trail above the page heading.',
    ],
    apply: [
      'Knowledge pages build their trail from the tree: Home, Knowledge, then each ancestor.',
      'The shadcn breadcrumb hides separators with `role="presentation"`.',
    ],
    sources: [
      apg('patterns/breadcrumb', 'Breadcrumb pattern'),
      nng('breadcrumbs', 'Breadcrumbs: 11 Design Guidelines'),
    ],
  },
  [`${base}/page-structure/breadcrumbs/current-page`]: {
    summary:
      'The last crumb names the current page. It is not a link, because it would only reload the page.',
    rule: 'Render the last item as text with `aria-current="page"`.',
    points: [
      'A link to the current page wastes a tab stop and confuses screen reader users.',
      'The current crumb should match the page H1.',
      'Give it a visual cue such as body text colour instead of link colour.',
    ],
    apply: [
      'The shadcn BreadcrumbPage sets `aria-current="page"` and uses `--foreground`.',
      'Ancestor crumbs use `--link` and turn to `--link-hover` on hover and focus.',
    ],
    sources: [
      apg('patterns/breadcrumb', 'Breadcrumb pattern'),
      mdn('Web/Accessibility/ARIA/Reference/Attributes/aria-current', 'aria-current'),
    ],
  },
  [`${base}/page-structure/breadcrumbs/long-trails`]: {
    summary: 'Deep trees make long trails. On a small screen or at high zoom they can fill several lines.',
    rule: 'Keep the first item and the last two, and fold the middle into a disclosure that lists the rest.',
    points: [
      'Never cut labels with an ellipsis alone. Readers must be able to reach every level.',
      'A native `details` element works without JavaScript.',
      'On wide screens there is room for every level.',
    ],
    apply: [
      'From 5 levels, trails below 48rem keep Home and the last two crumbs. The middle levels go into an "N more" disclosure.',
      'This page has a 6-level trail. Zoom in to see it fold.',
    ],
    sources: [
      mdn('Web/HTML/Element/details', 'The details element'),
      nng('breadcrumbs', 'Breadcrumbs: 11 Design Guidelines'),
    ],
  },
  [`${base}/responsive-design/breakpoints/small-screens`]: {
    summary:
      'On phones the page becomes one column. Navigation moves into a sheet, and side panels move below or away.',
    rule: 'Design the one-column layout first, and add columns as space allows.',
    points: [
      'A 320 CSS px wide layout must work without sideways scroll (WCAG 1.4.10).',
      'Keep touch targets apart so a thumb does not hit two at once.',
      'Put the main task first in the source, so it is first on small screens too.',
    ],
    apply: [
      'The showcase uses Tailwind breakpoints: `sm` 40rem, `md` 48rem, `lg` 64rem.',
      'Knowledge pages hide the sidebar below `lg` and rely on breadcrumbs and child cards.',
    ],
    sources: [
      wcag('reflow', 'Reflow'),
      mdn('Web/CSS/CSS_media_queries/Using_media_queries', 'Using media queries'),
    ],
  },
  [`${base}/responsive-design/breakpoints/desktop-screens`]: {
    summary:
      'Wide screens have room for a sidebar and several columns. Text columns should still stay narrow.',
    rule: 'Cap the page width, and keep paragraphs to a readable measure even when the window is wide.',
    points: [
      'Very wide pages push the eye too far from one side to the other.',
      'Use extra width for navigation and related content, not for longer lines.',
      'Keep a consistent gutter between columns.',
    ],
    apply: [
      'Pages cap at `max-w-7xl` (80rem) with a 2rem gap between sidebar and content.',
      'Paragraphs keep `max-w-prose` inside the wider content column.',
    ],
    sources: [wcag('visual-presentation', 'Visual Presentation'), mdn('Web/CSS/max-width', 'max-width')],
  },
  [`${base}/responsive-design/breakpoints/high-zoom`]: {
    summary:
      'Zoom makes the CSS viewport narrower. A desktop at 200% zoom gets the tablet layout, and at 400% the phone layout.',
    rule: 'Test at 200% and 400% zoom. Nothing may clip, overlap or need sideways scroll.',
    points: [
      'Because breakpoints use rem, a larger default font size also moves you to a smaller layout sooner.',
      'Sticky and fixed parts take a bigger share of the screen as you zoom.',
      'Popovers and menus must fit inside the narrow viewport.',
    ],
    apply: [
      'At 200% zoom on a 1280px window the header stops being sticky and the hamburger menu appears.',
      'The text size control adds up to 150% on top of browser zoom.',
    ],
    sources: [wcag('reflow', 'Reflow'), wcag('resize-text', 'Resize Text')],
  },
  [`${base}/responsive-design/grids/columns`]: {
    summary:
      'Grids line content up in columns. The number of columns should follow the space, not a fixed device list.',
    rule: 'Start with one column and add columns at breakpoints, or let `auto-fill` decide from a minimum width.',
    points: [
      '`grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr))` adds columns as they fit.',
      'Columns sized in rem grow with the text, so cards do not get cramped at large font sizes.',
      'Do not reorder content visually against the source order.',
    ],
    apply: [
      'Category cards here use one column, then two from `sm`, then three from `xl`.',
      'Child topic cards use one column, then two from `md`.',
    ],
    sources: [mdn('Web/CSS/CSS_grid_layout', 'CSS grid layout'), mdn('Web/CSS/repeat', 'repeat()')],
  },
  [`${base}/responsive-design/grids/gaps`]: {
    summary:
      'Gaps separate items in a grid or flex row. Consistent gaps make a page feel calm and easy to scan.',
    rule: 'Use the `gap` property instead of margins on each item, and pick gaps from one spacing scale.',
    points: [
      '`gap` only adds space between items, never at the edges.',
      'Gaps in rem grow with the text size.',
      'Larger gaps between groups than within them show which items belong together.',
    ],
    apply: [
      'Card grids use `gap-4` (1rem), and lists inside cards use `space-y-1`.',
      'Section spacing is `mt-10`, so groups stay clearly apart.',
    ],
    sources: [mdn('Web/CSS/gap', 'gap')],
  },
  [`${base}/responsive-design/grids/containers`]: {
    summary:
      'Container queries let a component adapt to the space it has, not to the whole window. The same card can sit in a sidebar or a wide grid.',
    rule: 'Make the component a size container with `container-type: inline-size`, then style it with `@container` rules.',
    points: [
      'Media queries know the viewport. Container queries know the parent box.',
      'Container query units such as `cqi` size things relative to the container.',
      'Container queries are Baseline since 2023 in all major browsers.',
    ],
    apply: [
      'The shadcn card header is a named container, `@container/card-header`.',
      'Use container queries for components and media queries for page layout.',
    ],
    sources: [mdn('Web/CSS/CSS_containment/Container_queries', 'Container queries')],
  },
};
