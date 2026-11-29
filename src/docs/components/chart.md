---
title: Chart
description: Beautiful charts. Built with SVG. Copy and paste into your apps.
---

::ComponentPreview{name="chart-bar-multiple"}

## Installation

::InstallCommand{name="chart"}

Or copy the source into `components/ui/chart.ts`:

::ComponentSource{name="chart"}

## Usage

shadcn/ui's chart wraps Recharts. Effect UI has no Recharts, so this chart draws the common kinds itself, with SVG for curves and HTML for bars, labels and tooltips. It keeps shadcn/ui's `ChartConfig`, colours and tooltip look, and its tooltips show on hover with CSS alone, so the server renders the same chart the browser shows.

```ts
import { BarChart, type ChartConfig } from "@/components/ui/chart"

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 }
]

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" }
} satisfies ChartConfig

BarChart(h, {
  config: chartConfig,
  data: chartData,
  xKey: "month",
  series: ["desktop", "mobile"],
  xAxis: { format: (month) => month.slice(0, 3) },
  class: "min-h-[200px] w-full"
})
```

| Chart | Draws |
| --- | --- |
| `AreaChart` | Filled curves, `stacked`, with `gradient` fills and `curve` `natural`, `linear` or `step`. |
| `BarChart` | Bars side by side or `stacked`, negative values, `layout: "horizontal"`, `labels`, per-datum `barColor`. |
| `LineChart` | Lines with `dots` and `labels`. |
| `PieChart` | Pies and donuts (`innerRadius`), with `centerLabel`, `labels` and an `activeIndex`. |
| `RadarChart` | Polygons over spokes, `gridType: "circle"`, lines only with `fillOpacity: 0`. |
| `RadialChart` | Rings per datum, or `stacked` series in one ring, with `background`, `grid` and `centerLabel`. |

Every chart takes `tooltip` (`false`, or `indicator`, `hideLabel`, `hideIndicator`, `labelFormat`, `valueFormat`) and `legend`.

## Colours

Each key of `config` becomes `--color-<key>` on the chart's container. Use the theme's `--chart-1` to `--chart-5`, any CSS colour, or a `theme` with `light` and `dark` colours. Your own markup inside a `ChartContainer` can read them too: `fill-(--color-desktop)`.

## Building blocks

`ChartContainer`, `ChartTooltipContent` and `ChartLegendContent` are exported, for a chart the functions above don't draw.

See every kind on the [charts page](/charts).
