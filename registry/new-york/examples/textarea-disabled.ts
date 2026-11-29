import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Textarea } from "@/registry/new-york/ui/textarea"

export const TextareaDisabled = Html.component({
  name: "TextareaDisabled",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Textarea(h, { props: { value: "", disabled: true } }).attrs({
      placeholder: "Type your message here.",
      "aria-label": "Message"
    })
})
