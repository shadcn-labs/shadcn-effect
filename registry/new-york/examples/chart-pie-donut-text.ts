import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { PieChart, type ChartConfig } from "@/registry/new-york/ui/chart"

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

/** Pie Chart - Donut with Text. */
export const ChartPieDonutText = Html.component({
  name: "ChartPieDonutText",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h, { class: "flex flex-col" }).children(
      CardHeader(h, { class: "items-center pb-0" }).children(
        CardTitle(h).children("Pie Chart - Donut with Text"),
        CardDescription(h).children("January - June 2024")
      ),
      CardContent(h, { class: "flex-1 pb-0" }).children(
        PieChart(h, { config: chartConfig, data: chartData, nameKey: "browser", valueKey: "visitors", innerRadius: 60, centerLabel: { value: chartData.reduce((sum, { visitors }) => sum + visitors, 0).toLocaleString(), label: "Visitors" }, class: "mx-auto aspect-square max-h-[250px]" })
      ),
      CardFooter(h, { class: "flex-col gap-2 text-sm" }).children(
        h.div.class("flex items-center gap-2 leading-none font-medium").children(
          "Trending up by 5.2% this month",
          Icon(h, TrendingUpIcon, { class: "size-4" })
        ),
        h.div.class("text-muted-foreground leading-none").children("Showing total visitors for the last 6 months")
      )
    )
})
