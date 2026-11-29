import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyLead as Lead } from "@/registry/new-york/ui/typography"

export const TypographyLead = Html.component({
  name: "TypographyLead",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Lead(h).children(
      "A modal dialog that interrupts the user with important content and expects a response."
    )
})
