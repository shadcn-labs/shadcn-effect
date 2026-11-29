import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"

const CheckboxWithTextMessage = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean }
})

export const CheckboxWithText = Html.component({
  name: "CheckboxWithText",
  model: Schema.Struct({ terms: Schema.Boolean }),
  message: CheckboxWithTextMessage
}).make({
  init: () => ({ terms: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ terms: checked })
  },
  view: (h, model) =>
    h.div.class("flex items-start gap-2").children(
      Checkbox(h, {
        props: { checked: model.terms, id: "terms1" },
        onEmit: { Toggled: ({ checked }) => CheckboxWithTextMessage.ToggledTerms({ checked }) }
      }),
      h.div.class("grid gap-1.5 leading-none").children(
        h.label
          .class("text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70")
          .attr("for", "terms1")
          .children("Accept terms and conditions"),
        h.p.class("text-muted-foreground text-sm").children(
          "You agree to our Terms of Service and Privacy Policy."
        )
      )
    )
})
