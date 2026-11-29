import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

const InputWithLabelMessage = UiSchema.TaggedEnum({ UpdatedEmail: { value: Schema.String } })

export const InputWithLabel = Html.component({
  name: "InputWithLabel",
  model: Schema.Struct({ email: Schema.String }),
  message: InputWithLabelMessage
}).make({
  init: () => ({ email: "" }),
  update: {
    UpdatedEmail: ($, { value }) => $.evolve({ email: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm items-center gap-3").children(
      Label(h).attr("for", "email").children("Email"),
      Input(h, {
        props: { value: model.email },
        onUpdate: ({ value }) => InputWithLabelMessage.UpdatedEmail({ value })
      }).attrs({ type: "email", id: "email", placeholder: "Email" })
    )
})
