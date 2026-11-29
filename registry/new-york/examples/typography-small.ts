import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographySmall as Small } from "@/registry/new-york/ui/typography"

export const TypographySmall = Html.component({
  name: "TypographySmall",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Small(h).children("Email address")
})
