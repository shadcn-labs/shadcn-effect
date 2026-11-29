import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Meter } from "@/registry/new-york/ui/meter"

const usage = [
  { key: "requests", label: "Requests", value: 8200, max: 10000, text: "8,200 / 10,000" },
  { key: "bandwidth", label: "Bandwidth", value: 38, max: 100, text: "38 / 100 GB" },
  { key: "seats", label: "Seats", value: 9, max: 10, text: "9 / 10" }
]

export const MeterDemo = Html.component({
  name: "MeterDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex w-full max-w-sm flex-col gap-5").children(
      h.div.class("grid gap-1").children(
        h.h4.class("text-sm font-medium").children("Usage this month"),
        h.p.class("text-muted-foreground text-sm").children("The plan renews on the 1st.")
      ),
      usage.map((meter) =>
        Meter(h, { key: meter.key, props: { value: meter.value, max: meter.max, valueText: meter.text }, label: meter.label })
      )
    )
})
