import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Slider } from "@/registry/new-york/ui/slider"

const SliderDemoMessage = UiSchema.TaggedEnum({ MovedSlider: { value: Schema.Number } })

export const SliderDemo = Html.component({
  name: "SliderDemo",
  model: Schema.Struct({ value: Schema.Number }),
  message: SliderDemoMessage
}).make({
  init: () => ({ value: 50 }),
  update: {
    MovedSlider: ($, { value }) => $.evolve({ value })
  },
  view: (h, model) =>
    Slider(h, {
      props: { value: model.value, max: 100, step: 1 },
      thumbLabels: ["Value"],
      class: "w-[60%]",
      onEmit: {
        Moved: ({ value }) => SliderDemoMessage.MovedSlider({ value: value as number }),
        Committed: () => undefined
      }
    })
})
