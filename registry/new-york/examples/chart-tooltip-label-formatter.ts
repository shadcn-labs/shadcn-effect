import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { BarChart, type ChartConfig } from "@/registry/new-york/ui/chart"

const chartData = [
  { date: "2024-07-15", running: 450, swimming: 300 },
  { date: "2024-07-16", running: 380, swimming: 420 },
  { date: "2024-07-17", running: 520, swimming: 120 },
  { date: "2024-07-18", running: 140, swimming: 550 },
  { date: "2024-07-19", running: 600, swimming: 350 },
  { date: "2024-07-20", running: 480, swimming: 400 }
]

const chartConfig = {
  running: { label: "Running", color: "var(--chart-1)" },
  swimming: { label: "Swimming", color: "var(--chart-2)" }
} satisfies ChartConfig

/** Tooltip - Label Formatter. */
export const ChartTooltipLabelFormatter = Html.component({
  name: "ChartTooltipLabelFormatter",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Tooltip - Label Formatter"),
        CardDescription(h).children("Tooltip with label formatter.")
      ),
      CardContent(h).children(
        BarChart(h, { config: chartConfig, data: chartData, xKey: "date", series: ["running", "swimming"], stacked: true, xAxis: { format: (date) => new Date(date).toLocaleDateString("en-US", { weekday: "short" }) }, tooltip: { labelFormat: (date) => new Date(date).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" }) } })
      ),
      CardFooter(h, { class: "flex-col items-start gap-2 text-sm" }).children(
        h.div.class("flex items-center gap-2 leading-none font-medium").children(
          "Trending up by 5.2% this month",
          Icon(h, TrendingUpIcon, { class: "size-4" })
        ),
        h.div.class("text-muted-foreground leading-none").children("Showing total visitors for the last 6 months")
      )
    )
})
