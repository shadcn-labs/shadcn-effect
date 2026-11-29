import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyMuted as Muted } from "@/registry/new-york/ui/typography"

export const TypographyMuted = Html.component({
  name: "TypographyMuted",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Muted(h).children("Enter your email address.")
})
