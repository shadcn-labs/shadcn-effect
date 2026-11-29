import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Input } from "@/registry/new-york/ui/input"

const InputDemoMessage = UiSchema.TaggedEnum({ UpdatedEmail: { value: Schema.String } })

export const InputDemo = Html.component({
  name: "InputDemo",
  model: Schema.Struct({ email: Schema.String }),
  message: InputDemoMessage
}).make({
  init: () => ({ email: "" }),
  update: {
    UpdatedEmail: ($, { value }) => $.evolve({ email: value })
  },
  view: (h, model) =>
    Input(h, {
      class: "max-w-sm",
      props: { value: model.email },
      onUpdate: ({ value }) => InputDemoMessage.UpdatedEmail({ value })
    }).attrs({ type: "email", placeholder: "Email" })
})
