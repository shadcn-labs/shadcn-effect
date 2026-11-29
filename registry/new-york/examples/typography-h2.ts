import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyH2 as H2 } from "@/registry/new-york/ui/typography"

export const TypographyH2 = Html.component({
  name: "TypographyH2",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => H2(h).children("The People of the Kingdom")
})
