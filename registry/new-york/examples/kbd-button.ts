import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"
import { Kbd } from "@/registry/new-york/ui/kbd"

export const KbdButton = Html.component({
  name: "KbdButton",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.div.class("flex flex-wrap items-center gap-4").children(
      Button(h, { variant: "outline", size: "sm", class: "pr-2" }).children("Accept ", Kbd(h).children("⏎")),
      Button(h, { variant: "outline", size: "sm", class: "pr-2" }).children("Cancel ", Kbd(h).children("Esc"))
    )
})
