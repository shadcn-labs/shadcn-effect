import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { inputClass } from "@/registry/new-york/ui/input"
import { Label } from "@/registry/new-york/ui/label"

// The browser owns a file input's value, so it's a plain `<input>` with the input's classes.
export const InputFile = Html.component({
  name: "InputFile",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("grid w-full max-w-sm items-center gap-3").children(
      Label(h).attr("for", "picture").children("Picture"),
      h.input.class(inputClass).attrs({ id: "picture", type: "file", "data-slot": "input" })
    )
})
