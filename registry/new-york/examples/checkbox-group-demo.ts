import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import { CheckboxGroup, CheckboxGroupRoot } from "@/registry/new-york/ui/checkbox-group"
import { Label } from "@/registry/new-york/ui/label"

const apples = [
  { value: "fuji", label: "Fuji" },
  { value: "gala", label: "Gala" },
  { value: "granny-smith", label: "Granny Smith" }
] as const

const allApples = apples.map((apple) => apple.value)

const CheckboxGroupDemoMessage = UiSchema.TaggedEnum({
  UpdatedApples: { value: Schema.Array(Schema.String) }
})

export const CheckboxGroupDemo = Html.component({
  name: "CheckboxGroupDemo",
  model: Schema.Struct({ apples: Schema.Array(Schema.String) }),
  message: CheckboxGroupDemoMessage
}).make({
  init: () => ({ apples: ["fuji"] }),
  update: {
    UpdatedApples: ($, { value }) => $.evolve({ apples: value })
  },
  view: (h, model) =>
    CheckboxGroup(h, {
      props: { value: model.apples, allValues: allApples, name: "apple" },
      onEmit: { Updated: ({ value }) => CheckboxGroupDemoMessage.UpdatedApples({ value }) },
      view: (checkboxGroup) =>
        CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "apples-caption").children(
          h.div.class("flex items-center gap-3").children(
            Checkbox(h, { key: "all", props: { parent: true, id: "apples-all" } }),
            Label(h).attr("for", "apples-all").attr("id", "apples-caption").children("Apples")
          ),
          apples.map((apple) =>
            h.div.key(apple.value).class("ml-6 flex items-center gap-3").children(
              Checkbox(h, { key: apple.value, props: { value: apple.value, id: `apple-${apple.value}` } }),
              Label(h).attr("for", `apple-${apple.value}`).children(apple.label)
            )
          )
        )
    })
})
