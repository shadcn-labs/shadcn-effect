import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyInlineCode as InlineCode } from "@/registry/new-york/ui/typography"

export const TypographyInlineCode = Html.component({
  name: "TypographyInlineCode",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => InlineCode(h).children("@effect/ui-kit")
})
