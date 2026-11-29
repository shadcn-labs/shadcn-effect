import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyH1 as H1 } from "@/registry/new-york/ui/typography"

export const TypographyH1 = Html.component({
  name: "TypographyH1",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => H1(h, { class: "text-center" }).children("Taxing Laughter: The Joke Tax Chronicles")
})
