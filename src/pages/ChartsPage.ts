import { Head } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { demos } from "#site/registry"

const kinds = [
  { kind: "area", title: "Area Charts" },
  { kind: "bar", title: "Bar Charts" },
  { kind: "line", title: "Line Charts" },
  { kind: "pie", title: "Pie Charts" },
  { kind: "radar", title: "Radar Charts" },
  { kind: "radial", title: "Radial Charts" },
  { kind: "tooltip", title: "Tooltips" }
] as const

/** Every chart example, by kind, as ui.shadcn.com/charts shows them. */
export const ChartsPage = Html.component({
  name: "ChartsPage",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  head: () => [Head.title("Charts")],
  view: (h) => {
    const names = [...demos.keys()].sort()
    return h.main.class("mx-auto w-full max-w-screen-2xl px-4 py-12 md:px-6").children(
      h.div.class("mb-10 flex flex-col gap-2").children(
        h.h1.class("text-3xl font-semibold tracking-tight md:text-4xl").children("Beautiful Charts"),
        h.p.class("text-muted-foreground max-w-2xl").children(
          "Charts drawn with SVG in Effect UI, following your theme's chart colors. Copy and paste into your apps."
        )
      ),
      h.div.class("flex flex-col gap-14").children(
        kinds.flatMap(({ kind, title }) => {
          const charts = names.filter((name) => name.startsWith(`chart-${kind}-`))
          return charts.length === 0
            ? []
            : [
              h.section.key(kind).class("flex flex-col gap-4").attr("id", kind).children(
                h.h2.class("text-xl font-semibold tracking-tight").children(title),
                h.div.class("grid gap-4 md:grid-cols-2 xl:grid-cols-3").children(
                  charts.map((name) =>
                    h.div.key(name).class("[&>*]:h-full").attr("data-demo", name).children(demos.get(name)!(h, {}))
                  )
                )
              )
            ]
        })
      )
    )
  }
})
