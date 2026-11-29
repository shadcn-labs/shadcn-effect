import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Slider } from "@/registry/new-york/ui/slider"

const SliderVerticalMessage = UiSchema.TaggedEnum({
  MovedVolume: { value: Schema.Number },
  MovedBalance: { value: Schema.Array(Schema.Number) }
})

export const SliderVertical = Html.component({
  name: "SliderVertical",
  model: Schema.Struct({ volume: Schema.Number, balance: Schema.Array(Schema.Number) }),
  message: SliderVerticalMessage
}).make({
  init: () => ({ volume: 50, balance: [25, 75] }),
  update: {
    MovedVolume: ($, { value }) => $.evolve({ volume: value }),
    MovedBalance: ($, { value }) => $.evolve({ balance: value })
  },
  view: (h, model) =>
    h.div.class("flex items-center gap-6").children(
      Slider(h, {
        key: "volume",
        props: { value: model.volume, orientation: "vertical" },
        thumbLabels: ["Volume"],
        class: "h-40",
        onEmit: {
          Moved: ({ value }) => SliderVerticalMessage.MovedVolume({ value: value as number }),
          Committed: () => undefined
        }
      }),
      Slider(h, {
        key: "balance",
        props: { value: model.balance, orientation: "vertical" },
        thumbLabels: ["Low", "High"],
        class: "h-40",
        onEmit: {
          Moved: ({ value }) => SliderVerticalMessage.MovedBalance({ value: typeof value === "number" ? [value] : value }),
          Committed: () => undefined
        }
      })
    )
})
