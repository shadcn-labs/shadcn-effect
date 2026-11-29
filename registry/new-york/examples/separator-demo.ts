import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Separator } from "@/registry/new-york/ui/separator"

export const SeparatorDemo = Html.component({
  name: "SeparatorDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div(
      h.div.class("space-y-1").children(
        h.h4.class("text-sm leading-none font-medium").children("Radix Primitives"),
        h.p.class("text-muted-foreground text-sm").children("An open-source UI component library.")
      ),
      Separator(h, { class: "my-4" }),
      h.div.class("flex h-5 items-center space-x-4 text-sm").children(
        h.div("Blog"),
        Separator(h, { orientation: "vertical" }),
        h.div("Docs"),
        Separator(h, { orientation: "vertical" }),
        h.div("Source")
      )
    )
})
