import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyH3 as H3 } from "@/registry/new-york/ui/typography"

export const TypographyH3 = Html.component({
  name: "TypographyH3",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => H3(h).children("The Joke Tax")
})
