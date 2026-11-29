import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Icon } from "@/registry/new-york/lib/icon"
import { TrendingUpIcon } from "@/registry/new-york/lib/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { RadarChart, type ChartConfig } from "@/registry/new-york/ui/chart"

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

/** Radar Chart - Legend. */
export const ChartRadarLegend = Html.component({
  name: "ChartRadarLegend",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Card(h, { class: "flex flex-col" }).children(
      CardHeader(h, { class: "items-center pb-0" }).children(
        CardTitle(h).children("Radar Chart - Legend"),
        CardDescription(h).children("Showing total visitors for the last 6 months")
      ),
      CardContent(h, { class: "flex-1 pb-0" }).children(
        RadarChart(h, { config: chartConfig, data: chartData, axisKey: "month", series: ["desktop", "mobile"], legend: true, tooltip: { indicator: "line" }, class: "mx-auto aspect-square max-h-[250px]" })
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
