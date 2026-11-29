import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { RadioGroupItem, RadioGroupPrimitive, RadioGroupRoot } from "@/registry/new-york/ui/radio-group"

const options = [
  { value: "default", label: "Default", id: "r1" },
  { value: "comfortable", label: "Comfortable", id: "r2" },
  { value: "compact", label: "Compact", id: "r3" }
]

const RadioGroupDemoMessage = UiSchema.TaggedEnum({ PickedDensity: { value: Schema.String } })

export const RadioGroupDemo = Html.component({
  name: "RadioGroupDemo",
  model: Schema.Struct({ density: Schema.String }),
  message: RadioGroupDemoMessage
}).make({
  init: () => ({ density: "comfortable" }),
  update: {
    PickedDensity: ($, { value }) => $.evolve({ density: value })
  },
  view: (h, model) =>
    RadioGroupPrimitive(h, {
      props: { value: model.density, items: options.map(({ value }) => ({ value })) },
      onEmit: { Picked: ({ value }) => RadioGroupDemoMessage.PickedDensity({ value }) },
      view: (radioGroup) =>
        RadioGroupRoot(h, radioGroup).attr("aria-label", "Density").children(
          options.map((option) =>
            h.div.key(option.value).class("flex items-center gap-3").children(
              RadioGroupItem(h, radioGroup, { value: option.value }).attr("id", option.id),
              Label(h).attr("for", option.id).children(option.label)
            )
          )
        )
    })
})
