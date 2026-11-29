import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { AreaChart, type ChartConfig } from "@/registry/new-york/ui/chart"
import { ToggleGroup, ToggleGroupItem, ToggleGroupRoot } from "@/registry/new-york/ui/toggle-group"

const chartData = Array.from({ length: 91 }, (_, day) => {
  const date = new Date(Date.UTC(2024, 3, 1 + day))
  return {
    date: date.toISOString().slice(0, 10),
    desktop: Math.round(260 + 160 * Math.sin(day / 5) + ((day * 41) % 120)),
    mobile: Math.round(180 + 120 * Math.cos(day / 8) + ((day * 29) % 100))
  }
})

const chartConfig = {
  visitors: { label: "Visitors" },
  desktop: { label: "Desktop", color: "var(--chart-1)" },
  mobile: { label: "Mobile", color: "var(--chart-2)" }
} satisfies ChartConfig

const ranges = [
  { value: "90d", label: "Last 3 months", days: 90 },
  { value: "30d", label: "Last 30 days", days: 30 },
  { value: "7d", label: "Last 7 days", days: 7 }
]

const ChartAreaInteractiveMessage = UiSchema.TaggedEnum({ PickedRange: { value: Schema.String } })

/** Pick a time range above the chart. */
export const ChartAreaInteractive = Html.component({
  name: "ChartAreaInteractive",
  model: Schema.Struct({ range: Schema.String }),
  message: ChartAreaInteractiveMessage
}).make({
  init: () => ({ range: "90d" }),
  update: { PickedRange: ($, { value }) => (value === "" ? $.model : $.evolve({ range: value })) },
  view: (h, model) => {
    const days = ranges.find((range) => range.value === model.range)?.days ?? 90
    const data = chartData.slice(-days)
    return Card(h, { class: "pt-0" }).children(
      CardHeader(h, { class: "flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row" }).children(
        h.div.class("grid flex-1 gap-1").children(
          CardTitle(h).children("Area Chart - Interactive"),
          CardDescription(h).children("Showing total visitors for the selected range")
        ),
        CardAction(h).children(
          ToggleGroup(h, {
            props: { value: [model.range], items: ranges.map(({ value }) => ({ value })) },
            onEmit: { Toggled: ({ value }) => ChartAreaInteractiveMessage.PickedRange({ value: value[0] ?? "" }) },
            view: (group) =>
              ToggleGroupRoot(h, group, { variant: "outline" }).attr("aria-label", "Time range").children(
                ranges.map((range) =>
                  ToggleGroupItem(h, group, { value: range.value, variant: "outline", size: "sm" }).key(range.value).children(range.label)
                )
              )
          })
        )
      ),
      CardContent(h, { class: "px-2 pt-4 sm:px-6 sm:pt-6" }).children(
        AreaChart(h, {
          config: chartConfig,
          data,
          xKey: "date",
          series: ["mobile", "desktop"],
          stacked: true,
          gradient: true,
          legend: true,
          class: "aspect-auto h-[250px] w-full",
          xAxis: { format: (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) },
          tooltip: { indicator: "dot", labelFormat: (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" }) }
        })
      )
    )
  }
})
