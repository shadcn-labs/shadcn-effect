import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Slider } from "@/registry/new-york/ui/slider"

const SliderRangeMessage = UiSchema.TaggedEnum({ MovedPriceRange: { value: Schema.Array(Schema.Number) } })

export const SliderRange = Html.component({
  name: "SliderRange",
  model: Schema.Struct({ range: Schema.Array(Schema.Number) }),
  message: SliderRangeMessage
}).make({
  init: () => ({ range: [25, 75] }),
  update: {
    MovedPriceRange: ($, { value }) => $.evolve({ range: value })
  },
  view: (h, model) =>
    h.div.class("flex w-[60%] flex-col gap-3").children(
      Slider(h, {
        props: { value: model.range, max: 100, step: 5, minStepsBetweenValues: 1 },
        thumbLabels: ["Minimum price", "Maximum price"],
        onEmit: {
          Moved: ({ value }) => SliderRangeMessage.MovedPriceRange({ value: typeof value === "number" ? [value] : value }),
          Committed: () => undefined
        }
      }),
      h.p.class("text-muted-foreground text-sm tabular-nums").children(`$${model.range[0]} – $${model.range[1]}`)
    )
})
