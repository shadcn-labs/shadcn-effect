import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { TypographyList as List } from "@/registry/new-york/ui/typography"

export const TypographyList = Html.component({
  name: "TypographyList",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    List(h).children(
      h.li.children("1st level of puns: 5 gold coins"),
      h.li.children("2nd level of jokes: 10 gold coins"),
      h.li.children("3rd level of one-liners : 20 gold coins")
    )
})
