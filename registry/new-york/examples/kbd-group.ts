import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Kbd, KbdGroup as KbdKeys } from "@/registry/new-york/ui/kbd"

export const KbdGroup = Html.component({
  name: "KbdGroup",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-4").children(
      h.p.class("text-muted-foreground text-sm").children(
        "Use ",
        KbdKeys(h).children(Kbd(h).children("Ctrl + B"), Kbd(h).children("Ctrl + K")),
        " to open the command palette"
      )
    )
})
