import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { RadialChart, type ChartConfig } from "@/registry/new-york/ui/chart"

const chartData = [{ month: "january", desktop: 1260, mobile: 570 }]

const chartConfig = {
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" }
} satisfies ChartConfig

/** Radial Chart - Stacked. */
export const ChartRadialStacked = Html.component({
  name: "ChartRadialStacked",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h, { class: "flex flex-col" }).children(
      CardHeader(h, { class: "items-center pb-0" }).children(
        CardTitle(h).children("Radial Chart - Stacked"),
        CardDescription(h).children("January - June 2024")
      ),
      CardContent(h, { class: "flex-1 pb-0" }).children(
        RadialChart(h, { config: chartConfig, data: chartData, series: ["desktop", "mobile"], stacked: true, endAngle: 180, innerRadius: 80, outerRadius: 110, rounded: true, centerLabel: { value: (chartData[0]!.desktop + chartData[0]!.mobile).toLocaleString(), label: "Visitors" }, class: "mx-auto aspect-square max-h-[250px]" })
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
