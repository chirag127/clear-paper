---
title: Why our link blue is 3:1 against body text
description: How Clear Paper picked a link color that works without an underline at rest.
date: 2026-12-04
authors: marcus
tags:
  - accessibility
  - color
excerpt: Links without an underline must stand out from the text around them. Here is how we checked #2F5FD0 against #1A1713.
---

Clear Paper links have no underline at rest. That choice has a cost: readers must tell a link from plain text by color alone until they hover or focus it.

## The rule

WCAG technique G183 allows links without an underline when two things are true:

1. The link color has 3:1 contrast against the surrounding text.
2. The link shows a non-color cue, such as an underline, on hover and on keyboard focus.

Clear Paper does both. The link color `#2F5FD0` is 3.11:1 against the body text `#1A1713`. Links underline on hover and on `:focus-visible`.

## Why not a darker blue

A darker blue reads better as text, but it moves closer to the near-black body text. `#1F45A8`, our hover color, is 7.93:1 on the canvas but only about 2:1 against body text. That is too close to tell apart at rest.

So the pair works as a team:

| Color | Role | On canvas | Against body text |
| --- | --- | --- | --- |
| `#2F5FD0` | Link at rest | 5.35:1 | 3.11:1 |
| `#1F45A8` | Link on hover, focus and accent | 7.93:1 | about 2:1, but underlined |

## The accent exception

On the accent surface `#E9E1D0`, the rest color drops to 4.40:1, under the 4.5:1 text floor. On accent backgrounds we use `#1F45A8` for links instead. The [colors page](/docs/theme/colors/) lists every pair.
