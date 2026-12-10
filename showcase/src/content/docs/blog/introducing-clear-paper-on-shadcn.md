---
title: Clear Paper is now a shadcn/ui theme
description: Clear Paper moves from a standalone stylesheet to a theme on shadcn/ui, Starlight and Basecoat.
date: 2026-12-09
authors:
  - team
  - ananya
tags:
  - release
  - shadcn
featured: true
excerpt: Clear Paper 0.3 uses shadcn variable names, so every shadcn component picks up the palette with no extra classes.
---

Clear Paper started as one standalone stylesheet. Version 0.3 turns it into a theme on shadcn/ui, Astro Starlight and Basecoat.

## What changed

- The palette uses the exact shadcn variable names, such as `--primary`, `--muted-foreground` and `--sidebar-accent`.
- Extra tokens cover links, status colors, text selection and a sixth chart color.
- Starlight docs and this blog use the same colors and fonts through `web/starlight-theme.css`.
- Charts use Apache ECharts 6 with a generated `clear-paper` theme.
- A text-size control lets readers scale text from 100 to 150 percent.

## What stayed the same

Clear Paper is still light only. Focus is still visible everywhere. Every color still comes from one file, `tokens/tokens.json`.

## Try it

Read the [shadcn/ui install guide](/docs/getting-started/install/), or browse the [component gallery](/gallery) to see every component in the theme.
