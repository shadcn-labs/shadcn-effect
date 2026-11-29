import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { BarChart, type ChartConfig } from "@/registry/new-york/ui/chart"

const chartData = [
  { month: "January", visitors: 186 },
  { month: "February", visitors: 205 },
  { month: "March", visitors: -207 },
  { month: "April", visitors: 173 },
  { month: "May", visitors: -209 },
  { month: "June", visitors: 214 }
]

const chartConfig = {
  visitors: { label: "Visitors" }
} satisfies ChartConfig

/** Bar Chart - Negative. */
export const ChartBarNegative = Html.component({
  name: "ChartBarNegative",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h).children(
      CardHeader(h).children(
        CardTitle(h).children("Bar Chart - Negative"),
        CardDescription(h).children("January - June 2024")
      ),
      CardContent(h).children(
        BarChart(h, { config: chartConfig, data: chartData, xKey: "month", series: ["visitors"], xAxis: false, labels: true, barColor: (datum) => (Number(datum["visitors"]) > 0 ? "var(--chart-1)" : "var(--chart-2)"), tooltip: { hideLabel: true, hideIndicator: true } })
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
