---
title: A text-size control that never flashes
description: How cp-init.js applies a saved text size before the first paint on static pages.
date: 2026-11-27
authors: priya
tags:
  - accessibility
  - typography
  - performance
excerpt: A blocking script of 40 lines sets the saved size before the browser paints, so readers never see the page jump.
---

Many readers with low vision zoom every page. A site-level text-size control helps, but only if it does not flash. If the page paints at 100 percent and then jumps to 150 percent, the reader loses their place.

## The problem with hydration

A React control can read `localStorage`, but only after the bundle loads and hydrates. On a static site, that is too late. The first paint has already happened.

## The fix: a tiny blocking script

`cp-init.js` is a plain script in `<head>`, loaded without `defer` or `async`. It runs before the body is parsed:

1. It reads `cp-text-size` from `localStorage`.
2. It checks the value against the five allowed steps: 100, 112.5, 125, 137.5 and 150.
3. It sets `font-size` and `data-text-size` on `<html>`.
4. It exposes `window.cpTextSize` with `get` and `set`, so the React control can change the size later.

If storage is blocked, the script falls back to 100 percent and keeps working for the current page.

## Why rem units matter

The control only changes the root font size. Every size, gap and control height in the theme uses rem, so the whole layout scales together. A fixed pixel height on a button would clip its label at 150 percent, which is why the theme bans fixed heights on text containers.

## One setting everywhere

The same script runs on the showcase, the Starlight docs and this blog. Pick a size with the control in the showcase header, and every page you open next uses it, including the docs and this blog. The [accessibility page](/docs/theme/accessibility/) covers the rest of the low-vision rules.
