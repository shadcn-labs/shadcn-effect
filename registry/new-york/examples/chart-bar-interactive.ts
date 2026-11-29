import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/registry/new-york/ui/card"
import { BarChart, type ChartConfig } from "@/registry/new-york/ui/chart"

// Three months of daily visitors, generated the same way on the server and in the browser.
const chartData = Array.from({ length: 91 }, (_, day) => {
  const date = new Date(Date.UTC(2024, 3, 1 + day))
  return {
    date: date.toISOString().slice(0, 10),
    desktop: Math.round(250 + 180 * Math.sin(day / 6) + ((day * 37) % 90)),
    mobile: Math.round(200 + 140 * Math.cos(day / 7) + ((day * 53) % 80))
  }
})

const chartConfig = {
  views: { label: "Page Views" },
  desktop: { label: "Desktop", color: "var(--chart-2)" },
  mobile: { label: "Mobile", color: "var(--chart-1)" }
} satisfies ChartConfig

const Series = Schema.Literals(["desktop", "mobile"])

const ChartBarInteractiveMessage = UiSchema.TaggedEnum({ PickedSeries: { series: Series } })

const total = (key: "desktop" | "mobile") => chartData.reduce((sum, datum) => sum + datum[key], 0)

const shortDate = (date: string) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" })

/** Pick the series in the header; the chart shows one at a time. */
export const ChartBarInteractive = Html.component({
  name: "ChartBarInteractive",
  model: Schema.Struct({ series: Series }),
  message: ChartBarInteractiveMessage
}).make({
  init: () => ({ series: "desktop" as const }),
  update: { PickedSeries: ($, { series }) => $.evolve({ series }) },
  view: (h, model) =>
    Card(h, { class: "py-0" }).children(
      CardHeader(h, { class: "flex flex-col items-stretch border-b p-0! sm:flex-row" }).children(
        h.div.class("flex flex-1 flex-col justify-center gap-1 px-6 pt-4 pb-3 sm:py-0!").children(
          CardTitle(h).children("Bar Chart - Interactive"),
          CardDescription(h).children("Showing total visitors for the last 3 months")
        ),
        h.div.class("flex").children(
          (["desktop", "mobile"] as const).map((key) =>
            h.button
              .key(key)
              .class(
                "data-[active=true]:bg-muted/50 relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-6"
              )
              .attrs({ type: "button", "data-active": String(model.series === key) })
              .on("click", () => ChartBarInteractiveMessage.PickedSeries({ series: key }))
              .children(
                h.span.class("text-muted-foreground text-xs").children(chartConfig[key].label),
                h.span.class("text-lg leading-none font-bold sm:text-3xl").children(total(key).toLocaleString())
              )
          )
        )
      ),
      CardContent(h, { class: "px-2 sm:p-6" }).children(
        BarChart(h, {
          config: chartConfig,
          data: chartData,
          xKey: "date",
          series: [model.series],
          radius: 2,
          class: "aspect-auto h-[250px] w-full",
          xAxis: { format: shortDate },
          tooltip: {
            labelFormat: (date) => new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          }
        })
      )
    )
})
