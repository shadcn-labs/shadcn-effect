import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Input } from "@/registry/new-york/ui/input"

export const InputDisabled = Html.component({
  name: "InputDisabled",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Input(h, { class: "max-w-sm", props: { value: "", disabled: true } }).attrs({
      type: "email",
      placeholder: "Email"
    })
})
