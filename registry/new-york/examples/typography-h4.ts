import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyH4 as H4 } from "@/registry/new-york/ui/typography"

export const TypographyH4 = Html.component({
  name: "TypographyH4",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => H4(h).children("People stopped telling jokes")
})
