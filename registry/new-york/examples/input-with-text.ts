import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Input } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

const InputWithTextMessage = UiSchema.TaggedEnum({ UpdatedEmail: { value: Schema.String } })

export const InputWithText = Html.component({
  name: "InputWithText",
  model: Schema.Struct({ email: Schema.String }),
  message: InputWithTextMessage
}).make({
  init: () => ({ email: "" }),
  update: {
    UpdatedEmail: ($, { value }) => $.evolve({ email: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full max-w-sm items-center gap-3").children(
      Label(h).attr("for", "email-2").children("Email"),
      Input(h, {
        props: { value: model.email },
        onUpdate: ({ value }) => InputWithTextMessage.UpdatedEmail({ value })
      }).attrs({ type: "email", id: "email-2", placeholder: "Email", "aria-describedby": "email-2-description" }),
      h.p.class("text-muted-foreground text-sm").attr("id", "email-2-description").children(
        "Enter your email address."
      )
    )
})
