---
title: Designing a mega menu for low-vision readers
description: Hover delays, pinned panels, keyboard support and a header that scrolls away at high zoom.
date: 2026-11-10
authors: priya
tags:
  - navigation
  - accessibility
excerpt: Mega menus can trap zoomed-in readers. These six rules keep the Clear Paper header usable at 400 percent zoom.
---

Clear Paper's showcase has a deep knowledge tree: five categories, each four levels deep. A mega menu makes that tree easy to scan. It also brings risks for readers who zoom in or use a magnifier.

## Rule 1: wait before opening

Panels open after about 150ms of hover. A pointer that only passes over the header does not open a panel and cover the page.

## Rule 2: stay open while the pointer is inside

Magnifier users move slowly. A panel stays open as long as the pointer is in the trigger or the panel, so it does not close on the way down.

## Rule 3: let readers pin it

A click on the chevron pins the panel open. A click on the label goes to the category page. Two targets, two clear jobs.

## Rule 4: full keyboard support

Enter and the arrow keys open a category. Esc closes it and returns focus to its trigger. The focus ring is visible on every item.

## Rule 5: sticky only when it fits

The header is sticky only at 64rem and wider. At 400 percent zoom, the viewport is narrower than 64rem, so the header scrolls away and never covers the content.

## Rule 6: one tree, many views

Below 64rem, a menu button opens a full-width sheet with the same tree. The sidebar, breadcrumbs and Ctrl+K command palette read from the same data, so every view agrees.

Try it in the [knowledge base](/knowledge), and read the [accessibility page](/docs/theme/accessibility/) for the full list of rules.
