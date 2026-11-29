import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Input } from "@/registry/new-york/ui/input"

const InputWithButtonMessage = UiSchema.TaggedEnum({
  UpdatedEmail: { value: Schema.String },
  SubmittedSubscribe: {}
})

export const InputWithButton = Html.component({
  name: "InputWithButton",
  model: Schema.Struct({ email: Schema.String, subscribed: Schema.String }),
  message: InputWithButtonMessage
}).make({
  init: () => ({ email: "", subscribed: "" }),
  update: {
    UpdatedEmail: ($, { value }) => $.evolve({ email: value }),
    SubmittedSubscribe: ($) => $.evolve({ subscribed: $.model.email, email: "" })
  },
  view: (h, model) =>
    h.div.class("flex w-full max-w-sm flex-col gap-2").children(
      h.form
        .class("flex items-center gap-2")
        .on("submit", InputWithButtonMessage.SubmittedSubscribe())
        .children(
          Input(h, {
            props: { value: model.email },
            onUpdate: ({ value }) => InputWithButtonMessage.UpdatedEmail({ value })
          }).attrs({ type: "email", placeholder: "Email", "aria-label": "Email" }),
          Button(h, { variant: "outline", props: { type: "submit" } }).children("Subscribe")
        ),
      model.subscribed === ""
        ? undefined
        : h.p.class("text-muted-foreground text-sm").children(`Subscribed ${model.subscribed}.`)
    )
})
