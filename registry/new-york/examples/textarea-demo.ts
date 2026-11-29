import { UiSchema } from "@effect/ui"
import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Textarea } from "@/registry/new-york/ui/textarea"

const TextareaDemoMessage = UiSchema.TaggedEnum({ UpdatedMessage: { value: Schema.String } })

export const TextareaDemo = Html.component({
  name: "TextareaDemo",
  model: Schema.Struct({ message: Schema.String }),
  message: TextareaDemoMessage
}).make({
  init: () => ({ message: "" }),
  update: {
    UpdatedMessage: ($, { value }) => $.evolve({ message: value })
  },
  view: (h, model) =>
    Textarea(h, {
      props: { value: model.message },
      onUpdate: ({ value }) => TextareaDemoMessage.UpdatedMessage({ value })
    }).attrs({ placeholder: "Type your message here.", "aria-label": "Message" })
})
