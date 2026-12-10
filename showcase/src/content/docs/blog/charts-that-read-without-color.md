---
title: Charts that still read without color
description: Six chart colors, marker shapes, direct labels and table fallbacks in the Clear Paper ECharts theme.
date: 2026-11-18
authors:
  - ananya
  - marcus
tags:
  - charts
  - accessibility
  - color
excerpt: Color helps, but it cannot carry meaning alone. Here is how the clear-paper ECharts theme keeps charts readable for everyone.
---

Clear Paper switched its charts to Apache ECharts 6. The generated `clear-paper` theme sets the colors, but colors are only the first layer.

## Layer 1: six colors that pass 3:1

The series order is blue `#2F5FD0`, orange `#C2410C`, green `#15803D`, purple `#7E22CE`, amber `#B45309` and teal `#0E7490`. Each one passes 3:1 for graphics on the canvas, card and muted surfaces. The lowest pair is green on muted, at 4.21:1.

## Layer 2: shapes and patterns

Two lines in similar colors can still blur together for some readers. Give each line series a different marker (`circle`, `diamond`, `triangle`). For bars, turn on ECharts decal patterns with `aria: { decal: { show: true } }`.

## Layer 3: direct labels

A legend asks the reader to match a swatch to a line. With more than three series, label each line at its end instead (`endLabel: { show: true }`). The reader then never needs to compare colors.

## Layer 4: the table

Every chart in the showcase ships its data as a real HTML table in a Collapsible. Screen reader users get exact values. Everyone else gets a way to check a point without hovering.

## Motion

The theme animates for 180ms. Under `prefers-reduced-motion: reduce`, the `EChart` component sets `animation: false`, and it updates live if the setting changes.

See the [ECharts theme page](/docs/theme/echarts/) for a live demo and the setup code.
