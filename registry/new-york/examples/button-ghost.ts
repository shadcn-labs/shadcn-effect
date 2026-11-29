import { Html } from "@effect/ui/html"
import { Schema } from "effect"
import { Button } from "@/registry/new-york/ui/button"

export const ButtonGhost = Html.component({
  name: "ButtonGhost",
  model: Schema.Struct({}),
  message: Schema.Never
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) => Button(h, { variant: "ghost" }).children("Ghost")
})
