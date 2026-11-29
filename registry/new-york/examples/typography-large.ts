import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyLarge as Large } from "@/registry/new-york/ui/typography"

export const TypographyLarge = Html.component({
  name: "TypographyLarge",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Large(h).children("Are you absolutely sure?")
})
