import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import {
  TypographyTable as Table,
  TypographyTd,
  TypographyTh,
  TypographyTr
} from "@/registry/new-york/ui/typography"

const rows = [
  ["Empty", "Overflowing"],
  ["Modest", "Satisfied"],
  ["Full", "Ecstatic"]
] as const

export const TypographyTable = Html.component({
  name: "TypographyTable",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    Table(h).children(
      h.thead.children(
        TypographyTr(h).children(
          TypographyTh(h).children("King's Treasury"),
          TypographyTh(h).children("People's happiness")
        )
      ),
      h.tbody.children(
        rows.map(([treasury, happiness]) =>
          TypographyTr(h).key(treasury).children(
            TypographyTd(h).children(treasury),
            TypographyTd(h).children(happiness)
          )
        )
      )
    )
})
