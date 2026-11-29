import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Spinner } from "@/registry/new-york/ui/spinner"

export const SpinnerSize = Html.component({
  name: "SpinnerSize",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex items-center gap-6").children(
      Spinner(h, { class: "size-3" }),
      Spinner(h, { class: "size-4" }),
      Spinner(h, { class: "size-6" }),
      Spinner(h, { class: "size-8" })
    )
})
