import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet
} from "@/registry/new-york/ui/field"
import { Input } from "@/registry/new-york/ui/input"
import { Textarea } from "@/registry/new-york/ui/textarea"

const FieldDemoMessage = UiSchema.TaggedEnum({
  UpdatedField: { field: Schema.String, value: Schema.String },
  ToggledSameAsShipping: { checked: Schema.Boolean }
})

const cardFields = [
  { id: "checkout-name", label: "Name on Card", placeholder: "Evil Rabbit" },
  { id: "checkout-number", label: "Card Number", placeholder: "1234 5678 9012 3456", description: "Enter your 16-digit card number" }
]

export const FieldDemo = Html.component({
  name: "FieldDemo",
  model: Schema.Struct({ values: Schema.Record(Schema.String, Schema.String), sameAsShipping: Schema.Boolean }),
  message: FieldDemoMessage
}).make({
  init: () => ({ values: {}, sameAsShipping: true }),
  update: {
    UpdatedField: ($, { field, value }) => $.evolve({ values: (values) => ({ ...values, [field]: value }) }),
    ToggledSameAsShipping: ($, { checked }) => $.evolve({ sameAsShipping: checked })
  },
  view: (h, model) =>
    h.div.class("w-full max-w-md").children(
      h.form.children(
        FieldGroup(h).children(
          FieldSet(h).children(
            FieldLegend(h).children("Payment Method"),
            FieldDescription(h).children("All transactions are secure and encrypted"),
            FieldGroup(h).children(
              cardFields.map((field) =>
                Field(h).key(field.id).children(
                  FieldLabel(h).attr("for", field.id).children(field.label),
                  Input(h, {
                    props: { value: model.values[field.id] ?? "" },
                    onUpdate: ({ value }) => FieldDemoMessage.UpdatedField({ field: field.id, value })
                  }).attrs({ id: field.id, placeholder: field.placeholder }),
                  field.description !== undefined && FieldDescription(h).children(field.description)
                )
              ),
              h.div.class("grid grid-cols-2 gap-4").children(
                [
                  { id: "checkout-exp", label: "Expiry", placeholder: "MM/YY" },
                  { id: "checkout-cvv", label: "CVV", placeholder: "123" }
                ].map((field) =>
                  Field(h).key(field.id).children(
                    FieldLabel(h).attr("for", field.id).children(field.label),
                    Input(h, {
                      props: { value: model.values[field.id] ?? "" },
                      onUpdate: ({ value }) => FieldDemoMessage.UpdatedField({ field: field.id, value })
                    }).attrs({ id: field.id, placeholder: field.placeholder })
                  )
                )
              )
            )
          ),
          FieldSeparator(h),
          FieldSet(h).children(
            FieldLegend(h).children("Billing Address"),
            FieldDescription(h).children("The billing address associated with your payment method"),
            FieldGroup(h).children(
              Field(h, { orientation: "horizontal" }).children(
                Checkbox(h, {
                  props: { checked: model.sameAsShipping, id: "checkout-same-as-shipping" },
                  onEmit: { Toggled: ({ checked }) => FieldDemoMessage.ToggledSameAsShipping({ checked }) }
                }),
                FieldLabel(h, { class: "font-normal" }).attr("for", "checkout-same-as-shipping").children(
                  "Same as shipping address"
                )
              )
            )
          ),
          FieldSet(h).children(
            FieldGroup(h).children(
              Field(h).children(
                FieldLabel(h).attr("for", "checkout-comments").children("Comments"),
                Textarea(h, {
                  class: "resize-none",
                  props: { value: model.values["checkout-comments"] ?? "" },
                  onUpdate: ({ value }) => FieldDemoMessage.UpdatedField({ field: "checkout-comments", value })
                }).attrs({ id: "checkout-comments", placeholder: "Add any additional comments" })
              )
            )
          ),
          Field(h, { orientation: "horizontal" }).children(
            Button(h, { props: { type: "submit" } }).children("Submit"),
            Button(h, { variant: "outline" }).children("Cancel")
          )
        )
      )
    )
})
