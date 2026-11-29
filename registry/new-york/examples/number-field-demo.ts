import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { NumberField } from "@/registry/new-york/ui/number-field"

const NumberFieldDemoMessage = UiSchema.TaggedEnum({ UpdatedQuantity: { value: Schema.NullOr(Schema.Number) } })

export const NumberFieldDemo = Html.component({
  name: "NumberFieldDemo",
  model: Schema.Struct({ quantity: Schema.NullOr(Schema.Number) }),
  message: NumberFieldDemoMessage
}).make({
  init: () => ({ quantity: 3 }),
  update: {
    UpdatedQuantity: ($, { value }) => $.evolve({ quantity: value })
  },
  view: (h, model) =>
    h.div.class("grid w-40 gap-3").children(
      Label(h).attr("for", "quantity").children("Quantity"),
      NumberField(h, {
        props: { value: model.quantity, min: 0, max: 99 },
        attrs: { id: "quantity" },
        onEmit: {
          Updated: ({ value }) => NumberFieldDemoMessage.UpdatedQuantity({ value }),
          Committed: () => undefined
        }
      }),
      h.p.class("text-muted-foreground text-xs tabular-nums").children(`In the Model: ${model.quantity ?? "empty"}`)
    )
})
