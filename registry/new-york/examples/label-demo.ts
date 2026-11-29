import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Checkbox } from "@/registry/new-york/ui/checkbox"
import { Label } from "@/registry/new-york/ui/label"

const LabelDemoMessage = UiSchema.TaggedEnum({
  ToggledTerms: { checked: Schema.Boolean }
})

export const LabelDemo = Html.component({
  name: "LabelDemo",
  model: Schema.Struct({ terms: Schema.Boolean }),
  message: LabelDemoMessage
}).make({
  init: () => ({ terms: false }),
  update: {
    ToggledTerms: ($, { checked }) => $.evolve({ terms: checked })
  },
  view: (h, model) =>
    h.div.children(
      h.div.class("flex items-center space-x-2").children(
        Checkbox(h, {
          props: { checked: model.terms, id: "label-demo-terms" },
          onEmit: { Toggled: ({ checked }) => LabelDemoMessage.ToggledTerms({ checked }) }
        }),
        Label(h).attr("for", "label-demo-terms").children("Accept terms and conditions")
      )
    )
})
