import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { NumberField } from "@/registry/new-york/ui/number-field"

const NumberFieldCurrencyMessage = UiSchema.TaggedEnum({ UpdatedPrice: { value: Schema.NullOr(Schema.Number) } })

/** Formatted for a locale as the user types and commits. Shift steps by 10. */
export const NumberFieldCurrency = Html.component({
  name: "NumberFieldCurrency",
  model: Schema.Struct({ price: Schema.NullOr(Schema.Number) }),
  message: NumberFieldCurrencyMessage
}).make({
  init: () => ({ price: 24.5 }),
  update: {
    UpdatedPrice: ($, { value }) => $.evolve({ price: value })
  },
  view: (h, model) =>
    h.div.class("grid w-48 gap-3").children(
      Label(h).attr("for", "price").children("Price"),
      NumberField(h, {
        props: {
          value: model.price,
          min: 0,
          step: 0.5,
          largeStep: 10,
          locale: "en-US",
          format: { style: "currency", currency: "EUR" }
        },
        attrs: { id: "price" },
        onEmit: {
          Updated: ({ value }) => NumberFieldCurrencyMessage.UpdatedPrice({ value }),
          Committed: () => undefined
        }
      })
    )
})
