import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Textarea } from "@/registry/new-york/ui/textarea"

const TextareaWithButtonMessage = UiSchema.TaggedEnum({
  UpdatedMessage: { value: Schema.String },
  ClickedSend: {}
})

export const TextareaWithButton = Html.component({
  name: "TextareaWithButton",
  model: Schema.Struct({ message: Schema.String, sent: Schema.Array(Schema.String) }),
  message: TextareaWithButtonMessage
}).make({
  init: () => ({ message: "", sent: [] }),
  update: {
    UpdatedMessage: ($, { value }) => $.evolve({ message: value }),
    ClickedSend: ($) =>
      $.model.message.trim() === ""
        ? $.model
        : { message: "", sent: [...$.model.sent, $.model.message.trim()] }
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-2").children(
      Textarea(h, {
        props: { value: model.message },
        onUpdate: ({ value }) => TextareaWithButtonMessage.UpdatedMessage({ value })
      }).attrs({ placeholder: "Type your message here.", "aria-label": "Message" }),
      Button(h, { onPress: TextareaWithButtonMessage.ClickedSend() }).children("Send message"),
      model.sent.length === 0
        ? null
        : h.p.class("text-muted-foreground text-sm").attr("role", "status").children(
          `Sent ${model.sent.length} ${model.sent.length === 1 ? "message" : "messages"}.`
        )
    )
})
