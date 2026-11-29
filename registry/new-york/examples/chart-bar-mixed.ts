import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { BarChart, type ChartConfig, chartColor } from "@/registry/new-york/ui/chart"

const chartData = [
  { browser: "chrome", visitors: 275 },
  { browser: "safari", visitors: 200 },
  { browser: "firefox", visitors: 187 },
  { browser: "edge", visitors: 173 },
  { browser: "other", visitors: 90 }
]

const chartConfig = {
  visitors: { label: "Visitors" },
  chrome: { label: "Chrome", color: "var(--chart-1)" },
  safari: { label: "Safari", color: "var(--chart-2)" },
  firefox: { label: "Firefox", color: "var(--chart-3)" },
  edge: { label: "Edge", color: "var(--chart-4)" },
  other: { label: "Other", color: "var(--chart-5)" }
} satisfies ChartConfig

/** Bar Chart - Mixed. */
export const ChartBarMixed = Html.component({
  name: "ChartBarMixed",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Bar Chart - Mixed"),
        CardDescription(h).children("January - June 2024")
      ),
      CardContent(h).children(
        BarChart(h, { config: chartConfig, data: chartData, xKey: "browser", series: ["visitors"], layout: "horizontal", yAxis: { format: (browser) => chartConfig[browser as keyof typeof chartConfig].label }, barColor: (datum) => chartColor(String(datum["browser"])), tooltip: { hideLabel: true } })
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
