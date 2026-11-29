import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { AreaChart, type ChartConfig } from "@/registry/new-york/ui/chart"

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 }
]

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" }
} satisfies ChartConfig

/** Area Chart - Legend. */
export const ChartAreaLegend = Html.component({
  name: "ChartAreaLegend",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Area Chart - Legend"),
        CardDescription(h).children("Showing total visitors for the last 6 months")
      ),
      CardContent(h).children(
        AreaChart(h, { config: chartConfig, data: chartData, xKey: "month", series: ["mobile", "desktop"], stacked: true, legend: true, xAxis: { format: (month) => month.slice(0, 3) }, tooltip: { indicator: "line" } })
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
