import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Label } from "@/registry/new-york/ui/label"
import { Textarea } from "@/registry/new-york/ui/textarea"

const TextareaWithLabelMessage = UiSchema.TaggedEnum({ UpdatedMessage: { value: Schema.String } })

export const TextareaWithLabel = Html.component({
  name: "TextareaWithLabel",
  model: Schema.Struct({ message: Schema.String }),
  message: TextareaWithLabelMessage
}).make({
  init: () => ({ message: "" }),
  update: {
    UpdatedMessage: ($, { value }) => $.evolve({ message: value })
  },
  view: (h, model) =>
    h.div.class("grid w-full gap-3").children(
      Label(h).attr("for", "message").children("Your message"),
      Textarea(h, {
        props: { value: model.message },
        onUpdate: ({ value }) => TextareaWithLabelMessage.UpdatedMessage({ value })
      }).attrs({ id: "message", placeholder: "Type your message here." })
    )
})
