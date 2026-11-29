import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { Textarea } from "@/registry/new-york/ui/textarea"

const TextareaWithTextMessage = UiSchema.TaggedEnum({ UpdatedMessage: { value: Schema.String } })

export const TextareaWithText = Html.component({
  name: "TextareaWithText",
  model: Schema.Struct({ message: Schema.String }),
  message: TextareaWithTextMessage
}).make({
  init: () => ({ message: "" }),
  update: {
    UpdatedMessage: ($, { value }) => $.evolve({ message: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-3").children(
      Label(h).attr("for", "message-2").children("Your Message"),
      Textarea(h, {
        props: { value: model.message },
        onUpdate: ({ value }) => TextareaWithTextMessage.UpdatedMessage({ value })
      }).attrs({ id: "message-2", placeholder: "Type your message here.", "aria-describedby": "message-2-description" }),
      h.p.class("text-muted-foreground text-sm").attr("id", "message-2-description").children(
        "Your message will be copied to the support team."
      )
    )
})
