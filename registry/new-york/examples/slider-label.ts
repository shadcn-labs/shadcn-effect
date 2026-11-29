import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Field, Slider as SliderPrimitive } from "@effect/ui-kit"
import { Schema } from "effect"
import {
  SliderControl,
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
  SliderValue
} from "@/registry/new-york/ui/slider"

const SliderLabelMessage = UiSchema.TaggedEnum({
  MovedTemperature: { value: Schema.Number },
  CommittedTemperature: { value: Schema.Number }
})

export const SliderLabel = Html.component({
  name: "SliderLabel",
  model: Schema.Struct({ temperature: Schema.Number, committed: Schema.Number }),
  message: SliderLabelMessage
}).make({
  init: () => ({ temperature: 0.7, committed: 0.7 }),
  update: {
    MovedTemperature: ($, { value }) => $.evolve({ temperature: value }),
    CommittedTemperature: ($, { value }) => $.evolve({ committed: value })
  },
  view: (h, model) =>
    Field(h, {
      props: { described: true },
      view: (field) =>
        field.root(h.div.class("grid w-full max-w-sm gap-3")).children(
          SliderPrimitive(h, {
            props: { value: model.temperature, min: 0, max: 2, step: 0.1 },
            onEmit: {
              Moved: ({ value }) => SliderLabelMessage.MovedTemperature({ value: value as number }),
              Committed: ({ value }) => SliderLabelMessage.CommittedTemperature({ value: value as number })
            },
            view: (slider) =>
              SliderRoot(h, slider, { class: "grid gap-3" }).children(
                h.div.class("flex items-center justify-between gap-2").children(
                  field.label(h.label.class("text-sm leading-none font-medium")).children("Temperature"),
                  SliderValue(h, slider)
                ),
                SliderControl(h, slider).children(
                  SliderTrack(h, slider).children(SliderRange(h, slider)),
                  SliderThumb(h, slider, { input: field.control(h.input) })
                )
              )
          }),
          field.description(h.p.class("text-muted-foreground text-sm")).children(
            `Lower is more focused, higher is more creative. Saved: ${model.committed.toFixed(1)}`
          )
        )
    })
})
