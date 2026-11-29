import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyP as P } from "@/registry/new-york/ui/typography"

export const TypographyP = Html.component({
  name: "TypographyP",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    P(h).children(
      "The king, seeing how much happier his subjects were, realized the error of his ways and repealed the joke tax."
    )
})
