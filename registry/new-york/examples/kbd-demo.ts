import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Kbd, KbdGroup } from "@/registry/new-york/ui/kbd"

export const KbdDemo = Html.component({
  name: "KbdDemo",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-col items-center gap-4").children(
      KbdGroup(h).children(
        Kbd(h).children("⌘"),
        Kbd(h).children("⇧"),
        Kbd(h).children("⌥"),
        Kbd(h).children("⌃")
      ),
      KbdGroup(h).children(Kbd(h).children("Ctrl"), h.span.children("+"), Kbd(h).children("B"))
    )
})
