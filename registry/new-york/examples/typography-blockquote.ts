import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyBlockquote as Blockquote } from "@/registry/new-york/ui/typography"

export const TypographyBlockquote = Html.component({
  name: "TypographyBlockquote",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Blockquote(h).children(
      "\"After all,\" he said, \"everyone enjoys a good joke, so it's only fair that they should pay for the privilege.\""
    )
})
